// ============================================================
// Mensajes de alerta reutilizables
// ============================================================

type Tipo = 'error' | 'advertencia' | 'exito' | 'info';

interface AlertMessageProps {
  tipo: Tipo;
  mensaje: string;
  detalle?: string;
}

const clases: Record<Tipo, string> = {
  error: 'alert-error',
  advertencia: 'alert-warning',
  exito: 'alert-success',
  info: 'alert-info',
};

const iconos: Record<Tipo, string> = {
  error: '✕',
  advertencia: '⚠',
  exito: '✓',
  info: 'ℹ',
};

export default function AlertMessage({ tipo, mensaje, detalle }: AlertMessageProps) {
  return (
    <div className={clases[tipo]} role="alert">
      <span className="font-semibold mr-1">{iconos[tipo]}</span>
      {mensaje}
      {detalle && <p className="mt-1 text-xs opacity-80">{detalle}</p>}
    </div>
  );
}
