// ============================================================
// Componente raíz: gestiona la pestaña activa y los decimales
// ============================================================

import { useState } from 'react';
import Header from './components/Layout/Header';
import TabBar from './components/Layout/TabBar';
import LUPage from './components/LU/LUPage';
import JacobiPage from './components/Jacobi/JacobiPage';
import GaussSeidelPage from './components/GaussSeidel/GaussSeidelPage';
import SORPage from './components/SOR/SORPage';
import NRPage from './components/NewtonRaphson/NRPage';

export type Metodo = 'lu' | 'jacobi' | 'gauss-seidel' | 'sor' | 'newton-raphson';

export default function App() {
  const [metodoActivo, setMetodoActivo] = useState<Metodo>('lu');
  const [decimales, setDecimales] = useState(6);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header decimales={decimales} onDecimalesChange={setDecimales} />
      <TabBar metodoActivo={metodoActivo} onCambiar={setMetodoActivo} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {/* Mantener todos montados para no perder el estado; ocultar los inactivos */}
        <div className={metodoActivo === 'lu' ? '' : 'hidden'}>
          <LUPage decimales={decimales} />
        </div>
        <div className={metodoActivo === 'jacobi' ? '' : 'hidden'}>
          <JacobiPage decimales={decimales} />
        </div>
        <div className={metodoActivo === 'gauss-seidel' ? '' : 'hidden'}>
          <GaussSeidelPage decimales={decimales} />
        </div>
        <div className={metodoActivo === 'sor' ? '' : 'hidden'}>
          <SORPage decimales={decimales} />
        </div>
        <div className={metodoActivo === 'newton-raphson' ? '' : 'hidden'}>
          <NRPage decimales={decimales} />
        </div>
      </main>

      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-200">
        Calculadora de Métodos Numéricos · Politécnico Colombiano Jaime Isaza Cadavid
      </footer>
    </div>
  );
}
