<script setup lang="ts">
import { ref, watch, onMounted, computed, nextTick } from 'vue';
import type { ConnectionState } from '@/types';

const props = defineProps<{
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  connectionState: ConnectionState;
  isMuted: boolean;
  isVideoOff: boolean;
  callDuration: number;
  roomName: string;
}>();

const emit = defineEmits<{
  (e: 'toggleMute'): void;
  (e: 'toggleVideo'): void;
  (e: 'hangup'): void;
}>();

const localVideoRef = ref<HTMLVideoElement | null>(null);
const remoteVideoRef = ref<HTMLVideoElement | null>(null);
const mainLocalVideoRef = ref<HTMLVideoElement | null>(null);

const localVideoPosition = ref({ x: 16, y: 80 });
const isDragging = ref(false);
const dragStart = ref({ x: 0, y: 0 });

// 手动跟踪远程视频状态（因为 track.readyState 不是响应式的）
const remoteVideoReady = ref(false);

// 远程视频是否静音
const isRemoteMuted = ref(true);

// 是否有有效的远程视频流
const hasRemoteVideo = computed(() => {
  return remoteVideoReady.value;
});

// 重试计数器
let retryCount = 0;
const MAX_RETRIES = 10;
let retryTimer: number | null = null;

// 检查远程视频是否就绪
function checkRemoteVideoReady() {
  console.log('=== [VideoUI] 检查远程视频状态 ===');
  
  if (!props.remoteStream) {
    console.log('  结果: remoteStream 为空');
    remoteVideoReady.value = false;
    return;
  }
  
  const videoTracks = props.remoteStream.getVideoTracks();
  const hasLiveVideo = videoTracks.length > 0 && videoTracks.some(t => t.readyState === 'live');
  
  // 同时检查视频元素是否有实际内容
  const videoEl = remoteVideoRef.value;
  const hasVideoContent = videoEl && videoEl.videoWidth > 0 && videoEl.videoHeight > 0;
  
  console.log('  检查结果:', {
    hasLiveVideo,
    hasVideoContent,
    videoWidth: videoEl?.videoWidth,
    videoHeight: videoEl?.videoHeight,
    paused: videoEl?.paused,
    readyState: videoEl?.readyState,
    srcObject: videoEl?.srcObject ? 'set' : 'null',
    retryCount
  });
  
  // 如果有 live track 但视频还没内容，启动重试机制
  if (hasLiveVideo && !hasVideoContent && videoEl) {
    if (retryCount < MAX_RETRIES) {
      retryCount++;
      console.log(`[VideoUI] 视频无内容，重试 ${retryCount}/${MAX_RETRIES}`);
      
      // 确保 srcObject 正确设置
      if (videoEl.srcObject !== props.remoteStream) {
        console.log('[VideoUI] 重新设置 srcObject');
        videoEl.srcObject = props.remoteStream;
      }
      
      // 强制播放
      videoEl.muted = true;
      videoEl.play().catch(e => console.warn('[VideoUI] 播放失败:', e));
      
      // 延迟重试
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = window.setTimeout(() => {
        checkRemoteVideoReady();
      }, 500);
    } else {
      console.log('[VideoUI] 达到最大重试次数，放弃');
    }
  } else if (hasVideoContent) {
    // 有内容了，重置重试计数
    retryCount = 0;
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  }
  
  remoteVideoReady.value = hasLiveVideo;
  console.log('  remoteVideoReady 设置为:', hasLiveVideo);
  console.log('=== 检查结束 ===');
}

// 点击远程视频取消静音
function handleUnmuteRemote() {
  if (remoteVideoRef.value && isRemoteMuted.value) {
    remoteVideoRef.value.muted = false;
    isRemoteMuted.value = false;
    console.log('[VideoUI] 远程视频已取消静音');
  }
}

const formattedDuration = computed(() => {
  const hours = Math.floor(props.callDuration / 3600);
  const minutes = Math.floor((props.callDuration % 3600) / 60);
  const seconds = props.callDuration % 60;

  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
});

