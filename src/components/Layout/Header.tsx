// ============================================================
// Encabezado global con título y selector de decimales
// ============================================================

interface HeaderProps {
  decimales: number;
  onDecimalesChange: (n: number) => void;
}

export default function Header({ decimales, onDecimalesChange }: HeaderProps) {
  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold">∑</span>
          <div>
            <h1 className="text-lg font-bold leading-tight">Métodos Numéricos</h1>
            <p className="text-xs text-blue-200">Calculadora paso a paso</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <label htmlFor="decimales" className="text-blue-100 whitespace-nowrap">
            Decimales:
          </label>
          <select
            id="decimales"
            value={decimales}
            onChange={e => onDecimalesChange(Number(e.target.value))}
            className="bg-blue-500 border border-blue-400 rounded px-2 py-1 text-white text-sm
                       focus:outline-none focus:ring-2 focus:ring-white"
          >
            {[2, 3, 4, 5, 6, 7, 8, 10].map(n => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
