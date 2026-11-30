// ============================================================
// Página del Método de Gauss-Seidel (con modo comparación)
// ============================================================

import { useState } from 'react';
import { InlineMath } from 'react-katex';
import MatrixInput from '../common/MatrixInput';
import VectorInput from '../common/VectorInput';
import StepTable from '../common/StepTable';
import AlertMessage from '../common/AlertMessage';
import ExportButton from '../common/ExportButton';
import { gaussSeidel } from '../../methods/gaussSeidel';
import { jacobi } from '../../methods/jacobi';
import type { ResultadoIterativo } from '../../methods/types';
import { fmt } from '../../utils/format';
import type { CriterioParada } from '../../methods/jacobi';

interface GaussSeidelPageProps {
  decimales: number;
}

const EJEMPLO_DEFAULT = {
  n: 3,
  A: [[-2,5,0],[6,-2,1],[1,0,4]],
  b: [8.7, 4.6, 14.5],
  x0: [0, 0, 0],
};

function matrizAStrings(M: number[][]): string[][] { return M.map(f=>f.map(String)); }
function vectorAStrings(v: number[]): string[] { return v.map(String); }

export default function GaussSeidelPage({ decimales }: GaussSeidelPageProps) {
  const [n, setN] = useState(3);
  const [valoresA, setValoresA] = useState<string[][]>(() => matrizAStrings(EJEMPLO_DEFAULT.A));
  const [valoresB, setValoresB] = useState<string[]>(() => vectorAStrings(EJEMPLO_DEFAULT.b));
  const [valoresX0, setValoresX0] = useState<string[]>(() => vectorAStrings(EJEMPLO_DEFAULT.x0));
  const [tolerancia, setTolerancia] = useState('0.001');
  const [maxIter, setMaxIter] = useState('50');
  const [criterio, setCriterio] = useState<CriterioParada>('porcentual');
  const [reordenar, setReordenar] = useState(false);
  const [modoComparacion, setModoComparacion] = useState(false);
  const [resultado, setResultado] = useState<ResultadoIterativo | null>(null);
  const [resultadoJacobi, setResultadoJacobi] = useState<ResultadoIterativo | null>(null);
  const [error, setError] = useState<string | null>(null);

  function cambiarN(nuevoN: number) {
    setN(nuevoN);
    setValoresA(Array.from({length:nuevoN},(_,i)=>Array.from({length:nuevoN},(_,j)=>valoresA[i]?.[j]??'0')));
    setValoresB(Array.from({length:nuevoN},(_,i)=>valoresB[i]??'0'));
    setValoresX0(Array.from({length:nuevoN},(_,i)=>valoresX0[i]??'0'));
    setResultado(null); setResultadoJacobi(null); setError(null);
  }

  function cargarEjemplo() {
    setN(EJEMPLO_DEFAULT.n);
    setValoresA(matrizAStrings(EJEMPLO_DEFAULT.A));
    setValoresB(vectorAStrings(EJEMPLO_DEFAULT.b));
    setValoresX0(vectorAStrings(EJEMPLO_DEFAULT.x0));
    setResultado(null); setResultadoJacobi(null); setError(null);
  }

  function limpiar() {
    setValoresA(Array.from({length:n},()=>Array(n).fill('')));
    setValoresB(Array(n).fill(''));
    setValoresX0(Array(n).fill('0'));
    setResultado(null); setResultadoJacobi(null); setError(null);
  }

  function resolver() {
    setError(null); setResultado(null); setResultadoJacobi(null);
    const A = valoresA.map(f=>f.map(Number));
    const b = valoresB.map(Number);
    const x0 = valoresX0.map(Number);
    const tol = parseFloat(tolerancia);
    const mi = parseInt(maxIter);
    if (A.some(f=>f.some(isNaN))||b.some(isNaN)||x0.some(isNaN)) { setError('Todos los campos deben ser números.'); return; }
    if (isNaN(tol)||tol<=0) { setError('La tolerancia debe ser un número positivo.'); return; }
    try {
      const opts = { A, b, x0, tolerancia:tol, maxIter:mi, criterio, reordenar };
      setResultado(gaussSeidel(opts));
      if (modoComparacion) setResultadoJacobi(jacobi(opts));
    } catch(e) { setError((e as Error).message); }
  }

  const puedeResolver = !valoresA.flat().some(v => v === '') && !valoresB.some(v => v === '');

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-bold text-gray-800 mb-1">Método de Gauss-Seidel</h2>
        <p className="text-sm text-gray-500 mb-4">
          Igual que Jacobi, pero usando los valores ya actualizados en la misma iteración:{' '}
          <InlineMath math="X_i^{(k+1)} = \frac{1}{a_{ii}}\left(b_i - \sum_{j<i} a_{ij} X_j^{(k+1)} - \sum_{j>i} a_{ij} X_j^{(k)}\right)" />
        </p>

        <div className="flex flex-wrap gap-4 mb-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Tamaño n:</label>
            <select value={n} onChange={e=>cambiarN(Number(e.target.value))} className="border border-gray-300 rounded px-2 py-1 text-sm">
              {[2,3,4,5,6].map(v=><option key={v} value={v}>{v}×{v}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Tolerancia:</label>
            <input type="text" value={tolerancia} onChange={e=>setTolerancia(e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-sm w-24" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Máx. iter.:</label>
            <input type="number" value={maxIter} onChange={e=>setMaxIter(e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-sm w-20" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Criterio:</label>
            <select value={criterio} onChange={e=>setCriterio(e.target.value as CriterioParada)} className="border border-gray-300 rounded px-2 py-1 text-sm">
              <option value="porcentual">Error % relativo</option>
              <option value="absoluto">Tolerancia absoluta</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input type="checkbox" checked={reordenar} onChange={e=>setReordenar(e.target.checked)} className="rounded" />
            Intentar reordenar filas
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input type="checkbox" checked={modoComparacion} onChange={e=>setModoComparacion(e.target.checked)} className="rounded" />
            Comparar con Jacobi
          </label>
        </div>

        <div className="flex flex-wrap gap-6 mb-4">
          <MatrixInput n={n} valores={valoresA} onChange={(i,j,v)=>{const m=valoresA.map(f=>[...f]);m[i][j]=v;setValoresA(m);}} etiqueta="Matriz A" />
          <VectorInput n={n} valores={valoresB} onChange={(i,v)=>{const nv=[...valoresB];nv[i]=v;setValoresB(nv);}} etiqueta="Vector b" nombreVar="b" />
          <VectorInput n={n} valores={valoresX0} onChange={(i,v)=>{const nv=[...valoresX0];nv[i]=v;setValoresX0(nv);}} etiqueta="Vector inicial x⁰" nombreVar="x⁰" />
        </div>

        <div className="flex flex-wrap gap-2 mb-2">
          <button onClick={resolver} disabled={!puedeResolver} className="btn-primary">Resolver</button>
          <button onClick={cargarEjemplo} className="btn-secondary">Cargar ejemplo</button>
          <button onClick={limpiar} className="btn-secondary">Limpiar</button>
        </div>
        {error && <AlertMessage tipo="error" mensaje={error} />}
      </div>

      {resultado && (
        <div id="gs-resultado" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-lg font-bold text-gray-800">Procedimiento — Gauss-Seidel</h3>
            <ExportButton elementoId="gs-resultado" nombreArchivo="gauss-seidel.pdf" />
          </div>

          {!resultado.esDiagDominante && (
            <AlertMessage tipo="advertencia" mensaje="El sistema NO es diagonalmente dominante." detalle="La convergencia no está garantizada." />
          )}

          {/* Modo comparación */}
          {modoComparacion && resultadoJacobi && (
            <div className="card bg-indigo-50 border-indigo-200">
              <h4 className="font-semibold text-indigo-800 mb-2">Comparación de convergencia</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-white rounded p-3">
                  <p className="font-medium text-gray-700">Gauss-Seidel</p>
                  <p className="text-2xl font-bold text-green-600">{resultado.iteraciones}</p>
                  <p className="text-gray-500">iteraciones</p>
                  <p className={resultado.convergido ? 'text-green-600' : 'text-red-600'}>
                    {resultado.convergido ? '✓ Convergió' : '✗ No convergió'}
                  </p>
                </div>
                <div className="bg-white rounded p-3">
                  <p className="font-medium text-gray-700">Jacobi</p>
                  <p className="text-2xl font-bold text-blue-600">{resultadoJacobi.iteraciones}</p>
                  <p className="text-gray-500">iteraciones</p>
                  <p className={resultadoJacobi.convergido ? 'text-green-600' : 'text-red-600'}>
                    {resultadoJacobi.convergido ? '✓ Convergió' : '✗ No convergió'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <h4 className="font-semibold text-gray-700 mb-3">Tabla de iteraciones — Gauss-Seidel</h4>
            <StepTable filas={resultado.filas} n={n} decimales={decimales} criterio={criterio} tolerancia={parseFloat(tolerancia)} />
          </div>

          <div className="card">
            {resultado.convergido ? (
              <AlertMessage tipo="exito" mensaje={`Convergencia en ${resultado.iteraciones} iteraciones.`} />
            ) : (
              <AlertMessage tipo="advertencia" mensaje={`No convergió en ${resultado.iteraciones} iteraciones.`} />
            )}
            <div className="mt-3 font-mono text-sm bg-gray-50 rounded p-2">
              {resultado.solucion.map((v,i)=><div key={i}>x<sub>{i+1}</sub> ≈ {fmt(v, decimales)}</div>)}
            </div>
          </div>

          {modoComparacion && resultadoJacobi && (
            <div className="card">
              <h4 className="font-semibold text-gray-700 mb-3">Tabla de iteraciones — Jacobi</h4>
              <StepTable filas={resultadoJacobi.filas} n={n} decimales={decimales} criterio={criterio} tolerancia={parseFloat(tolerancia)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
