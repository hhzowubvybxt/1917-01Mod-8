<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { fetchRooms } from '@/services/api';
import type { RoomInfo } from '@/types';

const router = useRouter();
const rooms = ref<RoomInfo[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
  try {
    rooms.value = await fetchRooms();
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
});

function enterRoom(room: RoomInfo) {
  router.push(`/room/${room.id}`);
}

function reloadPage() {
  globalThis.location.reload();
}
</script>

<template>
  <div class="min-h-screen bg-[#0A0A0F] relative overflow-hidden">
    <!-- 星空背景 -->
    <div class="stars-bg"></div>
    
    <!-- 渐变光晕装饰 -->
    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-[#07C160]/10 via-transparent to-transparent blur-3xl pointer-events-none"></div>
    <div class="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-[#07C160]/5 to-transparent blur-3xl pointer-events-none"></div>
    
    <div class="relative z-10 min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 flex flex-col items-center justify-center">
      <!-- 头部 -->
      <header class="w-full max-w-5xl mx-auto mb-8 sm:mb-10 md:mb-12 lg:mb-16 animate-fadeInUp">
        <div class="text-center">
          <!-- Logo -->
          <div class="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mb-4 sm:mb-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#07C160] to-[#059B4C] shadow-lg shadow-[#07C160]/30 animate-float">
            <svg class="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          
          <h1 class="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2 sm:mb-3 tracking-tight">
            主播控制台
          </h1>
          <p class="text-[#8E8EA0] text-sm sm:text-base md:text-lg">
            选择房间开始您的直播
          </p>
        </div>
      </header>

      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center items-center h-64">
        <div class="relative">
          <div class="w-16 h-16 border-4 border-[#07C160]/20 rounded-full"></div>
          <div class="absolute inset-0 w-16 h-16 border-4 border-[#07C160] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>

      <!-- 错误提示 -->
      <div v-else-if="error" class="max-w-md mx-auto">
        <div class="glass rounded-2xl p-6 text-center border-red-500/30">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
            <svg class="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p class="text-red-400 mb-4">{{ error }}</p>
          <button 
            @click="reloadPage" 
            class="px-6 py-2.5 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-all duration-300 border border-red-500/30"
          >
            重新加载
          </button>
        </div>
      </div>

      <!-- 房间列表 -->
      <div v-else class="w-full max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
        <div
          v-for="(room, index) in rooms"
          :key="room.id"
          class="group relative overflow-hidden rounded-2xl sm:rounded-3xl cursor-pointer transition-all duration-500 active:scale-[0.98]"
          :style="{ animationDelay: `${index * 100}ms` }"
          :class="{ 'animate-fadeInUp': true }"
          @click="enterRoom(room)"
        >
          <!-- 卡片背景 -->
          <div class="absolute inset-0 bg-gradient-to-br from-[#1C1C28]/90 via-[#12121A]/95 to-[#0A0A0F] transition-all duration-500"></div>
          
          <!-- 悬浮时的边框光效 -->
          <div class="absolute inset-0 rounded-2xl sm:rounded-3xl border border-white/5 group-hover:border-[#07C160]/40 transition-all duration-500"></div>
          
          <!-- 顶部高亮线 -->
          <div class="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#07C160] to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
          
          <!-- 卡片内容 -->
          <div class="relative p-4 sm:p-5 md:p-6 lg:p-7">
            <!-- 图标 -->
            <div class="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 mb-3 sm:mb-4 md:mb-5 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#07C160] to-[#059B4C] flex items-center justify-center shadow-lg shadow-[#07C160]/20 group-hover:shadow-[#07C160]/40 group-hover:scale-110 transition-all duration-500">
              <svg class="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>

            <!-- 房间信息 -->
            <h3 class="text-base sm:text-lg md:text-xl font-semibold text-white mb-1 sm:mb-2 group-hover:text-[#10D96A] transition-colors duration-300">
              {{ room.name }}
            </h3>
            <p class="text-[#5C5C7A] text-xs sm:text-sm mb-3 sm:mb-4 md:mb-5 font-mono">
              房间码: {{ room.code }}
            </p>

            <!-- 底部状态 -->
            <div class="flex items-center justify-between">
              <span 
                class="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-medium"
                :class="room.status === 'idle' 
                  ? 'bg-[#07C160]/15 text-[#10D96A]' 
                  : 'bg-amber-500/15 text-amber-400'"
              >
                <span 
                  class="w-1.5 h-1.5 rounded-full animate-pulse"
                  :class="room.status === 'idle' ? 'bg-[#10D96A]' : 'bg-amber-400'"
                ></span>
                {{ room.status === 'idle' ? '空闲' : '通话中' }}
              </span>
              
              <span class="text-[#07C160] text-xs sm:text-sm font-medium opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300 flex items-center gap-1">
                进入
                <svg class="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </div>
          
          <!-- 悬浮光晕 -->
          <div class="absolute -bottom-20 -right-20 w-40 h-40 bg-[#07C160]/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
        </div>
      </div>
      
      <!-- 底部版权 -->
      <footer class="w-full max-w-5xl mx-auto mt-8 sm:mt-12 md:mt-16 text-center">
        <p class="text-[#5C5C7A] text-xs sm:text-sm">
          MediaSoup Video Chat System
        </p>
      </footer>
    </div>
  </div>
</template>
