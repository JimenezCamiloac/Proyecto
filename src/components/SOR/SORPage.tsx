// ============================================================
// Página del Método SOR
// ============================================================

import { useState } from 'react';
import { InlineMath } from 'react-katex';
import MatrixInput from '../common/MatrixInput';
import VectorInput from '../common/VectorInput';
import StepTable from '../common/StepTable';
import AlertMessage from '../common/AlertMessage';
import ExportButton from '../common/ExportButton';
import { sor } from '../../methods/sor';
import type { ResultadoIterativo } from '../../methods/types';
import { fmt } from '../../utils/format';

interface SORPageProps {
  decimales: number;
}

const EJEMPLO_DEFAULT = {
  n: 3,
  A: [[4,3,0],[3,4,-1],[0,-1,4]],
  b: [24, 30, -24],
  x0: [1, 1, 1],
  omega: 1.25,
};

function matrizAStrings(M: number[][]): string[][] { return M.map(f=>f.map(String)); }
function vectorAStrings(v: number[]): string[] { return v.map(String); }

function avisoOmega(omega: number): string {
  if (Math.abs(omega - 1) < 0.01) return 'ω = 1 → equivale a Gauss-Seidel.';
  if (omega < 1) return `ω = ${omega} < 1 → subrelajación (convergencia más lenta pero más estable).`;
  return `ω = ${omega} > 1 → sobrerrelajación (puede acelerar la convergencia).`;
}

