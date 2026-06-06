import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { RoomInfo, ConnectionState } from '@/types';

export const useRoomStore = defineStore('room', () => {
  const currentRoom = ref<RoomInfo | null>(null);
  const connectionState = ref<ConnectionState>('disconnected');
  const localStream = ref<MediaStream | null>(null);
  const remoteStream = ref<MediaStream | null>(null);
  const isMuted = ref(false);
  const isVideoOff = ref(false);
  const callDuration = ref(0);
  const remotePeerId = ref<string | null>(null);

  let durationInterval: number | null = null;

  function setRoom(room: RoomInfo | null) {
    currentRoom.value = room;
  }

  function setConnectionState(state: ConnectionState) {
    connectionState.value = state;

    if (state === 'calling' && !durationInterval) {
      callDuration.value = 0;
      durationInterval = window.setInterval(() => {
        callDuration.value++;
      }, 1000);
    } else if (state !== 'calling' && durationInterval) {
      clearInterval(durationInterval);
      durationInterval = null;
    }
  }

  function setLocalStream(stream: MediaStream | null) {
    localStream.value = stream;
  }

  function setRemoteStream(stream: MediaStream | null) {
    remoteStream.value = stream;
  }

  // 用于存储原始 MediaStream，避免重复创建
  let _remoteMediaStream: MediaStream | null = null;
  
  function addRemoteTrack(track: MediaStreamTrack) {
    console.log('=== [RoomStore] addRemoteTrack 开始 ===');
    console.log('  传入 track:', {
      kind: track.kind,
      id: track.id,
      readyState: track.readyState,
      enabled: track.enabled,
      muted: track.muted
    });
    
    if (!_remoteMediaStream) {
      _remoteMediaStream = new MediaStream();
      console.log('  首次创建远程流, streamId:', _remoteMediaStream.id);
    }
    
    // 检查是否已经有相同 kind 的 track
    const existingTracks = _remoteMediaStream.getTracks();
    const existingTrackOfSameKind = existingTracks.find(t => t.kind === track.kind);
    
    if (existingTrackOfSameKind) {
      console.log(`  移除旧的 ${track.kind} track, id:`, existingTrackOfSameKind.id);
      _remoteMediaStream.removeTrack(existingTrackOfSameKind);
    }
    
    // 添加新 track
    _remoteMediaStream.addTrack(track);
    console.log(`  添加新 ${track.kind} track 到流`);
    console.log('  当前流轨道:', _remoteMediaStream.getTracks().map(t => ({ kind: t.kind, id: t.id, readyState: t.readyState })));
    
    // 关键：创建新的 MediaStream 引用来触发 Vue 响应式更新
    // 使用相同的 tracks，确保视频元素能收到数据
    const newStream = new MediaStream(_remoteMediaStream.getTracks());
    _remoteMediaStream = newStream;
    remoteStream.value = newStream;
    
    console.log('  remoteStream.value 已更新, 新 id:', remoteStream.value?.id);
    console.log('=== addRemoteTrack 结束 ===');
  }
  
  function setMuted(muted: boolean) {
    isMuted.value = muted;
    if (localStream.value) {
      localStream.value.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
    }
  }

  function setVideoOff(off: boolean) {
    isVideoOff.value = off;
    if (localStream.value) {
      localStream.value.getVideoTracks().forEach((track) => {
        track.enabled = !off;
      });
    }
  }

  function setRemotePeerId(peerId: string | null) {
    remotePeerId.value = peerId;
  }

  function reset() {
    _remoteMediaStream = null;
    if (durationInterval) {
      clearInterval(durationInterval);
      durationInterval = null;
    }
    currentRoom.value = null;
    connectionState.value = 'disconnected';
    localStream.value?.getTracks().forEach((track) => track.stop());
    localStream.value = null;
    remoteStream.value = null;
    isMuted.value = false;
    isVideoOff.value = false;
    callDuration.value = 0;
    remotePeerId.value = null;
  }

  return {
    currentRoom,
    connectionState,
    localStream,
    remoteStream,
    isMuted,
    isVideoOff,
    callDuration,
    remotePeerId,
    setRoom,
    setConnectionState,
    setLocalStream,
    setRemoteStream,
    addRemoteTrack,
    setMuted,
    setVideoOff,
    setRemotePeerId,
    reset,
  };
});
