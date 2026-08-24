// ==================================================================
// AppModule - Raíz de la SPA SeguriTech Siniestros (Práctica)
// ==================================================================
// TODO (FASE 1): Proveer los InjectionToken de configuración global
//   (endpoints de microservicios y umbrales financieros) en el Root
//   Injector para que cualquier servicio los consuma con @Inject().
//
//   PROBLEMA:
//     Hoy las URLs de los microservicios y los umbrales financieros
//     están dispersos o ausentes. El servicio de siniestros no puede
//     construirse sin conocer la dirección del backend.
//
//   CRITERIO DE ACEPTACIÓN:
//     - Los tokens deben quedar disponibles para toda la aplicación.
//     - El proveedor de cada token debe entregar un objeto INMUTABLE
//       fuertemente tipado (usa las interfaces de
//       features/siniestros/tokens/insurtech-config.token.ts).
//     - En el servicio siniestros-api.service.ts NO debe aparecer
//       ninguna URL escrita literalmente.
//
//   REFLEXIÓN DE DISEÑO:
//     ¿Por qué conviene un InjectionToken y no una constante exportada?
//     ¿Qué gana la aplicación al poder sobrescribir estos valores por
//     ambiente o por prueba unitaria?
// ==================================================================
import { NgModule } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";
import { HttpClientModule } from "@angular/common/http";
import { AppComponent } from "./app.component";
import { SiniestrosModule } from "./features/siniestros/siniestros.module";
import {
  API_ENDPOINT_CONFIG,
  CONFIG_FINANCIERA,
} from "./features/siniestros/tokens/insurtech-config.token";

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, HttpClientModule, SiniestrosModule],
  providers: [
    {
      provide: API_ENDPOINT_CONFIG,
      useValue: Object.freeze({
        auth: "http://localhost:3000/auth",
        siniestros: "http://localhost:3000/siniestros",
        liquidacion: "http://localhost:3000/liquidacion",
      }),
    },
    {
      provide: CONFIG_FINANCIERA,
      useValue: Object.freeze({
        montoCriticoCop: 5000000,
        topeCobertura: 0.9,
        tasaDeducible: 10,
        minimoLiquidable: 500000,
      }),
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