export default function SORPage({ decimales }: SORPageProps) {
  const [n, setN] = useState(3);
  const [valoresA, setValoresA] = useState<string[][]>(()=>matrizAStrings(EJEMPLO_DEFAULT.A));
  const [valoresB, setValoresB] = useState<string[]>(()=>vectorAStrings(EJEMPLO_DEFAULT.b));
  const [valoresX0, setValoresX0] = useState<string[]>(()=>vectorAStrings(EJEMPLO_DEFAULT.x0));
  const [omega, setOmega] = useState('1.25');
  const [tolerancia, setTolerancia] = useState('0.0001');
  const [maxIter, setMaxIter] = useState('100');
  const [resultado, setResultado] = useState<ResultadoIterativo | null>(null);
  const [error, setError] = useState<string | null>(null);

  function cambiarN(nuevoN: number) {
    setN(nuevoN);
    setValoresA(Array.from({length:nuevoN},(_,i)=>Array.from({length:nuevoN},(_,j)=>valoresA[i]?.[j]??'0')));
    setValoresB(Array.from({length:nuevoN},(_,i)=>valoresB[i]??'0'));
    setValoresX0(Array.from({length:nuevoN},(_,i)=>valoresX0[i]??'0'));
    setResultado(null); setError(null);
  }

  function cargarEjemplo() {
    setN(EJEMPLO_DEFAULT.n);
    setValoresA(matrizAStrings(EJEMPLO_DEFAULT.A));
    setValoresB(vectorAStrings(EJEMPLO_DEFAULT.b));
    setValoresX0(vectorAStrings(EJEMPLO_DEFAULT.x0));
    setOmega(String(EJEMPLO_DEFAULT.omega));
    setResultado(null); setError(null);
  }

  function limpiar() {
    setValoresA(Array.from({length:n},()=>Array(n).fill('')));
    setValoresB(Array(n).fill(''));
    setValoresX0(Array(n).fill('0'));
    setResultado(null); setError(null);
  }

  function resolver() {
    setError(null); setResultado(null);
    const A = valoresA.map(f=>f.map(Number));
    const b = valoresB.map(Number);
    const x0 = valoresX0.map(Number);
    const w = parseFloat(omega);
    const tol = parseFloat(tolerancia);
    const mi = parseInt(maxIter);
    if (A.some(f=>f.some(isNaN))||b.some(isNaN)||x0.some(isNaN)) { setError('Todos los campos deben ser números.'); return; }
    if (isNaN(w)||w<=0||w>=2) { setError('ω debe estar en el intervalo (0, 2).'); return; }
    if (isNaN(tol)||tol<=0) { setError('La tolerancia debe ser un número positivo.'); return; }
    try {
      setResultado(sor({A,b,x0,omega:w,tolerancia:tol,maxIter:mi}));
    } catch(e) { setError((e as Error).message); }
  }

  const omegaNum = parseFloat(omega);
  const omegaValida = !isNaN(omegaNum) && omegaNum > 0 && omegaNum < 2;
  const puedeResolver = !valoresA.flat().some(v => v === '') && !valoresB.some(v => v === '');

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-bold text-gray-800 mb-1">Método SOR</h2>
        <p className="text-sm text-gray-500 mb-1">
          Sobrerrelajación sucesiva (Successive Over-Relaxation):
        </p>
        <p className="text-xs text-gray-500 mb-4">
          <InlineMath math="X_i^{(k+1)} = (1-\omega)X_i^{(k)} + \frac{\omega}{a_{ii}}\left(b_i - \sum_{j<i}a_{ij}X_j^{(k+1)} - \sum_{j>i}a_{ij}X_j^{(k)}\right)" />
        </p>

        <div className="flex flex-wrap gap-4 mb-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Tamaño n:</label>
            <select value={n} onChange={e=>cambiarN(Number(e.target.value))} className="border border-gray-300 rounded px-2 py-1 text-sm">
              {[2,3,4,5,6].map(v=><option key={v} value={v}>{v}×{v}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">ω:</label>
            <input type="text" value={omega} onChange={e=>setOmega(e.target.value)}
              className={`border rounded px-2 py-1 text-sm w-20 ${!omegaValida&&omega!==''?'border-red-400':'border-gray-300'}`} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Tolerancia:</label>
            <input type="text" value={tolerancia} onChange={e=>setTolerancia(e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-sm w-24" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Máx. iter.:</label>
            <input type="number" value={maxIter} onChange={e=>setMaxIter(e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-sm w-20" />
          </div>
        </div>

        {omegaValida && (
          <AlertMessage tipo="info" mensaje={avisoOmega(omegaNum)} />
        )}
        {!omegaValida && omega !== '' && (
          <AlertMessage tipo="error" mensaje="ω debe ser un número en el intervalo abierto (0, 2)." />
        )}

        <div className="flex flex-wrap gap-6 my-4">
          <MatrixInput n={n} valores={valoresA} onChange={(i,j,v)=>{const m=valoresA.map(f=>[...f]);m[i][j]=v;setValoresA(m);}} etiqueta="Matriz A" />
          <VectorInput n={n} valores={valoresB} onChange={(i,v)=>{const nv=[...valoresB];nv[i]=v;setValoresB(nv);}} etiqueta="Vector b" nombreVar="b" />
          <VectorInput n={n} valores={valoresX0} onChange={(i,v)=>{const nv=[...valoresX0];nv[i]=v;setValoresX0(nv);}} etiqueta="Vector inicial x⁰" nombreVar="x⁰" />
        </div>

        <div className="flex flex-wrap gap-2 mb-2">
          <button onClick={resolver} disabled={!puedeResolver||!omegaValida} className="btn-primary">Resolver</button>
          <button onClick={cargarEjemplo} className="btn-secondary">Cargar ejemplo</button>
          <button onClick={limpiar} className="btn-secondary">Limpiar</button>
        </div>
        {error && <AlertMessage tipo="error" mensaje={error} />}
      </div>

      {resultado && (
        <div id="sor-resultado" className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-lg font-bold text-gray-800">Procedimiento</h3>
            <ExportButton elementoId="sor-resultado" nombreArchivo="sor.pdf" />
          </div>

          <div className="card">
            <h4 className="font-semibold text-gray-700 mb-3">Tabla de iteraciones</h4>
            <StepTable filas={resultado.filas} n={n} decimales={decimales} criterio="absoluto" tolerancia={parseFloat(tolerancia)} />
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
        </div>
      )}
    </div>
  );
}
