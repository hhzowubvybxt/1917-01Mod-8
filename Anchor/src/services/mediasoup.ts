import { Device, types } from 'mediasoup-client';
import { socketService } from './socket';

type Transport = types.Transport;
type Producer = types.Producer;
type Consumer = types.Consumer;
type RtpCapabilities = types.RtpCapabilities;
type DtlsParameters = types.DtlsParameters;
type MediaKind = types.MediaKind;
type RtpParameters = types.RtpParameters;

class MediasoupService {
  private device: Device | null = null;
  private sendTransport: Transport | null = null;
  private recvTransport: Transport | null = null;
  private producers: Map<string, Producer> = new Map();
  private consumers: Map<string, Consumer> = new Map();
  private roomId: string = '';

  async init(roomId: string, rtpCapabilities: RtpCapabilities): Promise<void> {
    this.roomId = roomId;
    this.device = new Device();
    await this.device.load({ routerRtpCapabilities: rtpCapabilities });
    console.log('[MediaSoup] Device 已加载');
  }

  async createSendTransport(): Promise<Transport> {
    const response = await socketService.emit<{
      success: boolean;
      params: {
        id: string;
        iceParameters: unknown;
        iceCandidates: unknown;
        dtlsParameters: unknown;
      };
    }>('createTransport', {
      roomId: this.roomId,
      direction: 'send',
    });

    this.sendTransport = this.device!.createSendTransport(response.params as never);

    this.sendTransport.on('connect', async (
      { dtlsParameters }: { dtlsParameters: DtlsParameters },
      callback: () => void,
      errback: (error: Error) => void
    ) => {
      try {
        await socketService.emit('connectTransport', {
          roomId: this.roomId,
          transportId: this.sendTransport!.id,
          dtlsParameters,
        });
        callback();
      } catch (error) {
        errback(error as Error);
      }
    });

    this.sendTransport.on('produce', async (
      { kind, rtpParameters }: { kind: MediaKind; rtpParameters: RtpParameters },
      callback: (params: { id: string }) => void,
      errback: (error: Error) => void
    ) => {
      try {
        const response = await socketService.emit<{ success: boolean; producerId: string }>('produce', {
          roomId: this.roomId,
          transportId: this.sendTransport!.id,
          kind,
          rtpParameters,
        });
        callback({ id: response.producerId });
      } catch (error) {
        errback(error as Error);
      }
    });

    return this.sendTransport;
  }

  async createRecvTransport(): Promise<Transport> {
    const response = await socketService.emit<{
      success: boolean;
      params: {
        id: string;
        iceParameters: unknown;
        iceCandidates: unknown;
        dtlsParameters: unknown;
      };
    }>('createTransport', {
      roomId: this.roomId,
      direction: 'recv',
    });

    this.recvTransport = this.device!.createRecvTransport(response.params as never);

    this.recvTransport.on('connect', async (
      { dtlsParameters }: { dtlsParameters: DtlsParameters },
      callback: () => void,
      errback: (error: Error) => void
    ) => {
      try {
        await socketService.emit('connectTransport', {
          roomId: this.roomId,
          transportId: this.recvTransport!.id,
          dtlsParameters,
        });
        callback();
      } catch (error) {
        errback(error as Error);
      }
    });

    return this.recvTransport;
  }

  async produce(track: MediaStreamTrack): Promise<Producer> {
    if (!this.sendTransport) {
      await this.createSendTransport();
    }

    const producer = await this.sendTransport!.produce({ track });
    this.producers.set(producer.id, producer);
    console.log(`[MediaSoup] Producer 已创建: ${producer.kind}`);
    return producer;
  }

  async consume(producerId: string): Promise<{ consumer: Consumer; track: MediaStreamTrack } | null> {
    console.log('=== [MediaSoup] consume 开始 ===');
    console.log('  producerId:', producerId);
    
    if (!this.recvTransport) {
      console.log('  创建接收 Transport...');
      await this.createRecvTransport();
    }

    console.log('  发送 consume 请求...');
    const response = await socketService.emit<{
      success: boolean;
      params: {
        id: string;
        producerId: string;
        kind: 'audio' | 'video';
        rtpParameters: unknown;
      };
    } | { error: string }>('consume', {
      roomId: this.roomId,
      producerId,
      rtpCapabilities: this.device!.rtpCapabilities,
    });

    if ('error' in response) {
      console.error('[MediaSoup] 消费失败:', response.error);
      return null;
    }

    console.log('  consume 响应:', {
      id: response.params.id,
      producerId: response.params.producerId,
      kind: response.params.kind
    });

    const consumer = await this.recvTransport!.consume({
      id: response.params.id,
      producerId: response.params.producerId,
      kind: response.params.kind,
      rtpParameters: response.params.rtpParameters as never,
    });

    console.log('  Consumer 创建成功:', {
      id: consumer.id,
      kind: consumer.kind,
      paused: consumer.paused,
      trackId: consumer.track.id,
      trackKind: consumer.track.kind,
      trackReadyState: consumer.track.readyState,
      trackEnabled: consumer.track.enabled
    });

    this.consumers.set(consumer.id, consumer);

    // 发送 resumeConsumer 请求恢复服务器端的 consumer
    console.log('  发送 resumeConsumer 请求...');
    const resumeResult = await socketService.emit<{ success: boolean }>('resumeConsumer', {
      roomId: this.roomId,
      consumerId: consumer.id,
    });
    console.log('  resumeConsumer 结果:', resumeResult);

    // 确保 track 启用
    if (!consumer.track.enabled) {
      console.log('  启用 track...');
      consumer.track.enabled = true;
    }

    // 监听 track 的 unmute 事件（表示开始接收数据）
    consumer.track.onunmute = () => {
      console.log(`[MediaSoup] Track unmute: ${consumer.kind}`);
    };

    console.log(`[MediaSoup] Consumer 已创建并恢复: ${consumer.kind}`);
    console.log('  track 最终状态:', {
      id: consumer.track.id,
      kind: consumer.track.kind,
      readyState: consumer.track.readyState,
      enabled: consumer.track.enabled,
      muted: consumer.track.muted
    });
    console.log('=== consume 结束 ===');
    
    return { consumer, track: consumer.track };
  }

  getDevice(): Device | null {
    return this.device;
  }

  closeProducer(kind: 'audio' | 'video'): void {
    this.producers.forEach((producer, id) => {
      if (producer.kind === kind) {
        producer.close();
        this.producers.delete(id);
      }
    });
  }

  pauseProducer(kind: 'audio' | 'video'): void {
    this.producers.forEach((producer) => {
      if (producer.kind === kind) {
        producer.pause();
      }
    });
  }

  resumeProducer(kind: 'audio' | 'video'): void {
    this.producers.forEach((producer) => {
      if (producer.kind === kind) {
        producer.resume();
      }
    });
  }

  close(): void {
    this.producers.forEach((producer) => producer.close());
    this.consumers.forEach((consumer) => consumer.close());
    this.sendTransport?.close();
    this.recvTransport?.close();
    
    this.producers.clear();
    this.consumers.clear();
    this.sendTransport = null;
    this.recvTransport = null;
    this.device = null;
    this.roomId = '';
  }
}

export const mediasoupService = new MediasoupService();
