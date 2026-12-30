# math-rank

App web per imparare la matematica con un sistema di rank. Il nome è provvisorio.

## Comandi

Serve Node.js 24 o successivo. I comandi si lanciano nella cartella del progetto.

| Comando | Cosa fa | Equivalente .NET |
|---|---|---|
| `npm install` | Scarica le librerie elencate in `package.json` | `dotnet restore` |
| `npm run dev` | Avvia l'app su http://localhost:5173/math-rank/ e la aggiorna a ogni modifica | `dotnet watch` |
| `npm test` | Esegue i test delle regole (Vitest) | `dotnet test` |
| `npm run controlla` | Controlla i tipi TypeScript | errori di compilazione |
| `npm run lint` | Cerca errori comuni nel codice | analyzer |
| `npm run build` | Crea il sito in `dist` | `dotnet publish` |
| `npm run test:e2e` | Prova l'app compilata nel Firefox installato (Playwright). Prima serve il build | |

I tipi TypeScript spariscono durante il build: Vite **non** li controlla, quindi prima di una pull request lancia anche `npm run controlla`.

## Strumenti per i contenuti

Servono a chi scrive argomenti ed esercizi. L'app non li usa.

| Comando | Cosa fa |
|---|---|
| `node strumenti/indice.ts` | Riscrive l'elenco dei generatori, dopo aver aggiunto un file in `src/exercises/generatori` |
| `node strumenti/campioni.ts B21` | Stampa un esercizio per ogni tipo, da rileggere. Con un numero in fondo cambia variante; con la sola lettera (`B`) li mostra tutti |
| `node strumenti/simula.ts numeri bronze` | Mostra quali argomenti escono in ogni divisione e la probabilità di rispondere bene |
| `node strumenti/disegni.ts G27 disegni.html` | Crea una pagina con i disegni degli esercizi, da aprire nel browser |

## Uso senza rete

Dopo la prima visita l'app funziona anche offline e si può installare. Se ne occupa un *service worker*, creato durante il build da [offline.ts](offline.ts): si prova con `npm run build` e `npm run preview`, non con `npm run dev`. Quando pubblichi una versione nuova, chi ha già l'app la riceve dopo aver chiuso tutte le sue schede.

## Pubblicazione

Su GitHub, in Settings > Pages, scegli **GitHub Actions** come origine. Da quel momento ogni modifica su `main` viene pubblicata, solo se i test passano.
