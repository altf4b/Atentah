import Button from '../ui/Button.jsx';
import { useFocus } from '../../contexts/FocusContext.jsx';
import { SOUNDS } from '../../hooks/useAmbientSound.js';

/** Player de sons ambientes (ruído gerado no navegador). */
export default function AmbientPlayer() {
  const { ambient } = useFocus();

  return (
    <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-card p-5">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg text-ink">Sons ambientes</h2>
        {ambient.playing && <span className="text-xs text-ink-soft">tocando</span>}
      </header>

      <div className="flex flex-col gap-1.5">
        {SOUNDS.map((sound) => {
          const active = ambient.sound === sound.key;
          return (
            <button
              key={sound.key}
              type="button"
              onClick={() => ambient.selectSound(sound.key)}
              aria-pressed={active}
              className={[
                'flex items-center justify-between rounded-[var(--radius-button)] border px-3 py-2 text-sm transition-colors',
                active
                  ? 'border-ink bg-paper text-ink'
                  : 'border-line bg-paper text-ink-soft hover:border-ink-soft/40 hover:text-ink',
              ].join(' ')}
            >
              {sound.label}
              {active && ambient.playing && <span aria-hidden="true">▮▮</span>}
            </button>
          );
        })}
      </div>

      <label className="flex flex-col gap-1.5 text-sm text-ink">
        Volume
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={ambient.volume}
          onChange={(event) => ambient.changeVolume(event.target.value)}
          className="accent-[#2C2A29]"
          aria-label="Volume do som ambiente"
        />
      </label>

      <Button variant={ambient.playing ? 'secondary' : 'primary'} onClick={ambient.toggle}>
        {ambient.playing ? 'Pausar som' : 'Tocar som'}
      </Button>

      {ambient.error && <p className="text-xs text-[#8C3A30]">{ambient.error}</p>}

      <p className="text-xs text-ink-soft">
        Os sons são gerados no próprio navegador (Web Audio API) — nenhum arquivo externo
        ou material protegido é usado.
      </p>
    </section>
  );
}
