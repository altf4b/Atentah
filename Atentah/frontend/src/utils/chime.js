/**
 * Alarme curto de fim de sessão, gerado com Web Audio (nenhum arquivo de áudio
 * é necessário, então nada de licenciamento de terceiros).
 */
export function playChime({ times = 2 } = {}) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const start = ctx.currentTime;

    for (let index = 0; index < times; index += 1) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = start + index * 0.3;

      oscillator.type = 'sine';
      oscillator.frequency.value = index % 2 === 0 ? 880 : 620;

      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.22, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.26);

      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.28);
    }

    window.setTimeout(() => ctx.close().catch(() => {}), times * 320 + 200);
  } catch {
    /* sem áudio: o app continua funcionando com o aviso visual */
  }
}
