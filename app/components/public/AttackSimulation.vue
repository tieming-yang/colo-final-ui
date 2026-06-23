<template>
  <div class="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center bg-card/60 rounded-2xl border border-border overflow-hidden">
    <!-- Grid background inside card -->
    <div class="absolute inset-0 bg-[url('/assets/grid-pattern.png')] bg-repeat opacity-[0.08]" />

    <!-- Ambient glow behind shield -->
    <div class="absolute w-48 h-48 bg-primary/10 rounded-full blur-2xl animate-pulse" />

    <!-- Attack Simulation SVG -->
    <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" class="w-full h-full z-10 select-none">
      <defs>
        <!-- Server sphere gradient -->
        <radialGradient id="serverGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="var(--ui-bg-elevated)" />
          <stop offset="85%" stop-color="var(--ui-bg)" />
          <stop offset="100%" stop-color="var(--ui-primary)" />
        </radialGradient>
        <!-- Shield gradient -->
        <linearGradient id="shieldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--ui-secondary)" />
          <stop offset="50%" stop-color="var(--ui-primary)" />
          <stop offset="100%" stop-color="var(--ui-secondary)" />
        </linearGradient>
      </defs>

      <!-- Connection network lines -->
      <g stroke="var(--ui-primary)" stroke-width="0.5" opacity="0.15">
        <line x1="200" y1="200" x2="50" y2="50" />
        <line x1="200" y1="200" x2="350" y2="50" />
        <line x1="200" y1="200" x2="50" y2="350" />
        <line x1="200" y1="200" x2="350" y2="350" />
        <line x1="200" y1="200" x2="200" y2="20" />
        <line x1="200" y1="200" x2="200" y2="380" />
      </g>

      <!-- Outer Shield Mesh (Where attacks bounce off) -->
      <polygon 
        points="200,90 295,145 295,255 200,310 105,255 105,145" 
        fill="none" 
        stroke="url(#shieldBorder)" 
        stroke-width="2" 
        class="shield-mesh" 
      />
      <!-- Outer Shield faint hexagonal filling -->
      <polygon 
        points="200,90 295,145 295,255 200,310 105,255 105,145" 
        fill="var(--ui-primary)" 
        fill-opacity="0.02"
      />

      <!-- Inner Clean Server Sphere -->
      <circle cx="200" cy="200" r="45" fill="url(#serverGlow)" stroke="var(--ui-primary)" stroke-width="1.5" class="server-sphere" />
      
      <!-- Mini server icon inside inner sphere -->
      <g transform="translate(185, 185)" stroke="var(--ui-primary)" stroke-width="1.5" fill="none" opacity="0.8">
        <rect x="2" y="2" width="26" height="8" rx="1" />
        <rect x="2" y="12" width="26" height="8" rx="1" />
        <circle cx="6" cy="6" r="1" fill="var(--ui-primary)" />
        <circle cx="6" cy="16" r="1" fill="var(--ui-secondary)" />
        <line x1="20" y1="6" x2="24" y2="6" />
        <line x1="20" y1="16" x2="24" y2="16" />
      </g>

      <!-- Shield collision impact rings (trigger on hit) -->
      <polygon 
        points="200,85 300,142 300,258 200,315 100,258 100,142" 
        fill="none" 
        stroke="var(--ui-secondary)" 
        stroke-width="1" 
        class="shield-ripple" 
      />

      <!-- ATTACK PARTICLES (Red, flying in, dissolving at shield radius 110) -->
      <!-- Particle 1: Top-Right -->
      <circle cx="0" cy="0" r="4" class="attack-p p-tr-1" />
      <circle cx="0" cy="0" r="3" class="attack-p p-tr-2" />

      <!-- Particle 2: Top-Left -->
      <circle cx="0" cy="0" r="4" class="attack-p p-tl-1" />
      
      <!-- Particle 3: Bottom-Right -->
      <circle cx="0" cy="0" r="5" class="attack-p p-br-1" />
      
      <!-- Particle 4: Bottom-Left -->
      <circle cx="0" cy="0" r="3" class="attack-p p-bl-1" />
      <circle cx="0" cy="0" r="4" class="attack-p p-bl-2" />

      <!-- Particle 5: Top-Middle -->
      <circle cx="0" cy="0" r="4.5" class="attack-p p-tm-1" />

      <!-- Particle 6: Bottom-Middle -->
      <circle cx="0" cy="0" r="3.5" class="attack-p p-bm-1" />
    </svg>

    <!-- SwarmTrap Status Indicator -->
    <div class="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-muted/80 backdrop-blur border border-border py-1.5 px-3 rounded-lg text-[11px] font-mono text-muted-foreground">
      <div class="flex items-center gap-1.5">
        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
        <span class="text-emerald-400 font-bold">SWARMTRAP ACTIVE</span>
      </div>
      <div class="text-right">
        <span>FILTERED: </span>
        <span class="text-brand-secondary font-bold">99.5%</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.server-sphere {
  filter: drop-shadow(0 0 10px rgba(var(--ui-primary), 0.4));
}

.shield-mesh {
  animation: pulse-shield 4s infinite ease-in-out;
}

.shield-ripple {
  transform-origin: 200px 200px;
  animation: ripple-shield 2s infinite linear;
  opacity: 0;
}

