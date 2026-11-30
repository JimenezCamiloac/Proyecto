// ============================================================
// Exportación de resultados: PDF y portapapeles
// ============================================================

/**
 * Captura el elemento con el id dado y lo exporta como PDF usando jsPDF + html2canvas.
 * Se importa dinámicamente para no bloquear el bundle inicial.
 */
export async function exportarPDF(elementoId: string, nombreArchivo = 'resultado.pdf'): Promise<void> {
  const elemento = document.getElementById(elementoId);
  if (!elemento) {
    throw new Error(`No se encontró el elemento con id "${elementoId}"`);
  }

  // Importación dinámica para no cargar jspdf/html2canvas en el bundle inicial
  const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);

  const canvas = await html2canvas(elemento, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const paginaAncho = pdf.internal.pageSize.getWidth();
  const paginaAlto = pdf.internal.pageSize.getHeight();
  const margen = 10;
  const anchoImg = paginaAncho - 2 * margen;
  const altoImg = (canvas.height * anchoImg) / canvas.width;

  let posY = margen;
  let altoPendiente = altoImg;

  // Paginar si el contenido excede una página
  while (altoPendiente > 0) {
    const altoEnPagina = Math.min(altoPendiente, paginaAlto - 2 * margen);
    pdf.addImage(imgData, 'PNG', margen, posY, anchoImg, altoEnPagina);
    altoPendiente -= altoEnPagina;
    if (altoPendiente > 0) {
      pdf.addPage();
      posY = margen;
    }
  }

  pdf.save(nombreArchivo);
}

/**
 * Copia el texto visible del elemento con el id dado al portapapeles.
 */
export async function copiarAlPortapapeles(elementoId: string): Promise<void> {
  const elemento = document.getElementById(elementoId);
  if (!elemento) throw new Error(`Elemento "${elementoId}" no encontrado`);
  const texto = elemento.innerText ?? elemento.textContent ?? '';
  await navigator.clipboard.writeText(texto);
}
