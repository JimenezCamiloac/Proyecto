// ============================================================
// Barra de pestañas para seleccionar el método
// ============================================================

import type { Metodo } from '../../App';

interface Tab {
  id: Metodo;
  etiqueta: string;
}

const TABS: Tab[] = [
  { id: 'lu', etiqueta: 'Factorización LU' },
  { id: 'jacobi', etiqueta: 'Jacobi' },
  { id: 'gauss-seidel', etiqueta: 'Gauss-Seidel' },
  { id: 'sor', etiqueta: 'SOR' },
  { id: 'newton-raphson', etiqueta: 'Newton-Raphson' },
];

interface TabBarProps {
  metodoActivo: Metodo;
  onCambiar: (m: Metodo) => void;
}

export default function TabBar({ metodoActivo, onCambiar }: TabBarProps) {
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4">
        <ul className="flex overflow-x-auto gap-1 py-1">
          {TABS.map(tab => (
            <li key={tab.id}>
              <button
                onClick={() => onCambiar(tab.id)}
                className={`whitespace-nowrap px-4 py-2 rounded-t text-sm font-medium transition-colors
                  ${
                    metodoActivo === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
              >
                {tab.etiqueta}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
