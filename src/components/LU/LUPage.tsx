// ============================================================
// Página completa de Factorización LU
// ============================================================

import { useState } from 'react';
import { BlockMath, InlineMath } from 'react-katex';
import MatrixInput from '../common/MatrixInput';
import VectorInput from '../common/VectorInput';
import { MatrixDisplay, VectorDisplay } from '../common/MatrixDisplay';
import AlertMessage from '../common/AlertMessage';
import ExportButton from '../common/ExportButton';
import { factorizarLU } from '../../methods/lu';
import type { LUResult } from '../../methods/types';
import { fmt } from '../../utils/format';

interface LUPageProps {
  decimales: number;
}

// ── Ejemplos precargados ──────────────────────────────────────
const EJEMPLOS = [
  {
    nombre: 'Ejemplo 1 (con solución)',
    n: 3,
    A: [
      [2, -3, 1],
      [-4, 9, 2],
      [6, -12, -2],
    ],
    b: [3, 4, -2],
  },
  {
    nombre: 'Ejemplo 2 (solo factorización)',
    n: 3,
    A: [
      [-2, 4, -1],
      [4, -5, 4],
      [-6, -3, -14],
    ],
    b: [0, 0, 0],
  },
  {
    nombre: 'Ejemplo con pivoteo (pivote cero)',
    n: 3,
    A: [
      [0, 2, 1],
      [2, 1, -1],
      [4, -3, 2],
    ],
    b: [5, 3, 1],
  },
];

function matrizAStrings(M: number[][]): string[][] {
  return M.map(fila => fila.map(v => String(v)));
}
function vectorAStrings(v: number[]): string[] {
  return v.map(String);
}

