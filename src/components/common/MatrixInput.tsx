// ============================================================
// Cuadrícula de entrada para matrices n×n
// ============================================================

interface MatrixInputProps {
  n: number;
  valores: string[][];
  onChange: (i: number, j: number, valor: string) => void;
  etiqueta?: string;
}

export default function MatrixInput({ n, valores, onChange, etiqueta }: MatrixInputProps) {
  return (
    <div>
      {etiqueta && (
        <p className="text-sm font-semibold text-gray-700 mb-1">{etiqueta}</p>
      )}
      <div className="inline-block border border-gray-300 rounded-lg p-2 bg-white">
        {/* Encabezado de columnas */}
        <div className="flex gap-1 mb-1 ml-7">
          {Array.from({ length: n }, (_, j) => (
            <span
              key={j}
              className="w-16 text-center text-xs text-gray-400 font-mono"
            >
              x{j + 1}
            </span>
          ))}
        </div>
        {/* Filas */}
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="flex items-center gap-1 mb-1">
            <span className="w-6 text-right text-xs text-gray-400 font-mono shrink-0">
              f{i + 1}
            </span>
            {Array.from({ length: n }, (_, j) => {
              const val = valores[i]?.[j] ?? '';
              const esInvalido = val !== '' && isNaN(Number(val));
              return (
                <input
                  key={j}
                  type="text"
                  inputMode="decimal"
                  value={val}
                  onChange={e => onChange(i, j, e.target.value)}
                  className={`matrix-input${esInvalido ? ' error' : ''}`}
                  aria-label={`A[${i + 1}][${j + 1}]`}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
