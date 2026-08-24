// ==================================================================
// FASE 2 - LiquidacionCalculadorService aislado (Práctica)
// ==================================================================
// TODO (FASE 2): Implementa el cálculo de liquidación y asegura el
//   aislamiento del estado temporal por instancia.
//
//   PROBLEMA:
//     Un gestor abre varios reportes de liquidación "en caliente" en
//     pestañas distintas. Si este servicio compartiera memoria entre
//     instancias del componente, los cálculos temporales de un reporte
//     contaminarían al otro: un gestor podría ver el valor de liquidación
//     de un siniestro que nunca evaluó.
//
//   CRITERIO DE ACEPTACIÓN:
//     - Este servicio NO usa providedIn: 'root' (en la FASE 2 el
//       estudiante debe justificar por qué). Se proveerá a nivel de
//       componente mediante @Component({ providers }) para que cada
//       instancia tenga SU PROPIA copia.
//     - Consume CONFIG_FINANCIERA con @Inject() (FASE 1) y NO define
//       valores numéricos.
//     - Expone una forma de calcular la liquidación y una forma de
//       consultar/limpiar el último resultado.
//
//   REFLEXIÓN DE DISEÑO:
//     ¿Qué ocurre con una instancia de este servicio cuando el
//     componente que la creó se destruye? ¿Por qué eso es una ventaja
//     para un estado efímero?
// ==================================================================
import { Inject, Injectable } from "@angular/core";
import {
  CONFIG_FINANCIERA,
  ConfigFinanciera,
} from "../tokens/insurtech-config.token";
import { LiquidacionResultado } from "../models/liquidacion.model";
import { Siniestro } from "../models/siniestro.model";

// TODO (FASE 2): Este servicio debe poder inyectarse a nivel de
//   componente. Decide el decorador y el mecanismo de provisión
//   adecuados (sin providedIn: 'root').
@Injectable()
export class LiquidacionCalculadorService {
  private ultimaLiquidacion: LiquidacionResultado | null = null;

  constructor(
    @Inject(CONFIG_FINANCIERA)
    private readonly config: ConfigFinanciera,
  ) {}

  /** Calcula la liquidación de un siniestro. */
  calcularLiquidacion(siniestro: Siniestro): LiquidacionResultado {
    // TODO (FASE 2): Implementa el cálculo con la configuración inyectada:
    //   1. montoLiquidable = max(montoEstimado * topeCobertura, minimoLiquidable)
    //   2. deducible       = montoLiquidable * (tasaDeducible / 100)
    //   3. valorLiquidacion = montoLiquidable - deducible
    //   Guarda una copia del resultado como estado interno y devuélvelo.
    const montoLiquidable = Math.max(
      siniestro.montoEstimado * this.config.topeCobertura,
      this.config.minimoLiquidable,
    );

    const deducible = montoLiquidable * (this.config.tasaDeducible / 100);

    const valorLiquidacion = montoLiquidable - deducible;

    const resultado: LiquidacionResultado = {
      idSiniestro: siniestro.id,
      montoLiquidable,
      deducible,
      valorLiquidacion,
      fechaCalculo: new Date().toISOString(),
      configUsada: {
        tasaDeducible: this.config.tasaDeducible,
        topeCobertura: this.config.topeCobertura,
        minimoLiquidable: this.config.minimoLiquidable,
      },
    };

    this.ultimaLiquidacion = { ...resultado };

    return { ...resultado };
  }

  /** Devuelve una COPIA del último cálculo (auditoría) o null. */
  obtenerUltimaLiquidacion(): LiquidacionResultado | null {
    // TODO (FASE 2): Devuelve una copia del último resultado calculado.
    //   Nota: devolver la misma referencia permitiría que quien recibe
    //   el objeto lo mute y contamine el estado interno.
    return this.ultimaLiquidacion ? { ...this.ultimaLiquidacion } : null;
  }

  /** Limpia el estado temporal. Útil al cerrar el reporte. */
  limpiarEstado(): void {
    // TODO (FASE 2): Restablece el estado interno a null.
    this.ultimaLiquidacion = null;
  }
}
