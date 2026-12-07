interface Props { text: string; onChange: (text: string) => void; }
export function TextInput({ text, onChange }: Props) {
 return <div><label htmlFor="message" className="field-label">Tu mensaje</label><textarea id="message" className="text-area" placeholder="Escribe una palabra o una expresión…" value={text} onChange={e => onChange(e.target.value)} maxLength={500} /><div className="field-footer"><span>Español</span><span>{text.length} / 500</span></div></div>;
}
