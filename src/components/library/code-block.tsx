export function CodeBlock({ code, language = 'text' }: { code: string; language?: string }) {
  return (
    <pre className="overflow-auto rounded-xl border bg-slate-950 p-3 text-xs text-slate-100" aria-label={`${language} code`}>
      <code>{code}</code>
    </pre>
  );
}