const statusText = computed(() => {
  switch (props.connectionState) {
    case 'connecting':
      return '正在连接...';
    case 'waiting':
      return '等待主播加入';
    case 'calling':
      return '通话中';
    case 'disconnected':
      return '已断开';
    default:
      return '';
  }
});

// 播放锁，防止重复调用
let isPlayingRemote = false;

// 安全播放视频
async function safePlay(video: HTMLVideoElement) {
  // 防止重复调用
  if (video === remoteVideoRef.value && isPlayingRemote) {
    console.log('[VideoUI] 跳过重复的 play 调用');
    return;
  }
  
  if (video === remoteVideoRef.value) {
    isPlayingRemote = true;
  }
  
  try {
    // 等待视频数据加载
    if (video.readyState < 2) {
      console.log('[VideoUI] 等待视频数据加载, 当前 readyState:', video.readyState);
    }
    
    const shouldBeMuted = video.hasAttribute('muted');
    video.muted = shouldBeMuted;
    await video.play();
    console.log('[VideoUI] 视频开始播放, muted:', video.muted, 'size:', video.videoWidth, 'x', video.videoHeight);
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.log('[VideoUI] play() 被中断，忽略此错误');
    } else {
      console.warn('[VideoUI] 视频自动播放失败，尝试静音播放:', error);
      try {
        video.muted = true;
        await video.play();
        console.log('[VideoUI] 静音播放成功');
      } catch (e2) {
        console.error('[VideoUI] 静音播放也失败:', e2);
      }
    }
  } finally {
    if (video === remoteVideoRef.value) {
      isPlayingRemote = false;
    }
  }
}

// 标记是否已经设置过事件监听
let eventListenersSet = false;

// 绑定远程视频流到视频元素
async function bindRemoteStream() {
  console.log('=== [VideoUI] bindRemoteStream 开始 ===');
  await nextTick();
  
  if (!remoteVideoRef.value || !props.remoteStream) {
    console.log('  跳过绑定: 条件不满足');
    return;
  }
  
  const videoTracks = props.remoteStream.getVideoTracks();
  console.log('  流 ID:', props.remoteStream.id);
  console.log('  视频轨道数:', videoTracks.length);
  console.log('  tracks:', props.remoteStream.getTracks().map(t => `${t.kind}:${t.readyState}`));
  
  // 设置事件监听（只设置一次）
  if (!eventListenersSet) {
    remoteVideoRef.value.onloadedmetadata = () => {
      console.log('[VideoUI] ★ loadedmetadata:', remoteVideoRef.value?.videoWidth, 'x', remoteVideoRef.value?.videoHeight);
      checkRemoteVideoReady();
    };
    
    remoteVideoRef.value.oncanplay = () => {
      console.log('[VideoUI] ★ canplay');
      checkRemoteVideoReady();
    };
    
    remoteVideoRef.value.onplaying = () => {
      console.log('[VideoUI] ★ playing');
      checkRemoteVideoReady();
    };
    
    remoteVideoRef.value.onresize = () => {
      console.log('[VideoUI] ★ resize:', remoteVideoRef.value?.videoWidth, 'x', remoteVideoRef.value?.videoHeight);
      checkRemoteVideoReady();
    };
    
    eventListenersSet = true;
  }
  
  // 只有当有视频轨道时才绑定
  if (videoTracks.length > 0) {
    // 强制重新绑定（确保新流被正确绑定）
    console.log('  设置 srcObject...');
    remoteVideoRef.value.srcObject = props.remoteStream;
    
    // 确保视频静音以便自动播放
    remoteVideoRef.value.muted = true;
    isRemoteMuted.value = true;
    
    // 播放
    await safePlay(remoteVideoRef.value);
    
    // 延迟检查确保流已经就绪
    setTimeout(() => {
      checkRemoteVideoReady();
    }, 200);
  } else {
    console.log('  没有视频轨道，等待视频轨道添加');
  }
  
  console.log('=== bindRemoteStream 结束 ===');
}

// 绑定本地视频流到小窗口
async function bindLocalStream() {
  await nextTick();
  if (localVideoRef.value && props.localStream) {
    if (localVideoRef.value.srcObject !== props.localStream) {
      localVideoRef.value.srcObject = props.localStream;
      await safePlay(localVideoRef.value);
    }
  }
}

