// ==================================================================
// Módulo de la feature Siniestros (Práctica)
// ==================================================================
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { EvaluacionDaniosComponent } from './components/evaluacion-danios/evaluacion-danios.component';
import { ResaltarRiesgoDirective } from './directives/resaltar-riesgo.directive';
import { SiniestrosApiService } from './services/siniestros-api.service';

@NgModule({
  declarations: [
    EvaluacionDaniosComponent,
    ResaltarRiesgoDirective
  ],
  imports: [
    CommonModule,
    HttpClientModule
  ],
  exports: [
    EvaluacionDaniosComponent,
    ResaltarRiesgoDirective
  ],
  providers: [SiniestrosApiService]
})
export class SiniestrosModule { }