<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { verifyRoom } from '@/services/api';

const router = useRouter();

const roomCode = ref('');
const password = ref('');
const loading = ref(false);
const error = ref<string | null>(null);
const shake = ref(false);

async function handleSubmit() {
  if (!roomCode.value || !password.value) {
    error.value = '请输入房间码和密码';
    triggerShake();
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const { roomId } = await verifyRoom(roomCode.value, password.value);
    router.push(`/room/${roomId}`);
  } catch (e) {
    error.value = (e as Error).message;
    triggerShake();
  } finally {
    loading.value = false;
  }
}

function triggerShake() {
  shake.value = true;
  setTimeout(() => {
    shake.value = false;
  }, 500);
}
</script>

<template>
  <div class="min-h-screen bg-[#0A0A0F] flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
    <!-- 星空背景 -->
    <div class="stars-bg"></div>
    
    <!-- 渐变光晕装饰 -->
    <div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] bg-gradient-to-b from-[#07C160]/15 via-[#07C160]/5 to-transparent rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute bottom-0 right-0 w-[250px] sm:w-[400px] h-[250px] sm:h-[400px] bg-gradient-to-tl from-[#07C160]/10 to-transparent blur-3xl pointer-events-none"></div>
    
    <div class="relative z-10 w-full max-w-sm sm:max-w-md animate-fadeInUp">
      <!-- Logo & 标题 -->
      <div class="text-center mb-6 sm:mb-8 md:mb-10">
        <!-- Logo -->
        <div class="relative inline-block mb-4 sm:mb-6">
          <div class="w-18 h-18 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#07C160] to-[#059B4C] flex items-center justify-center shadow-2xl shadow-[#07C160]/30 animate-float">
            <svg class="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <!-- 光晕效果 -->
          <div class="absolute inset-0 rounded-2xl sm:rounded-3xl bg-[#07C160]/20 blur-xl animate-pulse"></div>
        </div>
        
        <h1 class="text-2xl sm:text-3xl font-bold text-white mb-2 sm:mb-3 tracking-tight">
          加入视频通话
        </h1>
        <p class="text-[#8E8EA0] text-sm sm:text-base">
          输入房间码和密码进入房间
        </p>
      </div>

      <!-- 表单卡片 -->
      <div 
        class="relative overflow-hidden rounded-2xl sm:rounded-3xl transition-transform duration-300"
        :class="{ 'animate-shake': shake }"
      >
        <!-- 卡片背景 -->
        <div class="absolute inset-0 bg-gradient-to-br from-[#1C1C28]/80 via-[#12121A]/90 to-[#0A0A0F] backdrop-blur-xl"></div>
        <div class="absolute inset-0 rounded-2xl sm:rounded-3xl border border-white/5"></div>
        
        <!-- 顶部高亮线 -->
        <div class="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#07C160]/50 to-transparent"></div>
        
        <div class="relative p-5 sm:p-6 md:p-8">
          <form @submit.prevent="handleSubmit" class="space-y-4 sm:space-y-5 md:space-y-6">
            <!-- 房间码输入 -->
            <div class="space-y-1.5 sm:space-y-2">
              <label class="block text-[#8E8EA0] text-xs sm:text-sm font-medium">房间码</label>
              <div class="relative group">
                <input
                  v-model="roomCode"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]*"
                  placeholder="请输入6位房间码"
                  class="w-full px-4 sm:px-5 py-3 sm:py-4 bg-[#12121A]/80 border border-white/10 rounded-xl sm:rounded-2xl text-white placeholder-[#5C5C7A] focus:outline-none focus:border-[#07C160]/50 focus:ring-2 focus:ring-[#07C160]/20 transition-all duration-300 text-sm sm:text-base"
                  maxlength="6"
                />
                <div class="absolute inset-0 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#07C160]/0 via-[#07C160]/10 to-[#07C160]/0 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity duration-500"></div>
              </div>
            </div>

            <!-- 密码输入 -->
            <div class="space-y-1.5 sm:space-y-2">
              <label class="block text-[#8E8EA0] text-xs sm:text-sm font-medium">密码</label>
              <div class="relative group">
                <input
                  v-model="password"
                  type="password"
                  inputmode="numeric"
                  pattern="[0-9]*"
                  placeholder="请输入密码"
                  class="w-full px-4 sm:px-5 py-3 sm:py-4 bg-[#12121A]/80 border border-white/10 rounded-xl sm:rounded-2xl text-white placeholder-[#5C5C7A] focus:outline-none focus:border-[#07C160]/50 focus:ring-2 focus:ring-[#07C160]/20 transition-all duration-300 text-sm sm:text-base"
                  maxlength="6"
                />
                <div class="absolute inset-0 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#07C160]/0 via-[#07C160]/10 to-[#07C160]/0 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity duration-500"></div>
              </div>
            </div>

            <!-- 错误提示 -->
            <div v-if="error" class="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[#FA5151]/10 border border-[#FA5151]/20">
              <p class="text-[#FA5151] text-xs sm:text-sm text-center flex items-center justify-center gap-2">
                <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                {{ error }}
              </p>
            </div>

            <!-- 提交按钮 -->
            <button
              type="submit"
              :disabled="loading"
              class="relative w-full py-3 sm:py-4 rounded-xl sm:rounded-2xl font-medium text-sm sm:text-base overflow-hidden transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <!-- 按钮背景 -->
              <div class="absolute inset-0 bg-gradient-to-r from-[#07C160] to-[#10D96A] transition-all duration-300 group-hover:from-[#10D96A] group-hover:to-[#07C160]"></div>
              
              <!-- 光泽效果 -->
              <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              
              <!-- 发光效果 -->
              <div class="absolute inset-0 shadow-lg shadow-[#07C160]/40 group-hover:shadow-[#07C160]/60 transition-all duration-300"></div>
              
              <span class="relative flex items-center justify-center gap-2 text-white">
                <svg v-if="loading" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ loading ? '验证中...' : '进入房间' }}
              </span>
            </button>
          </form>

        </div>
      </div>
      
      <!-- 底部版权 -->
      <p class="text-center text-[#5C5C7A] text-[10px] sm:text-xs mt-6 sm:mt-8">
        MediaSoup Video Chat System
      </p>
    </div>
  </div>
</template>

<style scoped>
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
  20%, 40%, 60%, 80% { transform: translateX(4px); }
}

.animate-shake {
  animation: shake 0.5s ease-in-out;
}

/* Logo 尺寸 */
.w-18 {
  width: 4.5rem;
}
.h-18 {
  height: 4.5rem;
}
</style>