export default function LUPage({ decimales }: LUPageProps) {
  const [n, setN] = useState(3);
  const [valoresA, setValoresA] = useState<string[][]>(() => matrizAStrings(EJEMPLOS[0].A));
  const [valoresB, setValoresB] = useState<string[]>(() => vectorAStrings(EJEMPLOS[0].b));
  const [usarPivoteo, setUsarPivoteo] = useState(false);
  const [calcularInversa, setCalcularInversa] = useState(false);
  const [resultado, setResultado] = useState<LUResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Actualiza el tamaño de la cuadrícula
  function cambiarN(nuevoN: number) {
    setN(nuevoN);
    setValoresA(
      Array.from({ length: nuevoN }, (_, i) =>
        Array.from({ length: nuevoN }, (_, j) => valoresA[i]?.[j] ?? '0'),
      ),
    );
    setValoresB(Array.from({ length: nuevoN }, (_, i) => valoresB[i] ?? '0'));
    setResultado(null);
    setError(null);
  }

  function cargarEjemplo(idx: number) {
    const ej = EJEMPLOS[idx];
    setN(ej.n);
    setValoresA(matrizAStrings(ej.A));
    setValoresB(vectorAStrings(ej.b));
    setResultado(null);
    setError(null);
  }

  function limpiar() {
    setValoresA(Array.from({ length: n }, () => Array(n).fill('')));
    setValoresB(Array(n).fill(''));
    setResultado(null);
    setError(null);
  }

  function resolver() {
    setError(null);
    setResultado(null);

    // Parsear la matriz A
    const A = valoresA.map(fila => fila.map(v => parseFloat(v)));
    const b = valoresB.map(v => parseFloat(v));

    if (A.some(fila => fila.some(isNaN)) || b.some(isNaN)) {
      setError('Todos los campos deben ser números válidos.');
      return;
    }

    try {
      const res = factorizarLU({ A, b, usarPivoteo, calcularInversa });
      setResultado(res);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const puedeResolver = !valoresA.flat().some(v => v === '') && !valoresB.some(v => v === '');

  return (
    <div className="space-y-6">
      {/* ── Formulario ── */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-800 mb-1">Factorización LU</h2>
        <p className="text-sm text-gray-500 mb-4">
          Descompone <InlineMath math="A = L \cdot U" /> y resuelve{' '}
          <InlineMath math="Ax = b" /> en dos pasos de sustitución.
        </p>

        {/* Controles superiores */}
        <div className="flex flex-wrap gap-4 mb-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Tamaño n:</label>
            <select
              value={n}
              onChange={e => cambiarN(Number(e.target.value))}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            >
              {[2, 3, 4, 5, 6].map(v => (
                <option key={v} value={v}>
                  {v}×{v}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={usarPivoteo}
              onChange={e => setUsarPivoteo(e.target.checked)}
              className="rounded"
            />
            Pivoteo parcial (PA = LU)
          </label>

          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={calcularInversa}
              onChange={e => setCalcularInversa(e.target.checked)}
              className="rounded"
            />
            Calcular A⁻¹
          </label>
        </div>

        {/* Cuadrículas */}
        <div className="flex flex-wrap gap-6 mb-4">
          <MatrixInput
            n={n}
            valores={valoresA}
            onChange={(i, j, v) => {
              const nuevo = valoresA.map(f => [...f]);
              nuevo[i][j] = v;
              setValoresA(nuevo);
            }}
            etiqueta="Matriz A"
          />
          <VectorInput
            n={n}
            valores={valoresB}
            onChange={(i, v) => {
              const nuevo = [...valoresB];
              nuevo[i] = v;
              setValoresB(nuevo);
            }}
            etiqueta="Vector b"
            nombreVar="b"
          />
        </div>

        {/* Botones */}
        <div className="flex flex-wrap gap-2 mb-2">
          <button onClick={resolver} disabled={!puedeResolver} className="btn-primary">
            Resolver
          </button>
          {EJEMPLOS.map((ej, idx) => (
            <button key={idx} onClick={() => cargarEjemplo(idx)} className="btn-secondary">
              {ej.nombre}
            </button>
          ))}
          <button onClick={limpiar} className="btn-secondary">
            Limpiar
          </button>
        </div>

        {error && <AlertMessage tipo="error" mensaje={error} />}
      </div>

      {/* ── Resultados ── */}
      {resultado && (
        <div id="lu-resultado" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-lg font-bold text-gray-800">Procedimiento</h3>
            <ExportButton elementoId="lu-resultado" nombreArchivo="lu.pdf" />
          </div>

          {/* Pasos de eliminación */}
          <div className="card">
            <h4 className="font-semibold text-gray-700 mb-3">
              Pasos de eliminación gaussiana
            </h4>
            <ol className="space-y-2">
              {resultado.pasos.map((paso, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="bg-blue-100 text-blue-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <code className="font-mono text-gray-700">{paso.descripcion}</code>
                </li>
              ))}
            </ol>
          </div>

          {/* Matrices L y U */}
          <div className="card">
            <h4 className="font-semibold text-gray-700 mb-2">Factorización obtenida</h4>
            <div className="flex flex-wrap gap-6 items-start">
              <div>
                <p className="text-sm text-gray-500 mb-1">
                  L (triangular inferior, diagonal = 1)
                </p>
                <MatrixDisplay matriz={resultado.L} etiqueta="L" decimales={decimales} />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">U (triangular superior)</p>
                <MatrixDisplay matriz={resultado.U} etiqueta="U" decimales={decimales} />
              </div>
              {resultado.P && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">P (permutación)</p>
                  <MatrixDisplay matriz={resultado.P} etiqueta="P" decimales={0} />
                </div>
              )}
            </div>
          </div>

          {/* Sustitución hacia adelante */}
          <div className="card">
            <h4 className="font-semibold text-gray-700 mb-2">
              Paso 1: Sustitución hacia adelante (L·y = b)
            </h4>
            <VectorDisplay
              vector={resultado.y}
              etiqueta="y"
              decimales={decimales}
              horizontal
            />
          </div>

          {/* Sustitución hacia atrás */}
          <div className="card">
            <h4 className="font-semibold text-gray-700 mb-2">
              Paso 2: Sustitución hacia atrás (U·x = y)
            </h4>
            <VectorDisplay
              vector={resultado.x}
              etiqueta="x"
              decimales={decimales}
              horizontal
            />
          </div>

          {/* Verificación y determinante */}
          <div className="card">
            <h4 className="font-semibold text-gray-700 mb-3">Verificación y resultados</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 font-medium mb-1">
                  Solución <InlineMath math="x" />:
                </p>
                <div className="font-mono text-sm bg-gray-50 rounded p-2">
                  {resultado.x.map((v, i) => (
                    <div key={i}>
                      x<sub>{i + 1}</sub> = {fmt(v, decimales)}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium mb-1">
                  Residuo <InlineMath math="\|b - Ax\|_\infty" />:
                </p>
                <div className="font-mono text-sm bg-gray-50 rounded p-2">
                  {resultado.residuo.map((v, i) => (
                    <div key={i}>
                      r<sub>{i + 1}</sub> = {fmt(v, decimales)}
                    </div>
                  ))}
                </div>
                {Math.max(...resultado.residuo.map(Math.abs)) < 1e-8 ? (
                  <AlertMessage tipo="exito" mensaje="A·x ≈ b ✓" />
                ) : (
                  <AlertMessage
                    tipo="advertencia"
                    mensaje="Residuo no despreciable."
                    detalle="Puede indicar mal condicionamiento del sistema."
                  />
                )}
              </div>
            </div>

            <div className="mt-3">
              <BlockMath
                math={`\\det(A) = \\prod U_{ii} = ${fmt(resultado.det, decimales)}`}
              />
            </div>
          </div>

          {/* Inversa (opcional) */}
          {resultado.inversa && (
            <div className="card">
              <h4 className="font-semibold text-gray-700 mb-2">
                Matriz inversa <InlineMath math="A^{-1}" />
              </h4>
              <MatrixDisplay
                matriz={resultado.inversa}
                etiqueta="A^{-1}"
                decimales={decimales}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
