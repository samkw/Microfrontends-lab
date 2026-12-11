type Props = { label: string; language?: string; code: string };

export function CodePanel({ label, language = "tsx", code }: Props) {
  return (
    <section className="code-panel">
      <div className="code-panel-header">
        <span>{label}</span>
        <span className="code-language">{language}</span>
      </div>
      <pre><code>{code.trim()}</code></pre>
    </section>
  );
}
