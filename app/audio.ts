let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    // Standard AudioContext or webkit prefix for compatibility
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export function resumeAudioContext() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    ctx.resume();
  }
}

// 1. Som de bolha estourando / clique (rápido e orgânico)
export function playClickSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  resumeAudioContext();

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  // Pitch sweep rápido para dar o efeito de bolha "pop"
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.exponentialRampToValueAtTime(1200, now + 0.08);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.08);
}

// 2. Som de acerto (duplo chamego brilhante / bolhinha de sucesso)
export function playSuccessSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  resumeAudioContext();

  const now = ctx.currentTime;
  
  // Primeiro tom
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = "triangle";
  osc1.frequency.setValueAtTime(523.25, now); // C5
  osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.1); // E5
  gain1.gain.setValueAtTime(0.12, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.15);

  // Segundo tom com atraso (brilho da bolha)
  const delay = 0.08;
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(783.99, now + delay); // G5
  osc2.frequency.exponentialRampToValueAtTime(1046.50, now + delay + 0.12); // C6
  gain2.gain.setValueAtTime(0.1, now + delay);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.18);
  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now + delay);
  osc2.stop(now + delay + 0.18);
}

// 3. Som de erro (um "boing" com descida rápida de frequência)
export function playFailureSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  resumeAudioContext();

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sawtooth"; // Sawtooth dá uma textura mais engraçada
  
  // Efeito de "boing" descendente
  osc.frequency.setValueAtTime(220, now); // A3
  osc.frequency.exponentialRampToValueAtTime(80, now + 0.25); // Frequência baixa

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  // Filtro passa-baixa para deixar o som mais "gordo" e menos estridente
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(400, now);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.3);
}

// 4. Som de vitória final (arpejo feliz de fanfarra 8-bit)
export function playVictorySound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  resumeAudioContext();

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
  const durations = [0.1, 0.1, 0.1, 0.3];
  const delays = [0, 0.1, 0.2, 0.3];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = idx === 3 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now + delays[idx]);
    
    const vol = idx === 3 ? 0.15 : 0.1;
    gain.gain.setValueAtTime(vol, now + delays[idx]);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delays[idx] + durations[idx]);

    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now + delays[idx]);
    osc.stop(now + delays[idx] + durations[idx]);
  });
}
