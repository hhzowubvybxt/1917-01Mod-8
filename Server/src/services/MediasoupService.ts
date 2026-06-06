import * as mediasoup from 'mediasoup';
import { types } from 'mediasoup';
import { config } from '../config';

type Worker = types.Worker;
type Router = types.Router;
type Transport = types.Transport;
type Producer = types.Producer;
type Consumer = types.Consumer;
type DtlsParameters = types.DtlsParameters;
type IceCandidate = types.IceCandidate;
type IceParameters = types.IceParameters;
type RtpCapabilities = types.RtpCapabilities;
type RtpParameters = types.RtpParameters;
type MediaKind = types.MediaKind;

class MediasoupService {
  private workers: Worker[] = [];
  private nextWorkerIndex = 0;

  async init(): Promise<void> {
    const numWorkers = 1;
    console.log(`[MediaSoup] 正在创建 ${numWorkers} 个 Worker...`);

    for (let i = 0; i < numWorkers; i++) {
      const worker = await mediasoup.createWorker({
        logLevel: config.mediasoup.worker.logLevel,
        logTags: config.mediasoup.worker.logTags as any,
        rtcMinPort: config.mediasoup.worker.rtcMinPort,
        rtcMaxPort: config.mediasoup.worker.rtcMaxPort,
      });

      worker.on('died', () => {
        console.error('[MediaSoup] Worker 意外终止，正在退出...');
        setTimeout(() => process.exit(1), 2000);
      });

      this.workers.push(worker);
      console.log(`[MediaSoup] Worker ${i + 1} 已创建, PID: ${worker.pid}`);
    }
  }

  private getNextWorker(): Worker {
    const worker = this.workers[this.nextWorkerIndex];
    this.nextWorkerIndex = (this.nextWorkerIndex + 1) % this.workers.length;
    return worker;
  }

  async createRouter(): Promise<Router> {
    const worker = this.getNextWorker();
    const router = await worker.createRouter({
      mediaCodecs: config.mediasoup.router.mediaCodecs,
    });
    console.log(`[MediaSoup] Router 已创建, ID: ${router.id}`);
    return router;
  }

  async createWebRtcTransport(router: Router): Promise<{
    transport: Transport;
    params: {
      id: string;
      iceParameters: IceParameters;
      iceCandidates: IceCandidate[];
      dtlsParameters: DtlsParameters;
    };
  }> {
    const transport = await router.createWebRtcTransport({
      ...config.mediasoup.webRtcTransport,
      enableSctp: false,
    });

    if (config.mediasoup.webRtcTransport.maxIncomingBitrate) {
      try {
        await transport.setMaxIncomingBitrate(config.mediasoup.webRtcTransport.maxIncomingBitrate);
      } catch (error) {
        console.warn('[MediaSoup] 设置最大入站比特率失败');
      }
    }

    return {
      transport,
      params: {
        id: transport.id,
        iceParameters: transport.iceParameters,
        iceCandidates: transport.iceCandidates,
        dtlsParameters: transport.dtlsParameters,
      },
    };
  }

  async connectTransport(transport: Transport, dtlsParameters: DtlsParameters): Promise<void> {
    await transport.connect({ dtlsParameters });
  }

  async createProducer(
    transport: Transport,
    kind: MediaKind,
    rtpParameters: RtpParameters
  ): Promise<Producer> {
    const producer = await transport.produce({ kind, rtpParameters });
    console.log(`[MediaSoup] Producer 已创建, ID: ${producer.id}, Kind: ${kind}`);
    return producer;
  }

  async createConsumer(
    router: Router,
    transport: Transport,
    producerId: string,
    rtpCapabilities: RtpCapabilities
  ): Promise<{
    consumer: Consumer;
    params: {
      id: string;
      producerId: string;
      kind: MediaKind;
      rtpParameters: RtpParameters;
    };
  } | null> {
    if (!router.canConsume({ producerId, rtpCapabilities })) {
      console.warn('[MediaSoup] 无法消费该 Producer');
      return null;
    }

    const consumer = await transport.consume({
      producerId,
      rtpCapabilities,
      paused: true,
    });

    console.log(`[MediaSoup] Consumer 已创建, ID: ${consumer.id}`);

    return {
      consumer,
      params: {
        id: consumer.id,
        producerId,
        kind: consumer.kind,
        rtpParameters: consumer.rtpParameters,
      },
    };
  }

  getRouterRtpCapabilities(router: Router): RtpCapabilities {
    return router.rtpCapabilities;
  }
}

export const mediasoupService = new MediasoupService();
