import { Film, Video } from 'lucide-react';
import type { SignEntry } from '@/lib/signs/signDictionary';

interface Props {
  sequence: SignEntry[];
  index: number;
  onSelect: (index: number) => void;
}

export function SequenceTimeline({ sequence, index, onSelect }: Props) {
  if (!sequence.length) return null;
  return (
    <section className="panel timeline-panel" aria-label="Secuencia de señas">
      <div className="panel-head timeline-head">
        <h2 className="section-heading"><Film /> Secuencia de señas</h2>
        <span className="small-badge">{sequence.length} {sequence.length === 1 ? 'recurso' : 'recursos'}</span>
      </div>
      <div className="timeline">
        {sequence.map((entry, position) => (
          <button
            key={entry.id}
            type="button"
            className={`timeline-item ${position === index ? 'is-current' : position < index ? 'is-done' : ''}`.trim()}
            aria-current={position === index ? 'true' : undefined}
            onClick={() => onSelect(position)}
          >
            <span className="timeline-thumb">
              {(entry.kind ?? 'image') === 'image'
                ? <img src={entry.mediaUrl} alt="" loading="lazy" />
                : <span className="timeline-video"><Video size={18} aria-hidden="true" /></span>}
            </span>
            <span className="timeline-label">{entry.expression}</span>
            <span className="timeline-position" aria-hidden="true">{position + 1}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
