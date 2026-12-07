import { Pause, Play, Repeat, RotateCcw, SkipBack, SkipForward, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SPEEDS, type PlaybackSpeed } from '@/hooks/useSignPlayback';

interface Props {
  canPlay: boolean;
  isPlaying: boolean;
  atStart: boolean;
  atEnd: boolean;
  speed: PlaybackSpeed;
  onPlay: () => void;
  onPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onRestart: () => void;
  onRepeat: () => void;
  onSpeed: (speed: PlaybackSpeed) => void;
  onClear: () => void;
  canClear: boolean;
}

export function PlaybackControls({
  canPlay,
  isPlaying,
  atStart,
  atEnd,
  speed,
  onPlay,
  onPause,
  onPrevious,
  onNext,
  onRestart,
  onRepeat,
  onSpeed,
  onClear,
  canClear,
}: Props) {
  return (
    <div className="playback">
      <Button variant="outline" size="icon" className="transport-btn" title="Reiniciar" aria-label="Reiniciar desde la primera seña" disabled={!canPlay} onClick={onRestart}>
        <RotateCcw />
      </Button>
      <Button variant="outline" size="icon" className="transport-btn" title="Anterior" aria-label="Seña anterior" disabled={!canPlay || atStart} onClick={onPrevious}>
        <SkipBack />
      </Button>
      <Button variant="default" size="icon" className="transport-play" title={isPlaying ? 'Pausar' : 'Reproducir'} aria-label={isPlaying ? 'Pausar secuencia' : 'Reproducir secuencia'} disabled={!canPlay} onClick={isPlaying ? onPause : onPlay}>
        {isPlaying ? <Pause /> : <Play />}
      </Button>
      <Button variant="outline" size="icon" className="transport-btn" title="Siguiente" aria-label="Seña siguiente" disabled={!canPlay || atEnd} onClick={onNext}>
        <SkipForward />
      </Button>
      <Button variant="outline" size="icon" className="transport-btn" title="Repetir secuencia" aria-label="Repetir secuencia desde el inicio" disabled={!canPlay} onClick={onRepeat}>
        <Repeat />
      </Button>
      <div className="speed-group">
        <label className="speed-label" htmlFor="playback-speed">Velocidad</label>
        <select id="playback-speed" className="speed-select" value={speed} disabled={!canPlay} onChange={event => onSpeed(Number(event.target.value) as PlaybackSpeed)}>
          {SPEEDS.map(option => (
            <option key={option} value={option}>{option}x</option>
          ))}
        </select>
      </div>
      <Button variant="ghost" size="icon" className="transport-btn" title="Limpiar mensaje y secuencia" aria-label="Limpiar mensaje y secuencia" disabled={!canClear} onClick={onClear}>
        <Trash2 />
      </Button>
    </div>
  );
}
