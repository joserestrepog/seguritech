// ==================================================================
// FASE 3 - Directiva personalizada [appResaltarRiesgo] (Práctica)
// ==================================================================
// TODO (FASE 3): Construye la directiva que hace visible la regla de
//   negocio 1 en el listado de siniestros.
//
//   PROBLEMA:
//     Todo siniestro con monto estimado crítico (> umbral configurado)
//     o clasificación de riesgo "ALTO" debe resaltarse visual y
//     dinámicamente. Además, al recibir foco o sobrevolar el puntero,
//     el resaltado debe intensificarse para mejorar la accesibilidad.
//
//   CRITERIO DE ACEPTACIÓN:
//     - La directiva se selecciona con el atributo [appResaltarRiesgo].
//     - Recibe el monto estimado como input y la clasificación de riesgo
//       como input complementario.
//     - Aplica o remueve clases sobre el elemento host de forma segura,
//       usando Renderer2 (CON abstracción, SIN manipular
//       nativeElement.style directamente).
//     - Maneja los eventos focus, blur, pointerenter y pointerleave con
//       @HostListener para activar/desactivar un estado de énfasis.
//     - El umbral crítico se consulta desde CONFIG_FINANCIERA (FASE 1).
//
//   REFLEXIÓN DE DISEÑO:
//     ¿Por qué Renderer2 en lugar de this.elementRef.nativeElement.style?
//     ¿Qué ventaja tiene que Angular gestione los listeners con
//     @HostListener en lugar de addEventListener/removeEventListener
//     manuales?
//
//   PISTA DE PENSAMIENTO (no de código):
//     Piensa en la directiva como un "interruptor" entre dos estados:
//     con riesgo y sin riesgo. El interruptor debe escuchar dos entradas
//     y varios eventos del host, y su salida es una clase CSS.
// ==================================================================
import {
  Directive,
  ElementRef,
  HostListener,
  Inject,
  Input,
  Renderer2,
} from "@angular/core";

import { CONFIG_FINANCIERA, ConfigFinanciera } from "../tokens/insurtech-config.token";

// TODO (FASE 3): Agrega los decoradores y decorators necesarios a la
//   clase: @Directive, @Input, @HostListener, ElementRef, Renderer2 e
//   @Inject(CONFIG_FINANCIERA) para el umbral.
@Directive({
  selector: "[appResaltarRiesgo]",
})
export class ResaltarRiesgoDirective {
  private montoEstimado = 0;
  private clasificacionRiesgo: "ALTO" | "MEDIO" | "BAJO" = "BAJO";

  private enRiesgo = false;
  private enfocado = false;

  @Input()
  set appResaltarRiesgo(monto: number) {
    this.montoEstimado = monto;
    this.actualizarResaltado();
  }

  @Input()
  set appClasificacionRiesgo(clasificacion: "ALTO" | "MEDIO" | "BAJO") {
    this.clasificacionRiesgo = clasificacion;
    this.actualizarResaltado();
  }

  constructor(
    private readonly elementRef: ElementRef,
    private readonly renderer: Renderer2,
    @Inject(CONFIG_FINANCIERA)
    private readonly config: ConfigFinanciera,
  ) {}

  private actualizarResaltado(): void {
    this.enRiesgo =
      this.montoEstimado > this.config.montoCriticoCop ||
      this.clasificacionRiesgo === "ALTO";

    if (this.enRiesgo) {
      this.renderer.addClass(this.elementRef.nativeElement, "resaltado-riesgo");
    } else {
      this.renderer.removeClass(
        this.elementRef.nativeElement,
        "resaltado-riesgo",
      );

      this.renderer.removeClass(
        this.elementRef.nativeElement,
        "resaltado-riesgo-enfocado",
      );
    }

    this.actualizarEnfasis();
  }

  private actualizarEnfasis(): void {
    if (this.enRiesgo && this.enfocado) {
      this.renderer.addClass(
        this.elementRef.nativeElement,
        "resaltado-riesgo-enfocado",
      );
    } else {
      this.renderer.removeClass(
        this.elementRef.nativeElement,
        "resaltado-riesgo-enfocado",
      );
    }
  }

  @HostListener("focus")
  onFocus(): void {
    if (this.enRiesgo) {
      this.enfocado = true;
      this.actualizarEnfasis();
    }
  }

  @HostListener("blur")
  onBlur(): void {
    this.enfocado = false;
    this.actualizarEnfasis();
  }

  @HostListener("pointerenter")
  onPointerEnter(): void {
    if (this.enRiesgo) {
      this.enfocado = true;
      this.actualizarEnfasis();
    }
  }

  @HostListener("pointerleave")
  onPointerLeave(): void {
    this.enfocado = false;
    this.actualizarEnfasis();
  }

  // TODO (FASE 3): Declara los inputs:
  //   - appResaltarRiesgo (monto estimado)
  //   - appClasificacionRiesgo (clasificación: 'ALTO' | 'MEDIO' | 'BAJO')

  // TODO (FASE 3): Inyecta ElementRef, Renderer2 y CONFIG_FINANCIERA.

  // TODO (FASE 3): Implementa la lógica que decide si el elemento debe
  //   resaltar (monto > umbral O clasificación === 'ALTO') y agrega o
  //   remueve las clases de resaltado con Renderer2.

  // TODO (FASE 3): Implementa los manejadores de @HostListener:
  //   focus / blur / pointerenter / pointerleave.
  //   Solo deben intensificar el énfasis si el elemento YA está en
  //   estado de riesgo (no resaltar elementos seguros).
}