// 绑定本地视频流到主预览
async function bindMainLocalStream() {
  await nextTick();
  if (mainLocalVideoRef.value && props.localStream) {
    if (mainLocalVideoRef.value.srcObject !== props.localStream) {
      mainLocalVideoRef.value.srcObject = props.localStream;
      await safePlay(mainLocalVideoRef.value);
    }
  }
}

// 监听远程流变化
watch(
  () => props.remoteStream,
  (newStream) => {
    console.log('[VideoUI] remoteStream 变化:', newStream ? newStream.id : 'null');
    
    if (newStream) {
      bindRemoteStream();
    } else {
      remoteVideoReady.value = false;
      eventListenersSet = false;
    }
  },
  { immediate: true }
);

// 监听本地流变化
watch(
  () => props.localStream,
  (newStream) => {
    if (newStream) {
      bindLocalStream();
      bindMainLocalStream();
    }
  },
  { immediate: true }
);

// 监听远程流的视频轨道变化
watch(
  () => props.remoteStream?.getVideoTracks().length,
  (newLen, oldLen) => {
    console.log('[VideoUI] 远程视频轨道数量变化:', oldLen, '->', newLen);
    if (newLen && newLen > 0 && (oldLen === 0 || oldLen === undefined)) {
      // 视频轨道从无到有，需要绑定
      console.log('[VideoUI] 检测到新的视频轨道，重新绑定');
      bindRemoteStream();
    }
  }
);

// 当远程视频变为可见时，确保播放
watch(
  () => hasRemoteVideo.value,
  async (isReady) => {
    console.log('[VideoUI] hasRemoteVideo 变化:', isReady);
    if (isReady && remoteVideoRef.value) {
      console.log('[VideoUI] 远程视频变为可见');
      // 不重新设置 srcObject，只确保播放
      if (remoteVideoRef.value.paused && remoteVideoRef.value.srcObject) {
        await safePlay(remoteVideoRef.value);
      }
    }
  }
);

onMounted(async () => {
  console.log('[VideoUI] 组件挂载');
  await bindRemoteStream();
  await bindLocalStream();
  await bindMainLocalStream();
});

function handleDragStart(e: MouseEvent | TouchEvent) {
  isDragging.value = true;
  const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
  const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
  dragStart.value = {
    x: clientX - localVideoPosition.value.x,
    y: clientY - localVideoPosition.value.y,
  };
}

function handleDragMove(e: MouseEvent | TouchEvent) {
  if (!isDragging.value) return;
  e.preventDefault();

  const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
  const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

  // 响应式计算小窗口尺寸
  const isLargeScreen = window.innerWidth >= 768;
  const videoWidth = isLargeScreen ? 144 : 112;
  const videoHeight = isLargeScreen ? 192 : 160;
  
  const maxX = window.innerWidth - videoWidth - 16;
  const maxY = window.innerHeight - videoHeight - 16;

  localVideoPosition.value = {
    x: Math.max(16, Math.min(maxX, clientX - dragStart.value.x)),
    y: Math.max(16, Math.min(maxY, clientY - dragStart.value.y)),
  };
}

function handleDragEnd() {
  isDragging.value = false;
}
</script>

