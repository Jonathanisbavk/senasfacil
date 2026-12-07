import { alphabet } from "@/lib/signs/signDictionary";

/** Spanish alphabet order, including the three letters that need movement. */
const ORDER = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");

interface Props {
  onOpen: (letter: string) => void;
}

export function AlphabetGrid({ onOpen }: Props) {
  return (
    <section className="alphabet" id="alfabeto" aria-labelledby="alfabeto-title">
      <div className="section-head">
        <h2 id="alfabeto-title">El alfabeto manual peruano, a mano</h2>
        <p>
          Toca una letra para verla en grande y pasar de una a otra con los botones o las flechas
          del teclado. La J, la Ñ y la Z se hacen con movimiento, así que todavía no tienen imagen.
        </p>
      </div>
      <ul className="alphabet-grid">
        {ORDER.map((letter) => {
          const entry = alphabet[letter];
          return (
            <li key={letter}>
              {entry ? (
                <button
                  type="button"
                  className="letter-card"
                  aria-label={`Ver la letra ${letter} en grande`}
                  onClick={() => onOpen(letter)}
                >
                  <span className="letter-thumb">
                    <img src={entry.mediaUrl} alt="" loading="lazy" width={116} height={116} />
                  </span>
                  <span className="letter-name">
                    <b>{letter}</b>
                  </span>
                </button>
              ) : (
                <div className="letter-card is-motion">
                  <span className="letter-thumb">Se hace con movimiento</span>
                  <span className="letter-name">
                    <b>{letter}</b>
                    <span>Sin imagen</span>
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
