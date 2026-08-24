// ==================================================================
// FASE 1 - Contratos de configuración con InjectionToken (Práctica)
// ==================================================================
// Aquí defines los CONTRATOS fuertemente tipados de la configuración
// global de SeguriTech. Las interfaces ya están declaradas; los tokens
// y sus valores los construyes TÚ.
//
// IMPORTANTE: No escribas las URLs ni los umbrales directamente en los
// servicios. El objetivo de esta fase es que esos valores viajen por la
// jerarquía de inyectores mediante InjectionToken y @Inject().
// ==================================================================
import { InjectionToken } from "@angular/core";

/** URLs base de los microservicios de SeguriTech. */
export interface ApiEndpointConfig {
  auth: string;
  siniestros: string;
  liquidacion: string;
}

/** Umbrales y parámetros financieros de la liquidación. */
export interface ConfigFinanciera {
  /**
   * Monto (COP) a partir del cual un siniestro se considera crítico.
   * Este umbral lo usará tu directiva de resaltado.
   */
  montoCriticoCop: number;
  topeCobertura: number;
  tasaDeducible: number;
  minimoLiquidable: number;
}

// TODO (FASE 1): Crea el InjectionToken API_ENDPOINT_CONFIG tipado con
//   ApiEndpointConfig.
//
//   PROBLEMA:
//     Los servicios de autenticación, siniestros y liquidación necesitan
//     conocer las URLs del backend, pero ninguna capa debe hardcodearlas.
//     Además, en pruebas unitarias queremos poder reemplazar estos
//     valores sin tocar la lógica de negocio.
//
//   CRITERIO DE ACEPTACIÓN:
//     - El token queda exportado y disponible para los providers.
//     - Al inyectarlo con @Inject(API_ENDPOINT_CONFIG), TypeScript
//       conoce la forma exacta del objeto (autocompletado y validación).
//     - El token puede proveerse en AppModule Y sobrescribirse en un
//       TestBed con useValue.
//
//   REFLEXIÓN DE DISEÑO:
//     ¿Qué diferencia hay entre providedIn: 'root' con factory y
//     proveerlo solo en AppModule con useValue? ¿Cuándo elegirías
//     cada uno?

// TODO (FASE 1): Crea el InjectionToken CONFIG_FINANCIERA tipado con
//   ConfigFinanciera.
//
//   PROBLEMA:
//     La regla de negocio dice que un siniestro es crítico cuando su
//     monto supera los $5.000.000 COP o cuando su clasificación es
//     "ALTO". Esos valores viven en la configuración financiera y deben
//     ser consultados por la directiva y por el servicio de liquidación.
//
//   CRITERIO DE ACEPTACIÓN:
//     - montoCriticoCop, topeCobertura, tasaDeducible y minimoLiquidable
//       quedan definidos en un único lugar.
//     - Ningún componente ni servicio define estos números en su cuerpo.
//
//   REFLEXIÓN DE DISEÑO:
//     ¿Qué pasa si el negocio decide mañana cambiar el umbral crítico a
//     $8.000.000? ¿Cuántos archivos tendrías que tocar según tu diseño?

export const API_ENDPOINT_CONFIG = new InjectionToken<ApiEndpointConfig>(
  "API_ENDPOINT_CONFIG",
);

export const CONFIG_FINANCIERA = new InjectionToken<ConfigFinanciera>(
  "CONFIG_FINANCIERA",
);
