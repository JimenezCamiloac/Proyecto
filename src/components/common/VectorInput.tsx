// ============================================================
// Entrada para un vector columna de tamaño n
// ============================================================

interface VectorInputProps {
  n: number;
  valores: string[];
  onChange: (i: number, valor: string) => void;
  etiqueta?: string;
  nombreVar?: string; // nombre de la variable, p. ej. "b", "x₀"
}

export default function VectorInput({
  n,
  valores,
  onChange,
  etiqueta,
  nombreVar = 'b',
}: VectorInputProps) {
  return (
    <div>
      {etiqueta && (
        <p className="text-sm font-semibold text-gray-700 mb-1">{etiqueta}</p>
      )}
      <div className="inline-block border border-gray-300 rounded-lg p-2 bg-white">
        <div className="flex justify-center mb-1">
          <span className="text-xs text-gray-400 font-mono">{nombreVar}</span>
        </div>
        {Array.from({ length: n }, (_, i) => {
          const val = valores[i] ?? '';
          const esInvalido = val !== '' && isNaN(Number(val));
          return (
            <div key={i} className="flex items-center gap-1 mb-1">
              <span className="w-6 text-right text-xs text-gray-400 font-mono shrink-0">
                {i + 1}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={val}
                onChange={e => onChange(i, e.target.value)}
                className={`matrix-input${esInvalido ? ' error' : ''}`}
                aria-label={`${nombreVar}[${i + 1}]`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
