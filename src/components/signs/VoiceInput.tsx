import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SpeechResult { isFinal: boolean; 0: { transcript: string }; }
interface SpeechEvent { resultIndex: number; results: { length: number; [index: number]: SpeechResult }; }
interface Recognition {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
}
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

interface Props { onText: (text: string) => void; onComplete: (text: string) => void; }

export function VoiceInput({ onText, onComplete }: Props) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recognition = useRef<Recognition | null>(null);
  const finalText = useRef('');
  const latestText = useRef('');
  const finalizedUpTo = useRef(0);
  const callbacks = useRef({ onText, onComplete });
  useEffect(() => { callbacks.current = { onText, onComplete }; }, [onText, onComplete]);
  useEffect(() => {
    const w = window as SpeechWindow;
    setSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      const r = recognition.current;
      if (r) { r.onend = null; r.onresult = null; r.onerror = null; r.abort(); }
    };
  }, []);

  function start() {
    if (recognition.current) return;
    const w = window as SpeechWindow;
    const Constructor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Constructor) return;
    const r = new Constructor();
    recognition.current = r;
    finalText.current = '';
    latestText.current = '';
    finalizedUpTo.current = 0;
    setError('');
    r.lang = 'es-PE';
    r.continuous = false;
    r.interimResults = true;
    r.onresult = e => {
      let interim = '';
      for (let i = 0; i < e.results.length; i++) {
        const item = e.results[i];
        if (!item) continue;
        const value = item[0]?.transcript ?? '';
        if (!value) continue;
        if (item.isFinal) {
          // Finalize each result only once so interim and final passes never duplicate words.
          if (i >= finalizedUpTo.current) {
            finalText.current = `${finalText.current} ${value}`.trim().slice(0, 500);
            finalizedUpTo.current = i + 1;
          }
        } else {
          interim += `${value} `;
        }
      }
      latestText.current = `${finalText.current} ${interim}`.trim().slice(0, 500);
      callbacks.current.onText(latestText.current);
    };
    r.onerror = e => {
      setError(
        e.error === 'not-allowed' || e.error === 'service-not-allowed'
          ? 'No se permitió el micrófono. Revisa los permisos del navegador o escribe tu mensaje.'
          : e.error === 'no-speech'
            ? 'No se detectó voz. Inténtalo de nuevo o escribe tu mensaje.'
            : e.error === 'audio-capture'
              ? 'No se encontró un micrófono disponible.'
              : 'No se pudo transcribir la voz. Revisa tu conexión o escribe tu mensaje.',
      );
      setListening(false);
    };
    r.onend = () => {
      setListening(false);
      recognition.current = null;
      if (latestText.current) callbacks.current.onComplete(latestText.current);
    };
    try {
      r.start();
      setListening(true);
    } catch {
      recognition.current = null;
      setError('No se pudo iniciar el micrófono. Inténtalo de nuevo.');
      setListening(false);
    }
  }

  return (
    <div className="voice-box">
      <div className={`mic-indicator ${listening ? 'listening' : ''}`.trim()} aria-hidden="true"><Mic /></div>
      <Button variant={listening ? 'secondary' : 'outline'} size="lg" onClick={() => (listening ? recognition.current?.stop() : start())} disabled={supported !== true}>
        {listening ? <Square /> : <Mic />}{listening ? 'Detener' : 'Iniciar micrófono'}
      </Button>
      <p className={`voice-status ${error ? 'voice-error' : ''}`.trim()} role="status">
        {error
          || (supported === false
            ? 'Tu navegador no admite reconocimiento de voz. Puedes escribir tu mensaje abajo.'
            : listening
              ? 'Escuchando… habla en español.'
              : 'La transcripción aparecerá en el campo de texto y podrás corregirla antes de convertir.')}
      </p>
      <p className="voice-status">No guardamos audio. El navegador puede usar su servicio de voz y requerir conexión.</p>
    </div>
  );
}
