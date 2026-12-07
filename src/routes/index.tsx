import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Eraser, Hand, Info, Keyboard, Mic } from "lucide-react";
import { TextInput } from "@/components/signs/TextInput";
import { VoiceInput } from "@/components/signs/VoiceInput";
import { SignSequencePlayer } from "@/components/signs/SignSequencePlayer";
import { AlphabetGrid } from "@/components/signs/AlphabetGrid";
import { HelpPopover } from "@/components/signs/HelpPopover";
import { useSignPlayback } from "@/hooks/useSignPlayback";
import { ALPHABET_LETTERS, ALPHABET_TITLE, type SignEntry } from "@/lib/signs/signDictionary";
import { textToSignSequence, type TranslationResult } from "@/lib/signs/translationService";

const EMPTY_SEQUENCE: SignEntry[] = [];
const EXAMPLES = ["Hola", "Gracias", "Me llamo Ana", "Perú"];
const TITLE = "SeñasFácil: tu mensaje en Lengua de Señas Peruana";
const DESCRIPTION =
  "Escribe o dicta en español y míralo deletreado, letra por letra, con el alfabeto manual de la Lengua de Señas Peruana (LSP).";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_PE" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

interface Request {
  result: TranslationResult;
  autoPlay: boolean;
  startIndex: number;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Index() {
  const [mode, setMode] = useState<"text" | "voice">("text");
  const [text, setText] = useState("");
  const [request, setRequest] = useState<Request | null>(null);
  const [presenting, setPresenting] = useState(false);
  const outputRef = useRef<HTMLElement>(null);
  const result = request?.result ?? null;
  const playback = useSignPlayback(
    result?.sequence ?? EMPTY_SEQUENCE,
    request?.autoPlay ?? false,
    request?.startIndex ?? 0,
  );

  const revealOutput = useCallback(() => {
    // On one-column layouts the player sits below the form: bring it into view.
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    requestAnimationFrame(() =>
      outputRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      }),
    );
  }, []);

  function translate(value: string) {
    if (!value.trim()) return;
    setRequest({ result: textToSignSequence(value), autoPlay: true, startIndex: 0 });
    revealOutput();
  }

  function openLetter(letter: string) {
    const all = textToSignSequence(ALPHABET_LETTERS.join(""));
    setRequest({
      result: { ...all, original: ALPHABET_TITLE },
      autoPlay: false,
      startIndex: Math.max(0, ALPHABET_LETTERS.indexOf(letter)),
    });
    setPresenting(true);
  }

  function clear() {
    setText("");
    setRequest(null);
    setPresenting(false);
    document.getElementById("message")?.focus();
  }

  // Presentation mode: lock page scroll while the stage covers the screen.
  useEffect(() => {
    if (!presenting) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [presenting]);

  // Player shortcuts, ignored while typing in a field.
  const { total, isPlaying, play, pause, next, previous, restart } = playback;
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('textarea, input, select, [contenteditable="true"]')) return;
      if (event.key === "Escape" && presenting) {
        setPresenting(false);
        return;
      }
      if (!total) return;
      switch (event.key) {
        case " ":
          if (target?.closest("button, a")) return;
          event.preventDefault();
          if (isPlaying) pause();
          else play();
          break;
        case "ArrowRight":
          event.preventDefault();
          next();
          break;
        case "ArrowLeft":
          event.preventDefault();
          previous();
          break;
        case "Home":
          event.preventDefault();
          restart();
          break;
        case "f":
        case "F":
          setPresenting((value) => !value);
          break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total, isPlaying, play, pause, next, previous, restart, presenting]);

  return (
    <>
      <a className="skip-link" href="#message">
        Ir al traductor
      </a>
      <header className="site-header">
        <div className="shell header-row">
          <a className="brand" href="/" aria-label="SeñasFácil, inicio">
            <span className="brand-mark">
              <Hand size={20} strokeWidth={2} aria-hidden="true" />
            </span>
            SeñasFácil
          </a>
          <nav className="header-nav" aria-label="Principal">
            <a className="nav-link" href="#alfabeto" aria-label="Alfabeto LSP">
              <BookOpen aria-hidden="true" />
              <span className="nav-text">Alfabeto</span>
            </a>
            <HelpPopover />
          </nav>
        </div>
      </header>

      <main className="shell">
        <section className="hero" aria-labelledby="hero-title">
          <h1 id="hero-title">Tu mensaje, letra por letra, en Lengua de Señas Peruana.</h1>
          <p className="lede">
            Escribe o dicta en español y SeñasFácil lo muestra con el{" "}
            <strong>alfabeto manual LSP</strong>. Úsalo para deletrear un nombre, practicar el
            alfabeto o apoyarte al conversar con una persona sorda.
          </p>
        </section>

        <div className="translator" id="traductor">
          <section className="pane pane-input" aria-labelledby="input-title">
            <div className="pane-head">
              <h2 className="pane-title" id="input-title">
                Español
              </h2>
              <div
                className="mode-switch"
                role="group"
                aria-label="Cómo quieres ingresar el mensaje"
              >
                <button
                  type="button"
                  className="mode-option"
                  aria-pressed={mode === "text"}
                  onClick={() => setMode("text")}
                >
                  <Keyboard aria-hidden="true" />
                  Escribir
                </button>
                <button
                  type="button"
                  className="mode-option"
                  aria-pressed={mode === "voice"}
                  onClick={() => setMode("voice")}
                >
                  <Mic aria-hidden="true" />
                  Dictar
                </button>
              </div>
            </div>

            {mode === "voice" && (
              <VoiceInput
                onText={setText}
                onComplete={(value) => {
                  setText(value);
                  translate(value);
                }}
              />
            )}
            <TextInput text={text} onChange={setText} onSubmit={() => translate(text)} />

            <div className="actions">
              <button
                type="button"
                className="btn-primary"
                disabled={!text.trim()}
                onClick={() => translate(text)}
              >
                <Hand aria-hidden="true" />
                Mostrar en señas<kbd aria-hidden="true">Ctrl Enter</kbd>
              </button>
              <button
                type="button"
                className="btn-quiet"
                disabled={!text && !result}
                onClick={clear}
              >
                <Eraser aria-hidden="true" />
                Borrar
              </button>
            </div>

            <div className="examples">
              <p className="examples-label" id="examples-label">
                Prueba con
              </p>
              <div className="example-list" role="group" aria-labelledby="examples-label">
                {EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    className="chip"
                    onClick={() => {
                      setText(example);
                      translate(example);
                    }}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>

            <p className="input-note">
              <Info aria-hidden="true" />
              <span>
                Hay imagen para 24 letras. La J, la Ñ y la Z se hacen con movimiento: por ahora se
                indican, pero no se muestran.
              </span>
            </p>
          </section>

          <SignSequencePlayer
            ref={outputRef}
            playback={playback}
            result={result}
            presenting={presenting}
            onTogglePresenting={() => setPresenting((value) => !value)}
          />
        </div>

        <AlphabetGrid onOpen={openLetter} />

        <section className="about" aria-labelledby="about-title">
          <h2 id="about-title">La LSP es una lengua propia, no español con las manos.</h2>
          <div>
            <p>
              La Lengua de Señas Peruana tiene su propia gramática y su propio vocabulario. El
              deletreo manual se usa sobre todo para nombres, lugares y palabras sin seña:{" "}
              <strong>no reemplaza a una persona intérprete</strong>.
            </p>
            <p>
              SeñasFácil solo muestra señas verificadas y con licencia abierta. Cuando no existe una
              seña verificada para una palabra, la deletrea.
            </p>
          </div>
        </section>

        <footer className="site-footer">
          <span>SeñasFácil funciona en tu navegador: no guarda tus mensajes ni tu voz.</span>
          <span>
            Alfabeto LSP de{" "}
            <a
              href="https://github.com/Expo99/Static-Hand-Gestures-of-the-Peruvian-Sign-Language-Alphabet"
              target="_blank"
              rel="noreferrer"
            >
              Expo99
            </a>
            , licencia CC BY-SA 4.0.
          </span>
        </footer>
      </main>
    </>
  );
}