<template>
  <div
    class="fixed inset-0 bg-black flex flex-col select-none"
    @mousemove="handleDragMove"
    @mouseup="handleDragEnd"
    @touchmove.passive="handleDragMove"
    @touchend="handleDragEnd"
  >
    <!-- 主视频区域（全屏背景） -->
    <div class="absolute inset-0 z-0">
      <!-- 远程视频（始终渲染，用定位和 z-index 控制显示） -->
      <video
        ref="remoteVideoRef"
        class="absolute inset-0 w-full h-full object-cover"
        :style="{ 
          zIndex: hasRemoteVideo ? 10 : 0,
          opacity: hasRemoteVideo ? 1 : 0,
          transition: 'opacity 0.3s ease'
        }"
        autoplay
        playsinline
        muted
        @loadeddata="() => { console.log('[VideoUI] 远程视频 loadeddata 事件'); checkRemoteVideoReady(); }"
        @playing="() => { console.log('[VideoUI] 远程视频正在播放'); checkRemoteVideoReady(); }"
        @error="(e) => { console.error('[VideoUI] 远程视频错误:', e); }"
        @click="handleUnmuteRemote"
      />

      <!-- 本地视频预览（没有远程视频时显示） -->
      <div 
        class="absolute inset-0 w-full h-full"
        :style="{ 
          zIndex: hasRemoteVideo ? 0 : 10,
          opacity: hasRemoteVideo ? 0 : 1,
          pointerEvents: hasRemoteVideo ? 'none' : 'auto',
          transition: 'opacity 0.3s ease'
        }"
      >
        <!-- 本地视频全屏预览 -->
        <video
          ref="mainLocalVideoRef"
          class="w-full h-full object-cover mirror"
          :class="{ 'hidden': !localStream || isVideoOff }"
          autoplay
          playsinline
          muted
        />
        
        <!-- 视频关闭时的占位 -->
        <div 
          class="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#1a1a2e] via-[#12121A] to-[#0A0A0F]"
          :class="{ 'hidden': localStream && !isVideoOff }"
        >
          <div class="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 rounded-full bg-gradient-to-br from-[#2a2a3c] to-[#1c1c28] flex items-center justify-center shadow-2xl">
            <svg class="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 text-[#5C5C7A]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/>
            </svg>
          </div>
        </div>
        
        <!-- 等待状态浮层 -->
        <div class="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <p class="text-white/90 text-lg sm:text-xl md:text-2xl lg:text-3xl font-light mb-2 text-center truncate max-w-full">{{ roomName }}</p>
          <p class="text-white/70 text-sm sm:text-base flex items-center gap-2">
            <span class="flex gap-1">
              <span class="w-1.5 h-1.5 bg-[#07C160] rounded-full animate-bounce" style="animation-delay: 0ms"></span>
              <span class="w-1.5 h-1.5 bg-[#07C160] rounded-full animate-bounce" style="animation-delay: 150ms"></span>
              <span class="w-1.5 h-1.5 bg-[#07C160] rounded-full animate-bounce" style="animation-delay: 300ms"></span>
            </span>
            {{ statusText }}
          </p>
        </div>
      </div>
    </div>

    <!-- 静音提示（点击取消静音） -->
    <div 
      v-if="hasRemoteVideo && isRemoteMuted"
      class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
    >
      <div class="bg-black/60 backdrop-blur-sm rounded-full px-6 py-3 flex items-center gap-3 animate-pulse">
        <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
        </svg>
        <span class="text-white text-sm">点击屏幕开启声音</span>
      </div>
    </div>

    <!-- 顶部渐变遮罩 -->
    <div class="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/60 via-black/30 to-transparent z-10 pointer-events-none"></div>

    <!-- 顶部状态栏 -->
    <div class="relative z-20 flex items-center justify-between p-3 sm:p-4 pt-safe">
      <div class="flex items-center gap-2 sm:gap-3">
        <div class="w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center border border-white/10">
          <svg class="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </div>
        <div>
          <p class="text-white font-medium text-xs sm:text-sm md:text-base truncate max-w-[120px] sm:max-w-[180px] md:max-w-none">{{ roomName }}</p>
          <p class="text-white/60 text-[10px] sm:text-xs">{{ statusText }}</p>
        </div>
      </div>

      <div v-if="connectionState === 'calling'" class="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/10">
        <span class="text-white/90 text-xs sm:text-sm font-mono tracking-wider">{{ formattedDuration }}</span>
      </div>
    </div>

    <!-- 本地视频（可拖拽小窗口）- 仅在有远程视频时显示 -->
    <div
      v-show="hasRemoteVideo"
      class="absolute z-30 w-[100px] h-[140px] sm:w-[112px] sm:h-[160px] md:w-[144px] md:h-[192px] lg:w-[160px] lg:h-[213px] rounded-[16px] sm:rounded-[20px] md:rounded-[24px] overflow-hidden shadow-2xl cursor-move transition-shadow duration-300"
      :class="[
        isDragging ? 'shadow-[0_0_30px_rgba(7,193,96,0.3)]' : 'shadow-[0_10px_40px_rgba(0,0,0,0.5)]'
      ]"
      :style="{
        right: `${localVideoPosition.x}px`,
        top: `${localVideoPosition.y}px`,
      }"
      @mousedown="handleDragStart"
      @touchstart.passive="handleDragStart"
    >
      <div class="absolute inset-0 rounded-[16px] sm:rounded-[20px] md:rounded-[24px] border-2 border-white/20 pointer-events-none z-10"></div>

      <video
        ref="localVideoRef"
        class="w-full h-full object-cover mirror"
        :class="{ 'hidden': !localStream || isVideoOff }"
        autoplay
        playsinline
        muted
      />

      <div 
        class="w-full h-full bg-gradient-to-br from-[#2a2a3c] to-[#1c1c28] flex items-center justify-center"
        :class="{ 'hidden': localStream && !isVideoOff }"
      >
        <div class="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
          <svg class="w-6 h-6 text-white/50" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- 底部渐变遮罩 -->
    <div class="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10 pointer-events-none"></div>

    <!-- 底部控制栏 -->
    <div class="relative z-20 mt-auto pb-safe">
      <!-- 通话时长（大字居中） -->
      <div v-if="connectionState === 'calling'" class="text-center mb-6 sm:mb-8">
        <p class="text-white/90 text-xl sm:text-2xl md:text-3xl lg:text-4xl font-light tracking-[0.2em] font-mono">
          {{ formattedDuration }}
        </p>
      </div>

      <!-- 控制按钮组 -->
      <div class="flex items-center justify-center gap-5 sm:gap-6 md:gap-8 lg:gap-12 pb-6 sm:pb-8 md:pb-10 px-4">
        <!-- 静音按钮 -->
        <button
          class="group relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-full flex items-center justify-center transition-all duration-300 active:scale-90"
          :class="isMuted 
            ? 'bg-white text-[#1C1C28]' 
            : 'bg-white/15 text-white backdrop-blur-xl border border-white/10 hover:bg-white/25'"
          @click="emit('toggleMute')"
        >
          <svg v-if="isMuted" class="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/>
          </svg>
          <svg v-else class="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
          </svg>
          <span class="absolute -bottom-5 sm:-bottom-6 text-[9px] sm:text-[10px] text-white/60">静音</span>
        </button>

        <!-- 视频开关按钮 -->
        <button
          class="group relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-full flex items-center justify-center transition-all duration-300 active:scale-90"
          :class="isVideoOff 
            ? 'bg-white text-[#1C1C28]' 
            : 'bg-white/15 text-white backdrop-blur-xl border border-white/10 hover:bg-white/25'"
          @click="emit('toggleVideo')"
        >
          <svg v-if="isVideoOff" class="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/>
          </svg>
          <svg v-else class="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
          </svg>
          <span class="absolute -bottom-5 sm:-bottom-6 text-[9px] sm:text-[10px] text-white/60">视频</span>
        </button>

        <!-- 挂断按钮 -->
        <button
          class="group relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 rounded-full bg-[#FA5151] text-white flex items-center justify-center transition-all duration-300 hover:bg-[#FF6B6B] active:scale-90 shadow-lg shadow-[#FA5151]/40"
          @click="emit('hangup')"
        >
          <svg class="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rotate-[135deg]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/>
          </svg>
          <span class="absolute -bottom-5 sm:-bottom-6 text-[9px] sm:text-[10px] text-white/60">挂断</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mirror {
  transform: scaleX(-1);
}

.pt-safe {
  padding-top: max(0.75rem, env(safe-area-inset-top));
}

.pb-safe {
  padding-bottom: env(safe-area-inset-bottom);
}

/* 横屏模式优化 */
@media (orientation: landscape) and (max-height: 500px) {
  .pb-safe {
    padding-bottom: max(0.5rem, env(safe-area-inset-bottom));
  }
}

/* 大屏幕按钮尺寸 */
@media (min-width: 1024px) {
  .lg\:w-18 {
    width: 4.5rem;
  }
  .lg\:h-18 {
    height: 4.5rem;
  }
}
</style>