@keyframes pulse-shield {
  0%, 100% {
    filter: drop-shadow(0 0 5px rgba(var(--ui-secondary), 0.3));
    stroke-width: 2;
  }
  50% {
    filter: drop-shadow(0 0 15px rgba(var(--ui-secondary), 0.6));
    stroke-width: 3;
  }
}

@keyframes ripple-shield {
  0% {
    transform: scale(0.95);
    opacity: 0.8;
    stroke: var(--ui-secondary);
  }
  50% {
    transform: scale(1.05);
    opacity: 0.3;
    stroke: var(--ui-primary);
  }
  100% {
    transform: scale(1.15);
    opacity: 0;
  }
}

/* Attack particle base style */
.attack-p {
  fill: #ef4444;
  filter: drop-shadow(0 0 4px #ef4444);
}

/* Animations for each particle heading to 200,200 but dissolving at approx distance 110 */
@keyframes fly-tr-1 {
  0% { transform: translate(370px, 60px); opacity: 1; }
  65% { transform: translate(310px, 130px); opacity: 1; fill: #ef4444; }
  75% { transform: translate(295px, 145px); opacity: 0.9; fill: #fb7185; } /* Impact border */
  90% { transform: translate(280px, 160px); opacity: 0; fill: #ffffff; filter: blur(2px); }
  100% { transform: translate(280px, 160px); opacity: 0; }
}

@keyframes fly-tr-2 {
  0% { transform: translate(340px, 20px); opacity: 1; }
  60% { transform: translate(305px, 135px); opacity: 1; }
  72% { transform: translate(295px, 145px); opacity: 0.8; fill: #fca5a5; }
  85% { transform: translate(285px, 155px); opacity: 0; fill: #ffffff; }
  100% { transform: translate(285px, 155px); opacity: 0; }
}

@keyframes fly-tl-1 {
  0% { transform: translate(40px, 50px); opacity: 1; }
  70% { transform: translate(95px, 135px); opacity: 1; }
  80% { transform: translate(105px, 145px); opacity: 0.9; fill: #fb7185; }
  92% { transform: translate(115px, 155px); opacity: 0; fill: #ffffff; filter: blur(3px); }
  100% { transform: translate(115px, 155px); opacity: 0; }
}

@keyframes fly-br-1 {
  0% { transform: translate(360px, 340px); opacity: 1; }
  65% { transform: translate(310px, 270px); opacity: 1; }
  75% { transform: translate(295px, 255px); opacity: 0.9; fill: #fb7185; }
  90% { transform: translate(280px, 240px); opacity: 0; fill: #ffffff; }
  100% { transform: translate(280px, 240px); opacity: 0; }
}

@keyframes fly-bl-1 {
  0% { transform: translate(30px, 350px); opacity: 1; }
  65% { transform: translate(90px, 270px); opacity: 1; }
  75% { transform: translate(105px, 255px); opacity: 0.8; fill: #fca5a5; }
  90% { transform: translate(120px, 240px); opacity: 0; fill: #ffffff; filter: blur(2px); }
  100% { transform: translate(120px, 240px); opacity: 0; }
}

@keyframes fly-bl-2 {
  0% { transform: translate(60px, 380px); opacity: 1; }
  70% { transform: translate(95px, 265px); opacity: 1; }
  80% { transform: translate(105px, 255px); opacity: 0.9; fill: #fb7185; }
  92% { transform: translate(115px, 245px); opacity: 0; fill: #ffffff; }
  100% { transform: translate(115px, 245px); opacity: 0; }
}

@keyframes fly-tm-1 {
  0% { transform: translate(200px, 10px); opacity: 1; }
  72% { transform: translate(200px, 80px); opacity: 1; }
  82% { transform: translate(200px, 90px); opacity: 0.9; fill: #fb7185; }
  95% { transform: translate(200px, 100px); opacity: 0; fill: #ffffff; filter: blur(2px); }
  100% { transform: translate(200px, 100px); opacity: 0; }
}

@keyframes fly-bm-1 {
  0% { transform: translate(200px, 390px); opacity: 1; }
  70% { transform: translate(200px, 320px); opacity: 1; }
  80% { transform: translate(200px, 310px); opacity: 0.8; fill: #fca5a5; }
  95% { transform: translate(200px, 300px); opacity: 0; fill: #ffffff; }
  100% { transform: translate(200px, 300px); opacity: 0; }
}

/* Animation delays and iterations to make it continuous */
.p-tr-1 { animation: fly-tr-1 3.2s infinite linear; }
.p-tr-2 { animation: fly-tr-2 3.8s infinite linear; animation-delay: 1.2s; }
.p-tl-1 { animation: fly-tl-1 4.2s infinite linear; animation-delay: 0.5s; }
.p-br-1 { animation: fly-br-1 3.5s infinite linear; animation-delay: 2.1s; }
.p-bl-1 { animation: fly-bl-1 4.5s infinite linear; animation-delay: 1.6s; }
.p-bl-2 { animation: fly-bl-2 3.9s infinite linear; animation-delay: 2.8s; }
.p-tm-1 { animation: fly-tm-1 4.0s infinite linear; animation-delay: 0.9s; }
.p-bm-1 { animation: fly-bm-1 3.6s infinite linear; animation-delay: 2.3s; }
</style>
