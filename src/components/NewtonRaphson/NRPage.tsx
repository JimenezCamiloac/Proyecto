// ============================================================
// Página de Newton-Raphson para sistemas no lineales 2×2
// ============================================================

import { useState } from 'react';
import { BlockMath, InlineMath } from 'react-katex';
import AlertMessage from '../common/AlertMessage';
import ExportButton from '../common/ExportButton';
import { newtonRaphson } from '../../methods/newtonRaphson';
import type { ResultadoNR, FilaNR } from '../../methods/types';
import { fmt, matrizALatex, vectorALatex } from '../../utils/format';
import type { UnidadAngular } from '../../methods/newtonRaphson';

interface NRPageProps {
  decimales: number;
}

const EJEMPLOS = [
  {
    nombre: 'x²+xy−10=0 y y+3xy²−57=0',
    f1: 'x^2 + x*y - 10',
    f2: 'y + 3*x*y^2 - 57',
    x0: '1.5', y0: '3.5',
    solucion: '(2, 3)',
  },
  {
    nombre: 'x²+y³−5=0 y x·sin(x)−y·cos(x)−1=0',
    f1: 'x^2 + y^3 - 5',
    f2: 'x*sin(x) - y*cos(x) - 1',
    x0: '1', y0: '1',
    solucion: 'aprox.',
  },
  {
    nombre: 'x²+y²−4=0 y e^x−y−1=0',
    f1: 'x^2 + y^2 - 4',
    f2: 'exp(x) - y - 1',
    x0: '1', y0: '1',
    solucion: 'aprox.',
  },
  {
    nombre: 'Ángulos: 2cos(θ₁)−√2·cos(θ₂)−1=0',
    f1: '2*cos(x) - sqrt(2)*cos(y) - 1',
    f2: '2*sin(x) - sqrt(2)*sin(y) + 1',
    x0: String((Math.PI / 9).toFixed(6)),
    y0: String((Math.PI / 6).toFixed(6)),
    solucion: 'aprox.',
  },
];

