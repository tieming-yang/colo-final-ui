<template>
  <div class="absolute inset-0 w-full h-[100svh] flex items-center justify-center pointer-events-none select-none overflow-hidden z-0"
       style="mask-image: linear-gradient(to bottom, black 15%, rgba(0, 0, 0, 0.15) 70%, transparent 95%);
              -webkit-mask-image: linear-gradient(to bottom, black 15%, rgba(0, 0, 0, 0.15) 70%, transparent 95%);">
    
    <!-- Ambient glowing backgrounds behind the logo -->
    <div class="absolute w-[80vw] h-[80vw] max-w-[600px] max-h-[600px] bg-gradient-to-tr from-primary/10 to-secondary/15 rounded-full blur-[100px] animate-pulse-slow" />
    
    <!-- Subtle center spotlight glow directly behind the logo -->
    <div class="absolute w-80 h-80 bg-primary/25 rounded-full blur-[90px] animate-spotlight" />

    <!-- Giant Watermark Logo -->
    <img 
      src="/logo-a.webp" 
      alt="ColoAgents Watermark" 
      class="logo-watermark w-auto h-[100svh] max-w-none object-contain filter brightness-105 contrast-110" 
    />
  </div>
</template>

<style scoped>
.logo-watermark {
  animation: watermark-pulse 12s infinite ease-in-out;
}

@keyframes watermark-pulse {
  0%, 100% {
    transform: scale(1) translateY(0);
    opacity: 0.35;
  }
  50% {
    transform: scale(1.02) translateY(-8px);
    opacity: 0.45;
  }
}

.animate-pulse-slow {
  animation: pulse-slow 10s infinite ease-in-out;
}

.animate-spotlight {
  animation: spotlight-pulse 8s infinite ease-in-out;
}

@keyframes spotlight-pulse {
  0%, 100% {
    transform: scale(0.9);
    opacity: 0.7;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
}

@keyframes pulse-slow {
  0%, 100% {
    opacity: 0.4;
    transform: scale(0.95);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05);
  }
}
</style>
