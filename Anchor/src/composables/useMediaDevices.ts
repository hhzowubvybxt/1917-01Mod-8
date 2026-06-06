import { ref } from 'vue';

export function useMediaDevices() {
  const currentFacingMode = ref<'user' | 'environment'>('user');

  async function getLocalStream(facingMode: 'user' | 'environment' = 'user'): Promise<MediaStream> {
    currentFacingMode.value = facingMode;
    
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: {
        facingMode,
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    });

    return stream;
  }

  async function switchCamera(currentStream: MediaStream): Promise<MediaStream> {
    currentStream.getVideoTracks().forEach((track) => track.stop());
    
    const newFacingMode = currentFacingMode.value === 'user' ? 'environment' : 'user';
    const newStream = await getLocalStream(newFacingMode);
    
    currentStream.getAudioTracks().forEach((track) => {
      newStream.addTrack(track);
    });

    return newStream;
  }

  function stopStream(stream: MediaStream | null): void {
    stream?.getTracks().forEach((track) => track.stop());
  }

  return {
    currentFacingMode,
    getLocalStream,
    switchCamera,
    stopStream,
  };
}
