import { expect, test } from 'vitest';
import { provaArgomento } from '../controlloGeneratori';
import { creaEsercizio } from '../index';
import { verifica } from '../verifica';

for (const id of ['A01', 'A02', 'A03', 'A04', 'A06']) provaArgomento(id);

test('A02: l’espressione corrisponde al testo, riletto parola per parola', () => {
  for (let seme = 0; seme < 300; seme++) {
    for (const generatore of ['A02-frase', 'A02-contesto']) {
      const { testo, risposta } = creaEsercizio(generatore, seme);
      const [p, q] = [...testo.matchAll(/\$(\d+)\$/g)].map((trovato) => trovato[1]!) as [string, string];
      const attesa = /moltiplica \*\*tutto\*\*/.test(testo)
        ? `(n+${p})\\cdot${q}`
        : /dividilo/.test(testo)
          ? `n:${p}+${q}`
          : /poi aggiungi/.test(testo)
            ? `n\\cdot${p}+${q}`
            : /poi togli/.test(testo)
              ? `n\\cdot${p}-${q}`
              : /buono/.test(testo)
                ? `k\\cdot${p}-${q}`
                : `${p}+k\\cdot${q}`;
      expect([testo, verifica(risposta, attesa).esito]).toEqual([testo, 'corretta']);
    }
  }
});
