import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import {
  ArrowRight, Eraser, Hand, Heart, Info, Keyboard, LifeBuoy, Mic, ShieldCheck, Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TextInput } from '@/components/signs/TextInput';
import { VoiceInput } from '@/components/signs/VoiceInput';
import { SignSequencePlayer } from '@/components/signs/SignSequencePlayer';
import { SequenceTimeline } from '@/components/signs/SequenceTimeline';
import { useSignPlayback } from '@/hooks/useSignPlayback';
import { suggestedExpressions, type SignEntry } from '@/lib/signs/signDictionary';
import { textToSignSequence, type TranslationResult } from '@/lib/signs/translationService';

const EMPTY_SEQUENCE: SignEntry[] = [];

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'SeñasFácil · Comunica sin barreras' },
    { name: 'description', content: 'Escribe o habla en español y visualiza tus mensajes con recursos de Lengua de Señas Peruana. Deletreo automático con el alfabeto manual LSP.' },
    { property: 'og:title', content: 'SeñasFácil · Comunica sin barreras' },
    { property: 'og:description', content: 'Transforma texto y voz en una experiencia visual de señas en Lengua de Señas Peruana.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});

function Index() {
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const [text, setText] = useState('');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const playback = useSignPlayback(result?.sequence ?? EMPTY_SEQUENCE, autoPlay);

  function translate(value: string, play = true) {
    if (!value.trim()) return;
    setAutoPlay(play);
    setResult(textToSignSequence(value));
  }
  function clear() {
    setText('');
    setResult(null);
    setAutoPlay(false);
  }
  return (
    <>
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-mark"><Hand size={22} strokeWidth={1.8} aria-hidden="true" /></div>
            <span>Señas<span>Fácil</span></span>
          </div>
          <div className="header-actions">
            <div className="language-badge">
              <span className="status-dot" aria-hidden="true" />
              <span className="long-name">Lengua de Señas Peruana</span>
              <span>LSP · Perú</span>
            </div>
            <Button variant="outline" size="sm" aria-expanded={helpOpen} aria-controls="help-panel" onClick={() => setHelpOpen(open => !open)}>
              <LifeBuoy /> Ayuda
            </Button>
          </div>
          {helpOpen && (
            <div className="help-panel" id="help-panel" role="dialog" aria-label="Ayuda de SeñasFácil">
              <h3>Cómo usar SeñasFácil</h3>
              <ul>
                <li>Escribe o dicta tu mensaje y pulsa «Convertir a señas».</li>
                <li>El reproductor muestra los recursos disponibles uno por uno; puedes pausar, avanzar, reiniciar o cambiar la velocidad.</li>
                <li>Si no hay una seña verificada para una palabra, se deletrea con el alfabeto manual LSP.</li>
                <li>No almacenamos audio; el reconocimiento de voz usa tu navegador.</li>
              </ul>
            </div>
          )}
        </div>
      </header>

      <main className="app-main">
        <div className="introduction">
          <span className="eyebrow"><Sparkles size={12} aria-hidden="true" /> PALABRAS QUE CONECTAN</span>
          <h1>Comunica sin barreras</h1>
          <p>Escribe o habla y visualiza tus mensajes mediante recursos de lengua de señas.</p>
        </div>

        <div className="workspace">
          <section className="panel input-panel" aria-label="Tu mensaje">
            <div className="panel-head">
              <h2 className="section-heading"><Hand /> Tu mensaje</h2>
            </div>
            <p className="section-description">Cada mensaje es una oportunidad para conectar.</p>
            <div className="mode-tabs" role="group" aria-label="Modo de entrada">
              <Button variant={mode === 'text' ? 'selectedMode' : 'mode'} aria-pressed={mode === 'text'} onClick={() => setMode('text')}><Keyboard />Escribir</Button>
              <Button variant={mode === 'voice' ? 'selectedMode' : 'mode'} aria-pressed={mode === 'voice'} onClick={() => setMode('voice')}><Mic />Hablar</Button>
            </div>
            {mode === 'voice' && <VoiceInput onText={setText} onComplete={value => { setText(value); translate(value); }} />}
            <TextInput text={text} onChange={setText} />
            <div className="action-row">
              <Button size="lg" disabled={!text.trim()} onClick={() => translate(text)}>
                <span>Convertir a señas</span><ArrowRight />
              </Button>
              <Button variant="outline" size="lg" className="outline-clean" disabled={!text.trim() && !result} onClick={clear}>
                <Eraser />Limpiar
              </Button>
            </div>
            <div className="examples">
              <p className="examples-label">Prueba con</p>
              <div className="example-list">
                {suggestedExpressions.map(expression => (
                  <Button key={expression} variant="example" size="sm" onClick={() => { setText(expression); translate(expression); }}>{expression}</Button>
                ))}
              </div>
            </div>
            <div className="catalog-notice">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Incluye las 24 letras estáticas del alfabeto manual LSP (sin J, Ñ ni Z, que requieren movimiento).<br />Las palabras sin seña verificada se deletrean.</span>
            </div>
          </section>

          <SignSequencePlayer
            playback={playback}
            result={result}
            onClear={clear}
            canClear={Boolean(text || result)}
          />
        </div>

        {playback.total > 0 && (
          <div className="timeline-section">
            <SequenceTimeline sequence={playback.sequence} index={playback.index} onSelect={playback.selectIndex} />
          </div>
        )}

        <aside className="page-note">
          <Info size={17} aria-hidden="true" />
          <div>
            <strong>Una lengua propia, no una traducción palabra por palabra.</strong><br />
            La LSP tiene gramática propia. Esta versión usa deletreo manual LSP cuando no hay seña verificada;
            el deletreo no sustituye una traducción lingüística completa a LSP.
          </div>
        </aside>

        <footer className="app-footer">
          <div className="footer-left"><Heart size={13} aria-hidden="true" /><span>Menos barreras. Más conexión.</span></div>
          <span>Alfabeto LSP: <a className="underline" href="https://github.com/Expo99/Static-Hand-Gestures-of-the-Peruvian-Sign-Language-Alphabet" target="_blank" rel="noreferrer">Expo99</a> · CC BY-SA 4.0 · Sin guardar audio</span>
        </footer>
      </main>
    </>
  );
}
