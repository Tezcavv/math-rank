/** Fa scaricare al browser un file creato sul momento, senza server. */
export function scaricaFile(nome: string, contenuto: string): void {
  const indirizzo = URL.createObjectURL(new Blob([contenuto], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = indirizzo;
  link.download = nome;
  link.click();
  // Il download parte subito dopo il clic: l'indirizzo si libera con calma.
  setTimeout(() => URL.revokeObjectURL(indirizzo), 10_000);
}
