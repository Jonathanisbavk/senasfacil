import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { SPEEDS, type PlaybackSpeed } from "@/hooks/useSignPlayback";

interface Props {
  canPlay: boolean;
  isPlaying: boolean;
  completed: boolean;
  atStart: boolean;
  atEnd: boolean;
  speed: PlaybackSpeed;
  onPlay: () => void;
  onPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onRestart: () => void;
  onSpeed: (speed: PlaybackSpeed) => void;
}

const speedName = (value: PlaybackSpeed) =>
  value === 1 ? "1×" : `${String(value).replace(".", ",")}×`;

export function PlaybackControls({
  canPlay,
  isPlaying,
  completed,
  atStart,
  atEnd,
  speed,
  onPlay,
  onPause,
  onPrevious,
  onNext,
  onRestart,
  onSpeed,
}: Props) {
  const playLabel = isPlaying ? "Pausar" : completed ? "Volver a reproducir" : "Reproducir";
  return (
    <div className="transport">
      <div className="transport-main">
        <button
          type="button"
          className="t-btn"
          title="Desde el inicio (Inicio)"
          aria-label="Volver a la primera seña"
          aria-keyshortcuts="Home"
          disabled={!canPlay || (atStart && !completed)}
          onClick={onRestart}
        >
          <RotateCcw aria-hidden="true" />
        </button>
        <button
          type="button"
          className="t-btn"
          title="Anterior (←)"
          aria-label="Seña anterior"
          aria-keyshortcuts="ArrowLeft"
          disabled={!canPlay || atStart}
          onClick={onPrevious}
        >
          <SkipBack aria-hidden="true" />
        </button>
        <button
          type="button"
          className="t-btn t-play"
          title={`${playLabel} (Espacio)`}
          aria-label={playLabel}
          aria-keyshortcuts="Space"
          disabled={!canPlay}
          onClick={isPlaying ? onPause : onPlay}
        >
          {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="t-btn"
          title="Siguiente (→)"
          aria-label="Seña siguiente"
          aria-keyshortcuts="ArrowRight"
          disabled={!canPlay || atEnd}
          onClick={onNext}
        >
          <SkipForward aria-hidden="true" />
        </button>
      </div>
      <div className="speed" role="group" aria-labelledby="speed-label">
        <span className="speed-label" id="speed-label">
          Velocidad
        </span>
        <div className="speed-options">
          {SPEEDS.map((option) => (
            <button
              key={option}
              type="button"
              className="speed-option"
              aria-pressed={speed === option}
              aria-label={
                option === 0.5 ? "Lenta, 0,5 veces" : option === 1 ? "Normal" : "Rápida, 1,5 veces"
              }
              disabled={!canPlay}
              onClick={() => onSpeed(option)}
            >
              {speedName(option)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
