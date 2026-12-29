import katex from 'katex';

/** Mostra un testo con formule: $...$ nella riga, $$...$$ su una riga propria, **grassetto**. */
export function TestoConFormule({ testo }: { testo: string }) {
  return testo.split('\n\n').map((paragrafo, i) => (
    <p key={i} className="my-2">
      {paragrafo.split(/(\$\$.+?\$\$|\$.+?\$|\*\*.+?\*\*)/).map((parte, j) => {
        if (parte.startsWith('$$')) return <Formula key={j} latex={parte.slice(2, -2)} grande />;
        if (parte.startsWith('$')) return <Formula key={j} latex={parte.slice(1, -1)} />;
        if (parte.startsWith('**')) return <strong key={j}>{parte.slice(2, -2)}</strong>;
        // Il carattere invisibile \u2060 impedisce che la punteggiatura dopo una formula vada a capo da sola.
        return parte.replace(/^(?=[.,:;])/, '\u2060');
      })}
    </p>
  ));
}

function Formula({ latex, grande = false }: { latex: string; grande?: boolean }) {
  // KaTeX genera anche MathML, che gli screen reader sanno leggere. Le formule vengono dal nostro codice.
  const html = katex.renderToString(latex, { displayMode: grande, throwOnError: false });
  return <span className={grande ? 'text-xl' : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}
