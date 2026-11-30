// ============================================================
// Botones de exportación (PDF y portapapeles)
// ============================================================

import { useState } from 'react';
import { exportarPDF, copiarAlPortapapeles } from '../../utils/export';

interface ExportButtonProps {
  elementoId: string;
  nombreArchivo?: string;
}

export default function ExportButton({ elementoId, nombreArchivo }: ExportButtonProps) {
  const [copiado, setCopiado] = useState(false);
  const [exportando, setExportando] = useState(false);

  async function manejarPDF() {
    setExportando(true);
    try {
      await exportarPDF(elementoId, nombreArchivo ?? 'resultado.pdf');
    } catch (e) {
      alert(`Error al exportar PDF: ${(e as Error).message}`);
    } finally {
      setExportando(false);
    }
  }

  async function manejarCopiar() {
    try {
      await copiarAlPortapapeles(elementoId);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      alert('No se pudo copiar al portapapeles.');
    }
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={manejarPDF}
        disabled={exportando}
        className="btn-secondary text-xs"
      >
        {exportando ? 'Generando PDF...' : '⬇ Exportar PDF'}
      </button>
      <button onClick={manejarCopiar} className="btn-secondary text-xs">
        {copiado ? '✓ Copiado' : '📋 Copiar texto'}
      </button>
    </div>
  );
}