export default function NRPage({ decimales }: NRPageProps) {
  const [f1, setF1] = useState(EJEMPLOS[0].f1);
  const [f2, setF2] = useState(EJEMPLOS[0].f2);
  const [x0, setX0] = useState(EJEMPLOS[0].x0);
  const [y0, setY0] = useState(EJEMPLOS[0].y0);
  const [tolerancia, setTolerancia] = useState('0.000001');
  const [maxIter, setMaxIter] = useState('30');
  const [unidad, setUnidad] = useState<UnidadAngular>('rad');
  const [resultado, setResultado] = useState<ResultadoNR | null>(null);
  const [error, setError] = useState<string | null>(null);

  function cargarEjemplo(idx: number) {
    const ej = EJEMPLOS[idx];
    setF1(ej.f1); setF2(ej.f2);
    setX0(ej.x0); setY0(ej.y0);
    setResultado(null); setError(null);
  }

  function limpiar() {
    setF1(''); setF2('');
    setX0('0'); setY0('0');
    setResultado(null); setError(null);
  }

  function resolver() {
    setError(null); setResultado(null);
    const x0n = parseFloat(x0);
    const y0n = parseFloat(y0);
    const tol = parseFloat(tolerancia);
    const mi = parseInt(maxIter);
    if (!f1.trim() || !f2.trim()) { setError('Escribe ambas funciones f₁ y f₂.'); return; }
    if (isNaN(x0n) || isNaN(y0n)) { setError('x₀ e y₀ deben ser números.'); return; }
    if (isNaN(tol) || tol <= 0) { setError('La tolerancia debe ser un número positivo.'); return; }
    try {
      setResultado(newtonRaphson({ expr1:f1, expr2:f2, x0:x0n, y0:y0n, tolerancia:tol, maxIter:mi, unidadAngular:unidad }));
    } catch(e) { setError((e as Error).message); }
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-bold text-gray-800 mb-1">Newton-Raphson — Sistema 2×2</h2>
        <p className="text-sm text-gray-500 mb-1">
          Resuelve <InlineMath math="f_1(x,y)=0" /> y <InlineMath math="f_2(x,y)=0" /> usando:
        </p>
        <div className="text-xs text-gray-500 mb-3 overflow-x-auto">
          <BlockMath math="\mathbf{x}^{(k+1)} = \mathbf{x}^{(k)} - J(\mathbf{x}^{(k)})^{-1} \cdot F(\mathbf{x}^{(k)})" />
        </div>
        <AlertMessage
          tipo="info"
          mensaje="Escribe cada función igualada a cero, pasando todo al lado derecho."
          detalle='Ejemplo: "x^2 + x*y - 10" representa x² + xy − 10 = 0. Usa * para multiplicar, ^ para potencias, sin, cos, exp, sqrt, ln.'
        />

        <div className="mt-4 space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">
              f₁(x, y) = 0
            </label>
            <input
              type="text"
              value={f1}
              onChange={e => setF1(e.target.value)}
              placeholder="x^2 + x*y - 10"
              className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">
              f₂(x, y) = 0
            </label>
            <input
              type="text"
              value={f2}
              onChange={e => setF2(e.target.value)}
              placeholder="y + 3*x*y^2 - 57"
              className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mt-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">x₀:</label>
            <input type="text" value={x0} onChange={e=>setX0(e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-sm w-24" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">y₀:</label>
            <input type="text" value={y0} onChange={e=>setY0(e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-sm w-24" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Tolerancia:</label>
            <input type="text" value={tolerancia} onChange={e=>setTolerancia(e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-sm w-28" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Máx. iter.:</label>
            <input type="number" value={maxIter} onChange={e=>setMaxIter(e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-sm w-20" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Ángulos:</label>
            <select value={unidad} onChange={e=>setUnidad(e.target.value as UnidadAngular)} className="border border-gray-300 rounded px-2 py-1 text-sm">
              <option value="rad">Radianes</option>
              <option value="deg">Grados</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4 mb-2">
          <button onClick={resolver} className="btn-primary">Resolver</button>
          {EJEMPLOS.map((ej, idx) => (
            <button key={idx} onClick={() => cargarEjemplo(idx)} className="btn-secondary text-xs">
              {ej.nombre.length > 30 ? ej.nombre.slice(0, 28) + '…' : ej.nombre}
            </button>
          ))}
          <button onClick={limpiar} className="btn-secondary">Limpiar</button>
        </div>
        {error && <AlertMessage tipo="error" mensaje={error} />}
      </div>

      {resultado && (
        <div id="nr-resultado" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-lg font-bold text-gray-800">Procedimiento</h3>
            <ExportButton elementoId="nr-resultado" nombreArchivo="newton-raphson.pdf" />
          </div>

          {resultado.derivadasNumericas && (
            <AlertMessage
              tipo="advertencia"
              mensaje="Se usaron derivadas numéricas (diferencias centradas)."
              detalle="El cálculo simbólico del Jacobiano falló. Los resultados siguen siendo válidos pero con menor precisión analítica."
            />
          )}

          {/* Jacobiano simbólico */}
          <div className="card">
            <h4 className="font-semibold text-gray-700 mb-2">Jacobiano simbólico</h4>
            <div className="overflow-x-auto">
              <BlockMath math={resultado.jacobianoLatex} />
            </div>
          </div>

          {/* Tabla detallada por iteración */}
          <div className="card overflow-x-auto">
            <h4 className="font-semibold text-gray-700 mb-3">Iteraciones</h4>
            <NRTable filas={resultado.filas} decimales={decimales} />
          </div>

          <div className="card">
            {resultado.convergido ? (
              <AlertMessage
                tipo="exito"
                mensaje={`Convergencia en ${resultado.filas.length} iteraciones.`}
              />
            ) : (
              <AlertMessage
                tipo="advertencia"
                mensaje={`No convergió en ${resultado.filas.length} iteraciones.`}
                detalle="Prueba con otro punto inicial o aumenta el máximo de iteraciones."
              />
            )}
            <div className="mt-3">
              <p className="text-sm font-medium text-gray-700 mb-1">Solución aproximada:</p>
              <div className="font-mono text-sm bg-gray-50 rounded p-2">
                <div>x ≈ {fmt(resultado.solucion[0], decimales)}</div>
                <div>y ≈ {fmt(resultado.solucion[1], decimales)}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tabla detallada de iteraciones NR ────────────────────────

function NRTable({ filas, decimales }: { filas: FilaNR[]; decimales: number }) {
  if (filas.length === 0) return null;
  return (
    <div className="space-y-6">
      {filas.map(fila => (
        <div key={fila.k} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
          <h5 className="font-semibold text-gray-700 mb-3">
            Iteración k = {fila.k}
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-500 mb-1">Punto actual</p>
              <div className="font-mono bg-white rounded p-2 border">
                <div>x = {fmt(fila.xk, decimales)}</div>
                <div>y = {fmt(fila.yk, decimales)}</div>
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">F(x, y)</p>
              <div className="overflow-x-auto">
                <BlockMath math={`F = ${vectorALatex([fila.f1, fila.f2], decimales)}`} />
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">J(x, y)</p>
              <div className="overflow-x-auto">
                <BlockMath math={`J = ${matrizALatex(fila.J, decimales)}`} />
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">det(J)</p>
              <div className="font-mono bg-white rounded p-2 border">
                {fmt(fila.detJ, decimales)}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">J⁻¹</p>
              <div className="overflow-x-auto">
                <BlockMath math={`J^{-1} = ${matrizALatex(fila.Jinv, decimales)}`} />
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Paso Δ = J⁻¹·F</p>
              <div className="overflow-x-auto">
                <BlockMath math={`\\Delta = ${vectorALatex(fila.delta, decimales)}`} />
              </div>
            </div>
          </div>
          <div className="mt-2 text-sm font-mono text-gray-700">
            Error = max|Δ| = <strong>{fmt(fila.error, decimales)}</strong>
          </div>
        </div>
      ))}
    </div>
  );
}
