const MAX_LENGTH = 500;

interface Props {
  text: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
}

export function TextInput({ text, onChange, onSubmit }: Props) {
  const nearLimit = text.length > MAX_LENGTH - 50;
  return (
    <div className="field">
      <label htmlFor="message" className="field-label">
        Tu mensaje en español
      </label>
      <textarea
        id="message"
        className="text-area"
        placeholder="Por ejemplo: Hola, me llamo Ana"
        value={text}
        maxLength={MAX_LENGTH}
        autoComplete="off"
        spellCheck
        aria-describedby="message-meta"
        aria-keyshortcuts="Control+Enter"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            onSubmit();
          }
        }}
      />
      <div className="field-meta" id="message-meta">
        <span>Se deletrea con el alfabeto manual LSP.</span>
        <span className={nearLimit ? "is-near-limit" : undefined}>
          {text.length} / {MAX_LENGTH}
        </span>
      </div>
    </div>
  );
}
