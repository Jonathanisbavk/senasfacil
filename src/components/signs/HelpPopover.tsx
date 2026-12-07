import { useEffect, useRef, useState } from "react";
import { LifeBuoy } from "lucide-react";

export function HelpPopover() {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={wrapper}>
      <button
        ref={trigger}
        type="button"
        className="nav-link"
        aria-expanded={open}
        aria-controls="help-panel"
        aria-label="Ayuda y atajos de teclado"
        onClick={() => setOpen((value) => !value)}
      >
        <LifeBuoy aria-hidden="true" />
        <span className="nav-text">Ayuda</span>
      </button>
      {open && (
        <div className="help-popover" id="help-panel" role="region" aria-label="Ayuda">
          <h2>Cómo usar SeñasFácil</h2>
          <ol>
            <li>Escribe o dicta tu mensaje en español.</li>
            <li>Pulsa «Mostrar en señas»: cada letra aparece con su seña.</li>
            <li>Pausa, retrocede o baja la velocidad cuando lo necesites.</li>
            <li>Usa la pantalla completa para enseñárselo a otra persona.</li>
          </ol>
          <h3>Atajos de teclado</h3>
          <dl className="shortcut-list">
            <dt>
              <kbd>Ctrl</kbd>
              <kbd>Enter</kbd>
            </dt>
            <dd>Mostrar en señas</dd>
            <dt>
              <kbd>Espacio</kbd>
            </dt>
            <dd>Reproducir o pausar</dd>
            <dt>
              <kbd>←</kbd>
              <kbd>→</kbd>
            </dt>
            <dd>Seña anterior o siguiente</dd>
            <dt>
              <kbd>Inicio</kbd>
            </dt>
            <dd>Volver a la primera seña</dd>
            <dt>
              <kbd>F</kbd>
            </dt>
            <dd>Pantalla completa</dd>
            <dt>
              <kbd>Esc</kbd>
            </dt>
            <dd>Salir de pantalla completa</dd>
          </dl>
        </div>
      )}
    </div>
  );
}
