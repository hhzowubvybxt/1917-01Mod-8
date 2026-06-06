<script setup lang="ts">
import { onMounted, onUnmounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useRoomStore } from '@/stores/room';
import { socketService } from '@/services/socket';
import { mediasoupService } from '@/services/mediasoup';
import { fetchRoom } from '@/services/api';
import { useMediaDevices } from '@/composables/useMediaDevices';
import VideoCallUI from '@/components/VideoCallUI.vue';
import type { ProducerInfo } from '@/types';

const route = useRoute();
const router = useRouter();
const roomStore = useRoomStore();
const { getLocalStream, stopStream } = useMediaDevices();

const roomId = computed(() => route.params.id as string);

onMounted(async () => {
  try {
    roomStore.setConnectionState('connecting');

    // 获取房间信息
    const room = await fetchRoom(roomId.value);
    roomStore.setRoom(room);

    // 获取本地媒体流
    let stream: MediaStream;
    try {
      stream = await getLocalStream();
    } catch (mediaError) {
      console.error('获取媒体设备失败:', mediaError);
      alert('无法访问摄像头和麦克风，请检查权限设置');
      router.push('/');
      return;
    }
    roomStore.setLocalStream(stream);

    // 连接 Socket
    socketService.connect();

    // 加入房间
    const response = await socketService.emit<{
      success: boolean;
      rtpCapabilities: unknown;
      existingProducers: ProducerInfo[];
    }>('joinRoom', {
      roomId: roomId.value,
      role: 'client',
    });

    // 初始化 MediaSoup
    await mediasoupService.init(roomId.value, response.rtpCapabilities as never);

    // 发布本地流
    for (const track of stream.getTracks()) {
      await mediasoupService.produce(track);
    }

    roomStore.setConnectionState('waiting');

    // 处理已存在的 producers
    for (const producer of response.existingProducers) {
      await consumeProducer(producer);
    }

    // 监听新的 producer
    socketService.on('newProducer', async (data: unknown) => {
      const producerInfo = data as ProducerInfo;
      await consumeProducer(producerInfo);
    });

    // 监听 peer 加入
    socketService.on('peerJoined', (data: unknown) => {
      const { peerId } = data as { peerId: string };
      roomStore.setRemotePeerId(peerId);
      if (roomStore.remoteStream && roomStore.remoteStream.getTracks().length > 0) {
        roomStore.setConnectionState('calling');
      }
    });

    // 监听 peer 离开
    socketService.on('peerLeft', () => {
      roomStore.setRemoteStream(null);
      roomStore.setRemotePeerId(null);
      roomStore.setConnectionState('waiting');
    });

    // 监听 producer 关闭
    socketService.on('producerClosed', () => {
      roomStore.setRemoteStream(null);
    });

    // 监听连接断开
    socketService.on('disconnect', () => {
      roomStore.setConnectionState('disconnected');
    });

  } catch (error) {
    console.error('进入房间失败:', error);
    alert('进入房间失败: ' + (error as Error).message);
    router.push('/');
  }
});

async function consumeProducer(producerInfo: ProducerInfo) {
  console.log('=== [Room] consumeProducer 开始 ===');
  console.log('  producerInfo:', producerInfo);
  
  try {
    const result = await mediasoupService.consume(producerInfo.producerId);
    console.log('  consume 结果:', result ? {
      consumerId: result.consumer.id,
      trackKind: result.track.kind,
      trackId: result.track.id,
      trackReadyState: result.track.readyState
    } : 'null');
    
    if (result) {
      console.log('  调用 addRemoteTrack...');
      roomStore.addRemoteTrack(result.track);
      
      console.log('  设置 remotePeerId:', producerInfo.peerId);
      roomStore.setRemotePeerId(producerInfo.peerId);
      
      console.log('  设置 connectionState: calling');
      roomStore.setConnectionState('calling');
      
      console.log('  当前 remoteStream:', roomStore.remoteStream ? {
        id: roomStore.remoteStream.id,
        tracks: roomStore.remoteStream.getTracks().map(t => ({ kind: t.kind, readyState: t.readyState }))
      } : 'null');
    }
  } catch (error) {
    console.error('消费媒体流失败:', error);
  }
  console.log('=== consumeProducer 结束 ===');
}

async function handleToggleMute() {
  roomStore.setMuted(!roomStore.isMuted);
}

async function handleToggleVideo() {
  roomStore.setVideoOff(!roomStore.isVideoOff);
}

async function handleHangup() {
  try {
    await socketService.emit('leaveRoom', { roomId: roomId.value });
  } catch (error) {
    console.error('离开房间失败:', error);
  }
  cleanup();
  router.push('/');
}

function cleanup() {
  mediasoupService.close();
  socketService.disconnect();
  stopStream(roomStore.localStream);
  roomStore.reset();
}

onUnmounted(() => {
  cleanup();
});
</script>

<template>
  <VideoCallUI
    :local-stream="roomStore.localStream"
    :remote-stream="roomStore.remoteStream"
    :connection-state="roomStore.connectionState"
    :is-muted="roomStore.isMuted"
    :is-video-off="roomStore.isVideoOff"
    :call-duration="roomStore.callDuration"
    :room-name="roomStore.currentRoom?.name || ''"
    @toggle-mute="handleToggleMute"
    @toggle-video="handleToggleVideo"
    @hangup="handleHangup"
  />
</template>
