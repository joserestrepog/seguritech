// ==================================================================
// Servicio de consumo del API de Siniestros (Práctica)
// ==================================================================
// TODO (FASE 1): Consume la configuración de endpoints mediante
//   @Inject(API_ENDPOINT_CONFIG). NO escribas URLs literales.
//
//   PROBLEMA:
//     Este servicio debe consultar el catálogo de siniestros y la
//     liquidación de referencia, pero todavía no conoce las URLs. Si las
//     hardcodeas aquí, la aplicación vuelve al síndrome de
//     "direcciones dispersas" que SeguriTech quiere eliminar.
//
//   CRITERIO DE ACEPTACIÓN:
//     - El servicio se construye inyectando el token de endpoints.
//     - Las llamadas HTTP usan las propiedades del objeto inyectado.
//     - El servicio queda listo para funcionar con el servidor mock
//       (http://localhost:3000).
//
//   REFLEXIÓN DE DISEÑO:
//     ¿Qué ventaja tiene que el token se pueda sobrescribir en un
//     TestBed con useValue al momento de probar este servicio?
//
// ------------------------------------------------------------------
// TODO (FASE 1): La API de SeguriTech responde SIEMPRE con el mismo
//   envoltorio: { exito, mensaje, datos, codigoHttp }. Tu servicio debe
//   entregar a la capa de negocio SOLO el contenido de `datos`, no el
//   envoltorio completo.
//
//   PROBLEMA:
//     El listado del componente espera un ARREGLO de siniestros. Si este
//     servicio le entrega un objeto (el envoltorio), Angular lanza
//     "Cannot find a differ supporting object... NgFor only supports
//     binding to Iterables such as Arrays" y la pantalla se rompe.
//
//   CRITERIO DE ACEPTACIÓN:
//     - `obtenerSiniestros()` debe emitir `Siniestro[]` (una vez
//       extraído `datos` de la respuesta).
//     - `obtenerLiquidacionReferencia(id)` debe emitir
//       `LiquidacionResultado` (también extrayendo `datos`).
//     - El componente puede iterar el resultado con *ngFor sin errores.
//
//   REFLEXIÓN DE DISEÑO:
//     ¿Dónde conviene extraer `datos`: en el servicio o en el
//     componente? ¿Qué ventaja tiene que el componente reciba el modelo
//     de dominio ya limpio?
// ==================================================================
import { Inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { Siniestro } from "../models/siniestro.model";
import { LiquidacionResultado } from "../models/liquidacion.model";
import {
  API_ENDPOINT_CONFIG,
  ApiEndpointConfig,
} from "../tokens/insurtech-config.token";

// TODO (FASE 1): Declara aquí la interfaz RespuestaApi<T> que representa
//   el envoltorio estándar: { exito: boolean; mensaje: string;
//   datos: T; codigoHttp: number }. La usarás para tipar las llamadas
//   HTTP antes de extraer `datos`.

interface RespuestaApi<T> {
  exito: boolean;
  mensaje: string;
  datos: T;
  codigoHttp: number;
}

@Injectable({
  providedIn: "root",
})
export class SiniestrosApiService {
  constructor(
    private readonly http: HttpClient,
    @Inject(API_ENDPOINT_CONFIG)
    private readonly endpoints: ApiEndpointConfig,
  ) {}

  /** Obtiene el catálogo maestro de siniestros. */
  obtenerSiniestros(): Observable<Siniestro[]> {
    // TODO (FASE 1): Realiza el GET usando this.endpoints.siniestros.
    //   Recuerda: la URL no debe aparecer escrita en este archivo y la
    //   respuesta llega envuelta en { datos }. Tipa la llamada con
    //   RespuestaApi<Siniestro[]> y extrae `datos` antes de emitir
    //   (puedes usar el operador map de RxJS).
    return this.http
      .get<RespuestaApi<Siniestro[]>>(this.endpoints.siniestros)
      .pipe(map((respuesta) => respuesta.datos));
  }

  /** Obtiene la liquidación de referencia desde el backend. */
  obtenerLiquidacionReferencia(
    idSiniestro: number,
  ): Observable<LiquidacionResultado> {
    // TODO (FASE 1): Realiza el GET usando
    //   `${this.endpoints.liquidacion}/${idSiniestro}` y extrae `datos`
    //   con RespuestaApi<LiquidacionResultado>.
    return this.http
      .get<
        RespuestaApi<LiquidacionResultado>
      >(`${this.endpoints.liquidacion}/${idSiniestro}`)
      .pipe(map((respuesta) => respuesta.datos));
  }
}
