// ============================================================
// Tabla de iteraciones para métodos iterativos
// ============================================================

import type { FilaIteracion } from '../../methods/types';
import { fmt } from '../../utils/format';

interface StepTableProps {
  filas: FilaIteracion[];
  n: number;
  decimales?: number;
  criterio?: 'porcentual' | 'absoluto';
  tolerancia?: number;
}

export default function StepTable({
  filas,
  n,
  decimales = 6,
  criterio = 'porcentual',
  tolerancia,
}: StepTableProps) {
  if (filas.length === 0) return null;

  const unidadError = criterio === 'porcentual' ? '%' : '';

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="iter-table">
        <thead>
          <tr>
            <th>k</th>
            {Array.from({ length: n }, (_, i) => (
              <th key={`x${i}`}>
                x<sub>{i + 1}</sub>
              </th>
            ))}
            {Array.from({ length: n }, (_, i) => (
              <th key={`e${i}`}>
                e<sub>{i + 1}</sub>
                {unidadError && <span className="font-normal text-gray-500"> ({unidadError})</span>}
              </th>
            ))}
            <th>Error máx.</th>
          </tr>
        </thead>
        <tbody>
          {filas.map(fila => {
            const converge =
              tolerancia !== undefined && fila.errorMax <= tolerancia;
            return (
              <tr key={fila.k} className={converge ? 'converged' : ''}>
                <td>{fila.k}</td>
                {fila.x.map((v, i) => (
                  <td key={i}>{fmt(v, decimales)}</td>
                ))}
                {fila.errores.map((e, i) => (
                  <td key={i}>{fmt(e, decimales)}</td>
                ))}
                <td className="font-semibold">{fmt(fila.errorMax, decimales)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
