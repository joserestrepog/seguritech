// ==================================================================
// Modelo de dominio del siniestro (Práctica).
// Este modelo es de uso compartido: lo consumes en el componente,
// en los servicios y en la directiva.
// ==================================================================

export type ClasificacionRiesgo = 'BAJO' | 'MEDIO' | 'ALTO';

export type EstadoSiniestro = 'PENDIENTE' | 'EN_EVALUACION' | 'CERRADO';

export interface Siniestro {
  id: number;
  poliza: string;
  asegurado: string;
  tipo: string;
  descripcion: string;
  montoEstimado: number;
  clasificacionRiesgo: ClasificacionRiesgo;
  estado: EstadoSiniestro;
  asignadoA: string | null;
}

export function formatearMontoCop(valor: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(valor);
}