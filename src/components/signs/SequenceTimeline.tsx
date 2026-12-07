import { useEffect, useMemo, useRef } from "react";
import { Video } from "lucide-react";
import type { SignEntry } from "@/lib/signs/signDictionary";
import { groupWords } from "@/lib/signs/wordGroups";

interface Props {
  sequence: SignEntry[];
  index: number;
  onSelect: (index: number) => void;
}

export function SequenceTimeline({ sequence, index, onSelect }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const wordStarts = useMemo(
    () => new Set(groupWords(sequence).map((group) => group.start)),
    [sequence],
  );
  const words = wordStarts.size;

  // Keep the current sign in view inside the strip, without moving the page.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!list || !item) return;
    const target = item.offsetLeft - list.clientWidth / 2 + item.clientWidth / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [index, sequence]);

  if (!sequence.length) return null;
  return (
    <section className="sequence" aria-label="Secuencia completa">
      <div className="sequence-head">
        <h3 className="sequence-title">Secuencia completa</h3>
        <span className="sequence-count">
          {sequence.length} {sequence.length === 1 ? "seña" : "señas"}
          {words > 1 ? `, ${words} palabras` : ""}
        </span>
      </div>
      <div className="timeline" ref={listRef}>
        {sequence.map((entry, position) => {
          const state = position === index ? "is-current" : position < index ? "is-done" : "";
          const label = entry.type === "letter" ? `Letra ${entry.expression}` : entry.expression;
          return (
            <button
              key={entry.id}
              type="button"
              className={["timeline-item", state, wordStarts.has(position) ? "word-start" : ""]
                .filter(Boolean)
                .join(" ")}
              aria-current={position === index ? "step" : undefined}
              aria-label={`Ir a la seña ${position + 1}: ${label}${entry.word ? ` de ${entry.word}` : ""}`}
              onClick={() => onSelect(position)}
            >
              <span className="timeline-thumb">
                {(entry.kind ?? "image") === "image" ? (
                  <img src={entry.mediaUrl} alt="" loading="lazy" width={68} height={68} />
                ) : (
                  <Video size={18} aria-hidden="true" />
                )}
              </span>
              <span className="timeline-label">{entry.expression}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
