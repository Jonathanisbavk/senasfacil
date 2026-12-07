import { forwardRef, useEffect, useMemo, useRef } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { ALPHABET_LICENSE, ALPHABET_SOURCE, ALPHABET_TITLE } from "@/lib/signs/signDictionary";
import { PlaybackControls } from "./PlaybackControls";
import { SequenceTimeline } from "./SequenceTimeline";
import type { SignPlayback } from "@/hooks/useSignPlayback";
import type { TranslationResult } from "@/lib/signs/translationService";
import { groupAt, groupWords } from "@/lib/signs/wordGroups";

interface Props {
  playback: SignPlayback;
  result: TranslationResult | null;
  presenting: boolean;
  onTogglePresenting: () => void;
}

export const SignSequencePlayer = forwardRef<HTMLElement, Props>(function SignSequencePlayer(
  { playback, result, presenting, onTogglePresenting },
  ref,
) {
  const {
    sequence,
    total,
    index,
    current,
    isPlaying,
    completed,
    speed,
    mediaStatus,
    error,
    videoRef,
    play,
    pause,
    next,
    previous,
    restart,
    selectIndex,
    setSpeed,
    markLoaded,
    markFailed,
    handleVideoEnded,
  } = playback;
  const hasSequence = total > 0;
  const presentButton = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  // Keep keyboard focus on the toggle when entering or leaving presentation mode.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    presentButton.current?.focus({ preventScroll: true });
  }, [presenting]);
  const kind = current?.kind ?? "image";
  const groups = useMemo(() => groupWords(sequence), [sequence]);
  const word = groupAt(groups, index);

  const status = !result
    ? { label: "En espera", tone: "" }
    : !hasSequence
      ? { label: "Sin señas", tone: "is-missing" }
      : completed
        ? { label: "Terminado", tone: "is-completed" }
        : isPlaying
          ? { label: "Reproduciendo", tone: "is-playing" }
          : { label: "En pausa", tone: "" };

  const isLetter = current?.type === "letter";
  const isAlphabet = result?.original === ALPHABET_TITLE;
  const announcement =
    current && !isPlaying
      ? `${isLetter ? `Letra ${current.expression}` : current.expression}, seña ${index + 1} de ${total}`
      : completed
        ? "Secuencia terminada"
        : "";

  return (
    <section
      ref={ref}
      id="senas"
      className={`pane pane-output${presenting ? " is-presenting" : ""}`}
      aria-label="Tu mensaje en señas"
      {...(presenting ? { role: "dialog", "aria-modal": true } : {})}
    >
      <div className="stage-bar">
        <h2 className="stage-title">{presenting ? "SeñasFácil" : "En señas"}</h2>
        <div className="stage-bar-actions">
          <span className={`status-chip ${status.tone}`.trim()}>{status.label}</span>
          <button
            ref={presentButton}
            type="button"
            className="t-btn present-btn"
            title={
              presenting ? "Salir de pantalla completa (Esc)" : "Mostrar a la otra persona (F)"
            }
            aria-label={
              presenting
                ? "Salir de pantalla completa"
                : "Mostrar en pantalla completa a la otra persona"
            }
            aria-keyshortcuts={presenting ? "Escape" : "F"}
            aria-pressed={presenting}
            disabled={!hasSequence && !presenting}
            onClick={onTogglePresenting}
          >
            {presenting ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="stage">
        {!result && (
          <div className="stage-empty">
            <img src="/signs/alphabet/a.webp" alt="" width={132} height={132} />
            <div>
              <h3>Tu mensaje aparecerá aquí</h3>
              <p>
                Escríbelo o díctalo a la izquierda y pulsa «Mostrar en señas». Verás cada letra con
                su seña, una a la vez.
              </p>
            </div>
          </div>
        )}
        {result && !hasSequence && (
          <div className="stage-empty">
            <div>
              <h3>No hay señas para este texto</h3>
              <p>
                Usa letras del alfabeto: los números y los símbolos no tienen seña en el deletreo
                manual.
              </p>
              {result.unavailable.length > 0 && (
                <p className="missing-list">Sin seña disponible: {result.unavailable.join(", ")}</p>
              )}
            </div>
          </div>
        )}

        {current && mediaStatus === "error" && (
          <div className="stage-error">
            <h3>No se pudo cargar esta seña</h3>
            <p>Revisa tu conexión. Puedes seguir con la siguiente.</p>
            <button type="button" disabled={index + 1 >= total} onClick={next}>
              Ir a la siguiente seña
            </button>
          </div>
        )}

        {current && mediaStatus !== "error" && (
          <>
            <figure className="stage-figure">
              {mediaStatus !== "ready" && <div className="skeleton" aria-hidden="true" />}
              {kind === "image" ? (
                <img
                  key={current.id}
                  className="stage-media"
                  src={current.mediaUrl}
                  alt={current.alt ?? `Seña: ${current.expression}`}
                  width={280}
                  height={280}
                  onLoad={markLoaded}
                  onError={markFailed}
                />
              ) : (
                <video
                  key={current.id}
                  ref={videoRef}
                  className="stage-media"
                  src={current.mediaUrl}
                  preload="auto"
                  playsInline
                  muted
                  onLoadedData={markLoaded}
                  onError={markFailed}
                  onEnded={handleVideoEnded}
                  aria-label={`Seña: ${current.expression}`}
                />
              )}
            </figure>
            <div className="stage-glyph">
              <span
                key={current.id}
                className={`glyph${isLetter ? "" : " is-word"}`}
                aria-hidden="true"
              >
                {current.expression}
              </span>
              <p className="glyph-caption">
                {isLetter ? (
                  <>
                    Letra <strong>{current.expression}</strong>
                    {isAlphabet ? (
                      " del alfabeto manual"
                    ) : word && word.items.length > 1 ? (
                      <>
                        {" "}
                        de <strong>{current.word}</strong>
                      </>
                    ) : null}
                  </>
                ) : (
                  <>
                    Seña de <strong>{current.expression}</strong>
                  </>
                )}
              </p>
              {word && word.items.length > 1 && (
                <div className="word-strip" aria-hidden="true">
                  <span className="word-group">
                    {word.items.map((item, offset) => {
                      const position = word.start + offset;
                      const state =
                        position === index ? "is-current" : position < index ? "is-done" : "";
                      return (
                        <span key={item.id} className={`word-letter ${state}`.trim()}>
                          {item.expression}
                        </span>
                      );
                    })}
                  </span>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="stage-controls">
        <div className="progress">
          <div className="progress-track" aria-hidden="true">
            <div
              className="progress-fill"
              style={{
                transform: `scaleX(${hasSequence ? (index + (completed ? 1 : 0.5)) / total : 0})`,
              }}
            />
          </div>
          <span>{hasSequence ? `${index + 1} / ${total}` : "0 / 0"}</span>
        </div>
        <PlaybackControls
          canPlay={hasSequence}
          isPlaying={isPlaying}
          completed={completed}
          atStart={index === 0}
          atEnd={index + 1 >= total}
          speed={speed}
          onPlay={play}
          onPause={pause}
          onPrevious={previous}
          onNext={next}
          onRestart={restart}
          onSpeed={setSpeed}
        />
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {!presenting && <SequenceTimeline sequence={sequence} index={index} onSelect={selectIndex} />}

      {!presenting && (
        <div className="stage-foot">
          {result && (
            <p className="notice">
              {result.representation === "fingerspelling" || result.representation === "mixed"
                ? "Deletreo con el alfabeto manual: sirve para nombres y palabras sueltas, no es una traducción completa a LSP."
                : result.representation === "expression"
                  ? "Seña completa verificada para esta expresión."
                  : result.representation === "vocabulary"
                    ? "Secuencia de señas de vocabulario verificadas."
                    : ""}
              {result.unavailable.length > 0 &&
                result.sequence.length > 0 &&
                ` ${result.unavailable.join(", ")} ${result.unavailable.length === 1 ? "requiere" : "requieren"} movimiento y se omite${result.unavailable.length === 1 ? "" : "n"}.`}
            </p>
          )}
          <p>
            Imágenes:{" "}
            <a href={(current?.source ?? ALPHABET_SOURCE).url} target="_blank" rel="noreferrer">
              {!current || current.type === "letter"
                ? "Expo99, alfabeto estático LSP"
                : current.source.name}
            </a>
            , licencia {current?.license ?? ALPHABET_LICENSE}.
          </p>
          {error && (
            <p className="notice-error" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </section>
  );
});
