// ==================================================================
// Modelo de dominio del resultado de una liquidación (Práctica).
// ==================================================================

export interface LiquidacionResultado {
  idSiniestro: number;
  valorLiquidacion: number;
  deducible: number;
  montoLiquidable: number;
  fechaCalculo: string;
  configUsada: {
    tasaDeducible: number;
    topeCobertura: number;
    minimoLiquidable: number;
  };
}