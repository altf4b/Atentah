let context;
let current;

export function unlockAudio() {
  context ??= new AudioContext();
  context.resume();
}

export function stopSound() {
  current?.source.stop();
  current = null;
}

export function playSound(type, volume) {
  unlockAudio();
  stopSound();

  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = type === "brown" ? last * 3.5 : white * 0.3;
  }

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = context.createBiquadFilter();
  filter.frequency.value = type === "rain" ? 1500 : 20000;

  const gain = context.createGain();
  gain.gain.value = volume;

  source.connect(filter).connect(gain).connect(context.destination);
  source.start();
  current = { source, gain };
}

export function setVolume(volume) {
  if (current) current.gain.gain.value = volume;
}

export function playAlarm() {
  if (!context) return;
  for (let i = 0; i < 3; i++) {
    const oscillator = context.createOscillator();
    oscillator.frequency.value = 880;
    oscillator.connect(context.destination);
    oscillator.start(context.currentTime + i * 0.4);
    oscillator.stop(context.currentTime + i * 0.4 + 0.2);
  }
}