import { useCallback, useEffect, useRef, useState } from 'react';

/** Sons gerados no navegador — nenhum arquivo de terceiros, nada de autoplay. */
export const SOUNDS = [
  { key: 'white', label: 'Ruído branco' },
  { key: 'brown', label: 'Ruído marrom' },
  { key: 'rain', label: 'Chuva' },
];

function createNoiseBuffer(context, kind) {
  const seconds = 2;
  const length = context.sampleRate * seconds;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;

  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1;

    if (kind === 'brown') {
      // integração do ruído branco = ruído marrom (mais grave, menos agressivo)
      last = (last + 0.02 * white) / 1.02;
      data[index] = last * 3.2;
    } else {
      data[index] = white;
    }
  }

  return buffer;
}

/**
 * Player de sons ambientes com Web Audio API.
 * Regras de segurança de áudio do navegador: o AudioContext só é criado
 * dentro de um clique do usuário (play), nunca no carregamento da página.
 * Sempre existe no máximo UMA fonte tocando.
 */
export function useAmbientSound({ sound: initialSound = 'white', volume: initialVolume = 0.4 } = {}) {
  const contextRef = useRef(null);
  const sourceRef = useRef(null);
  const gainRef = useRef(null);

  const [sound, setSound] = useState(initialSound);
  const [volume, setVolume] = useState(initialVolume);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(null);

  const stop = useCallback(() => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch {
        /* já parado */
      }
      try {
        sourceRef.current.disconnect();
      } catch {
        /* ignorado */
      }
      sourceRef.current = null;
    }
    setPlaying(false);
  }, []);

  const play = useCallback(
    (soundKey = sound) => {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;

      if (!AudioCtx) {
        setError('Seu navegador não suporta áudio gerado. As demais funções continuam disponíveis.');
        return;
      }

      try {
        if (!contextRef.current) contextRef.current = new AudioCtx();
        const context = contextRef.current;

        if (context.state === 'suspended') context.resume();

        stop(); // garante uma única fonte tocando

        const source = context.createBufferSource();
        source.buffer = createNoiseBuffer(context, soundKey);
        source.loop = true;

        const filter = context.createBiquadFilter();
        if (soundKey === 'rain') {
          filter.type = 'bandpass';
          filter.frequency.value = 1100;
          filter.Q.value = 0.6;
        } else {
          filter.type = 'lowpass';
          filter.frequency.value = soundKey === 'brown' ? 750 : 6000;
        }

        const gain = context.createGain();
        gain.gain.value = volume;

        source.connect(filter).connect(gain).connect(context.destination);
        source.start();

        sourceRef.current = source;
        gainRef.current = gain;
        setSound(soundKey);
        setPlaying(true);
        setError(null);
      } catch {
        setError('Não foi possível iniciar o áudio neste navegador.');
      }
    },
    [sound, volume, stop]
  );

  const toggle = useCallback(() => {
    if (playing) stop();
    else play(sound);
  }, [playing, play, sound, stop]);

  /** Trocar de som com o player tocando reinicia a fonte (nunca sobrepõe). */
  const selectSound = useCallback(
    (soundKey) => {
      setSound(soundKey);
      if (playing) play(soundKey);
    },
    [playing, play]
  );

  const changeVolume = useCallback((nextVolume) => {
    const value = Math.min(1, Math.max(0, Number(nextVolume)));
    setVolume(value);
    if (gainRef.current) gainRef.current.gain.value = value;
  }, []);

  // Limpeza ao desmontar o provedor
  useEffect(
    () => () => {
      if (sourceRef.current) {
        try {
          sourceRef.current.stop();
        } catch {
          /* ignorado */
        }
      }
      if (contextRef.current) contextRef.current.close().catch(() => {});
      contextRef.current = null;
    },
    []
  );

  return { sound, volume, playing, error, play, stop, toggle, selectSound, changeVolume };
}
