// ==================================================================
// FASE 2 + 4 - Componente de evaluación de daños (Práctica)
// ==================================================================
// TODO (FASE 2): Provee LiquidacionCalculadorService a nivel de
//   componente (Element/Component Injector) para aislar el estado
//   temporal de los cálculos "en caliente".
//
// TODO (FASE 4): Implementa la función trackBy que Angular usará en
//   *ngFor para reutilizar nodos del DOM en actualizaciones en tiempo
//   real (mira también el HTML de este componente).
//
//   PROBLEMA:
//     El listado de evaluación de daños recibe actualizaciones
//     frecuentes del backend (montos que suben, estados que cambian).
//     Sin una identidad estable por registro, Angular destruiría y
//     recrearía TODOS los nodos del listado en cada actualización, lo
//     que colapsa el navegador con catálogos grandes.
//
//   CRITERIO DE ACEPTACIÓN:
//     - El componente declara en @Component({ providers }) el
//       LiquidacionCalculadorService para que cada instancia tenga su
//       propia copia.
//     - Define una función rastrearPorId(_indice, siniestro) que
//       devuelve el identificador único del siniestro.
//     - La plantilla HTML usa trackBy: rastrearPorId en el *ngFor.
//
//   REFLEXIÓN DE DISEÑO:
//     ¿Qué diferencia hay entre reutilizar un nodo DOM y volver a
//     crearlo? ¿Cuándo usarías una llave compuesta en lugar de solo id?
// ==================================================================
import { Component, OnInit } from '@angular/core';
import { Siniestro } from '../../models/siniestro.model';
import { LiquidacionResultado } from '../../models/liquidacion.model';
import { LiquidacionCalculadorService } from '../../services/liquidacion-calculador.service';
import { SiniestrosApiService } from '../../services/siniestros-api.service';

@Component({
  selector: 'app-evaluacion-danios',
  templateUrl: './evaluacion-danios.component.html',
  styleUrls: ['./evaluacion-danios.component.scss'],
  providers: [LiquidacionCalculadorService],
  // TODO (FASE 2): Agrega providers: [LiquidacionCalculadorService]
  //   al decorador. Cada instancia de este componente debe tener SU
  //   PROPIA instancia del calculador.
})
export class EvaluacionDaniosComponent implements OnInit {
  siniestros: Siniestro[] = [];
  liquidacionActual: LiquidacionResultado | null = null;
  contadorMutaciones = 0;
  cargando = true;

  constructor(
    private readonly siniestrosApi: SiniestrosApiService,
    // TODO (FASE 2): Inyecta aquí el LiquidacionCalculadorService.
    //   El servicio viene de la lista de providers del componente.
    private readonly calculador: LiquidacionCalculadorService
  ) {}

  ngOnInit(): void {
    this.cargarSiniestros();
  }

  private cargarSiniestros(): void {
    this.cargando = true;
    this.siniestrosApi.obtenerSiniestros().subscribe({
      next: (siniestros) => {
        this.siniestros = siniestros;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
      }
    });
  }

  // TODO (FASE 4): Implementa la función trackBy.
  //   - Parámetros: (_indice: number, siniestro: Siniestro)
  //   - Retorno: el identificador único del siniestro.
  //   - Angular la invoca en cada cambio de la lista para decidir qué
  //     nodos reutiliza. Sin ella, el DOM entero se repinta.
  //   - CRITERIO VERIFICABLE: tras N mutaciones, los elementos del DOM
  //     de la tabla deben ser los mismos nodos (no recreados).
  rastrearPorId(_indice: number, siniestro: Siniestro): number {
    throw new Error('Método no implementado: rastrearPorId');
  }

  /** Recalcula la liquidación de un siniestro (aislada por instancia). */
  calcularLiquidacion(siniestro: Siniestro): void {
    this.liquidacionActual = this.calculador.calcularLiquidacion(siniestro);
  }

  /** Simula una actualización en tiempo real llegando del backend. */
  simularActualizacionEnTiempoReal(): void {
    if (this.siniestros.length === 0) {
      return;
    }

    const indice = Math.floor(Math.random() * this.siniestros.length);
    const siniestroAMutar = this.siniestros[indice];
    const delta = Math.round((Math.random() * 4000000 - 2000000) / 100000) * 100000;

    this.siniestros = this.siniestros.map((s) =>
      s.id === siniestroAMutar.id
        ? { ...s, montoEstimado: Math.max(100000, s.montoEstimado + delta) }
        : s
    );

    this.contadorMutaciones++;
  }
}