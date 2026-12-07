import { CircleAlert, Hand, ImageOff, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PlaybackControls } from './PlaybackControls';
import type { SignPlayback } from '@/hooks/useSignPlayback';
import type { TranslationResult } from '@/lib/signs/translationService';

interface Props {
  playback: SignPlayback;
  result: TranslationResult | null;
  onClear: () => void;
  canClear: boolean;
}

export function SignSequencePlayer({ playback, result, onClear, canClear }: Props) {
  const {
    total, index, current, isPlaying, completed, speed, mediaStatus, error, videoRef,
    play, pause, next, previous, restart, repeat, selectIndex, setSpeed, markLoaded, markFailed, handleVideoEnded,
  } = playback;
  const hasSequence = total > 0;
  const kind = current?.kind ?? 'image';
  const statusLabel = !result ? 'En espera' : !hasSequence ? 'Sin recursos' : completed ? 'Secuencia finalizada' : isPlaying ? 'Reproduciendo' : 'En pausa';
  const statusClass = !result ? '' : !hasSequence ? 'is-missing' : completed ? 'is-completed' : isPlaying ? 'is-playing' : 'is-paused';

  return (
    <section className="panel player-panel" aria-label="Visualización en señas">
      <div className="panel-head">
        <h2 className="section-heading"><Video /> Visualización en señas</h2>
        <span className={`state-badge ${statusClass}`.trim()}>{statusLabel}</span>
      </div>

      <div className="player-canvas">
        {!result && (
          <div className="player-empty">
            <div className="empty-symbol"><Hand aria-hidden="true" /></div>
            <h3>Escribe o habla para comenzar</h3>
            <p>Tu mensaje se mostrará como una secuencia real de señas LSP.</p>
          </div>
        )}
        {result && !hasSequence && (
          <div className="player-empty">
            <div className="empty-symbol missing"><ImageOff aria-hidden="true" /></div>
            <h3>No hay recursos visuales para este texto</h3>
            {result.unavailable.length > 0 && <p className="unavailable-line">Sin imagen: {result.unavailable.join(' · ')}</p>}
          </div>
        )}
        {hasSequence && mediaStatus !== 'ready' && mediaStatus !== 'error' && <div className="skeleton" aria-hidden="true" />}
        {current && mediaStatus === 'error' && (
          <div className="player-empty">
            <div className="empty-symbol missing"><ImageOff aria-hidden="true" /></div>
            <h3>No se pudo cargar este recurso visual</h3>
            <p>Puedes continuar con la siguiente seña.</p>
            <Button variant="outline" size="sm" disabled={index + 1 >= total} onClick={next}>Siguiente</Button>
          </div>
        )}
        {current && mediaStatus !== 'error' && kind === 'image' && (
          <img
            key={current.id}
            className="player-media"
            src={current.mediaUrl}
            alt={current.alt ?? `Seña: ${current.expression}`}
            onLoad={markLoaded}
            onError={markFailed}
          />
        )}
        {current && mediaStatus !== 'error' && kind === 'video' && (
          <video
            key={current.id}
            ref={videoRef}
            className="player-media"
            src={current.mediaUrl}
            preload="auto"
            playsInline
            onLoadedData={markLoaded}
            onError={markFailed}
            onEnded={handleVideoEnded}
            aria-label={`Seña: ${current.expression}`}
          />
        )}
      </div>

      <div className="player-bottom">
        <div className="progress-label">
          <span>{current ? (current.type === 'letter' ? `${current.word ?? ''} · Letra ${current.expression}` : current.expression) : result ? 'Sin seña disponible' : 'Esperando una seña'}</span>
          <span>{hasSequence ? `Seña ${index + 1} de ${total}` : '0 señas'}</span>
        </div>
        <div className="progress-track">
          <progress aria-label="Progreso de la secuencia" value={hasSequence ? index + 1 : 0} max={total || 1} />
        </div>
        <PlaybackControls
          canPlay={hasSequence}
          isPlaying={isPlaying}
          atStart={index === 0}
          atEnd={index + 1 >= total}
          speed={speed}
          onPlay={play}
          onPause={pause}
          onPrevious={previous}
          onNext={next}
          onRestart={restart}
          onRepeat={repeat}
          onSpeed={setSpeed}
          onClear={onClear}
          canClear={canClear}
        />
        {result && (
          <div className="original-text">
            <small>TEXTO ORIGINAL</small>
            <span>{result.original}</span>
          </div>
        )}
        {result && (
          <p className="result-message" role="status">
            {result.representation === 'fingerspelling' || result.representation === 'mixed'
              ? 'Deletreo manual LSP: no es una traducción gramatical completa.'
              : result.representation === 'expression'
                ? 'Seña completa verificada para la expresión.'
                : result.representation === 'vocabulary' ? 'Secuencia de señas de vocabulario verificadas.' : ''}
            {result.unavailable.length > 0 && ` Sin imagen disponible: ${result.unavailable.join(', ')}.`}
          </p>
        )}
        {current && (
          <p className="result-message">
            Fuente: <a href={current.source.url} target="_blank" rel="noreferrer" className="underline">{current.source.name}</a>
            {current.license && ` · ${current.license}`}
          </p>
        )}
        {error && <p className="voice-status voice-error" role="alert"><CircleAlert size={13} className="inline" /> {error}</p>}
      </div>
    </section>
  );
}
