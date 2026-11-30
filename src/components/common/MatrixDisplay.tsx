// ============================================================
// Visualización de matrices y vectores con KaTeX
// ============================================================

import { BlockMath } from 'react-katex';
import { matrizALatex, vectorALatex, fmt } from '../../utils/format';
import type { Matrix, Vector } from '../../methods/types';

interface MatrixDisplayProps {
  matriz: Matrix;
  etiqueta?: string;
  decimales?: number;
}

export function MatrixDisplay({ matriz, etiqueta, decimales = 6 }: MatrixDisplayProps) {
  const latex = etiqueta
    ? `${etiqueta} = ${matrizALatex(matriz, decimales)}`
    : matrizALatex(matriz, decimales);
  return (
    <div className="overflow-x-auto">
      <BlockMath math={latex} />
    </div>
  );
}

interface VectorDisplayProps {
  vector: Vector;
  etiqueta?: string;
  decimales?: number;
  horizontal?: boolean;
}

export function VectorDisplay({
  vector,
  etiqueta,
  decimales = 6,
  horizontal = false,
}: VectorDisplayProps) {
  let latex: string;
  if (horizontal) {
    // Vector fila
    const contenido = vector.map(v => fmt(v, decimales)).join(' & ');
    const vec = `\\begin{pmatrix}${contenido}\\end{pmatrix}^T`;
    latex = etiqueta ? `${etiqueta} = ${vec}` : vec;
  } else {
    latex = etiqueta
      ? `${etiqueta} = ${vectorALatex(vector, decimales)}`
      : vectorALatex(vector, decimales);
  }
  return (
    <div className="overflow-x-auto">
      <BlockMath math={latex} />
    </div>
  );
}
