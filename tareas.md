# SeguriTech Siniestros — Lista de Tareas (tareas.md)

> **Curso**: Arquitectura Frontend con Angular (Nivel 2) — Integración Empresarial
> **Proyecto**: Plataforma de Liquidación e Inspección Técnica de Siniestros (SPA Insurtech)
> **Duración estimada**: 4 a 6 horas
> **Ruta de trabajo**: `practica/src/app/features/siniestros/`

Este archivo es tu guía de orientación. Cada fase te dice **qué vas a construir**, **para qué sirve en el sistema** (en términos generales) y **qué debe cumplir** para darla por terminada. Trabaja de la mano con los `TODO (FASE n)` que encuentras en el código de la práctica.

---

## Cómo usar este documento

1. Resuelve las fases **en orden**: 1 → 2 → 3 → 4 (cada fase depende de la anterior).
2. En cada fase lee primero la sección **"Para qué sirve en el sistema"**: ahí entenderás el **propósito** de lo que vas a crear, no el "cómo".
3. Abre los archivos indicados y localiza los `TODO (FASE n)`.
4. Al terminar, verifica los **criterios de aceptación**.
5. Justifica cada **decisión de diseño**: en la socialización final deberás defenderla ante el grupo.

---

## Fase 1 — Contratos de configuración con InjectionToken y @Inject

### Para qué sirve en el sistema (en términos generales)

Imagina que SeguriTech tiene **tres servicios backend** (autenticación, siniestros y liquidaciones) y varias reglas financieras (umbral de riesgo, deducible, cobertura). En una app Angular, cuando un servicio necesita saber **dónde está el backend** o **cuánto es el umbral crítico**, tiene dos opciones:

- **Mala opción**: escribir el valor literal dentro de cada archivo (hardcoding). Si el backend cambia de dirección, toca buscar en 20 archivos.
- **Buena opción**: definir un "contrato" (una cajita etiquetada y tipada) y que cada servicio **pida** ese contrato por inyección. Angular se encarga de entregárselo.

**InjectionToken** es exactamente esa cajita: un token que representa un **valor de configuración** dentro del sistema de inyección de dependencias de Angular. Lo vas a usar para:

- Centralizar las URLs y los umbrales en un único lugar.
- Poder **cambiar los valores por ambiente** (desarrollo, producción) y **reemplazarlos en pruebas** (mocks) sin tocar la lógica de negocio.
- Que **TypeScript valide** que siempre uso la configuración con la forma correcta (por ejemplo, evitar escribir `montoCriticoCop` donde el contrato dice `topeCobertura`).

Tu tarea: crear esos contratos, registrarlos en el `AppModule` (Root Injector) y hacer que los servicios los **consuman por inyección** en lugar de importar constantes o escribir valores sueltos.

### Qué debes construir (piezas y su propósito)

| Pieza que vas a crear | Para qué sirve en el sistema |
| --- | --- |
| `InjectionToken` de endpoints (`API_ENDPOINT_CONFIG`) | Representa "la dirección de cada microservicio". El servicio de siniestros lo pide por inyección y así nunca escribe `http://...` en su cuerpo. |
| `InjectionToken` financiero (`CONFIG_FINANCIERA`) | Representa "las reglas de dinero": umbral crítico, cobertura, deducible. La directiva de la Fase 3 y el servicio de la Fase 2 lo consultan para decidir sin números mágicos. |
| Consumo con `@Inject()` en los servicios | Es la forma de pedirle a Angular "dame la configuración de ese token". Sin esto, el inyector no sabe qué entregar. |
| Extraer `datos` del envoltorio de la API | El backend de SeguriTech responde siempre `{ exito, mensaje, datos, codigoHttp }`. Tu servicio debe entregar al componente **solo el arreglo** (`datos`), porque la plantilla necesita un `Array` para iterar (si recibe el objeto completo, Angular lanza el error *"NgFor only supports binding to Iterables such as Arrays"*). |

### Archivos involucrados (ruta de la práctica)

| Archivo | Qué se resuelve ahí |
| --- | --- |
| `features/siniestros/tokens/insurtech-config.token.ts` | Declarar y exportar los dos `InjectionToken` tipados. |
| `app/app.module.ts` | Proveer los valores en el `providers` del módulo raíz. |
| `features/siniestros/services/siniestros-api.service.ts` | Inyectar `API_ENDPOINT_CONFIG`, usarlo en los GET y extraer `datos` del envoltorio. |
| `features/siniestros/services/liquidacion-calculador.service.ts` | Inyectar `CONFIG_FINANCIERA` (preparación para la Fase 2). |

### Criterios de aceptación (verificables)

- [ ] Los tokens quedan **exportados** y disponibles para inyección en toda la app.
- [ ] Al inyectar el token, TypeScript conoce la **forma exacta** del objeto (autocompletado y validación).
- [ ] **Ninguna URL aparece escrita** dentro de `siniestros-api.service.ts` (ni en ningún otro servicio).
- [ ] El umbral crítico ($5.000.000), tope de cobertura, tasa de deducible y mínimo liquidable quedan definidos **en un único lugar**.
- [ ] `obtenerSiniestros()` entrega `Siniestro[]` (no el objeto envoltorio) para que `*ngFor` funcione.
- [ ] La app compila y el listado de siniestros carga correctamente contra el servidor mock (`http://localhost:3000`).

### Decisiones de diseño que debes justificar

- ¿Por qué `InjectionToken` y no una constante exportada e importada directamente?
- ¿Qué diferencia hay entre proveer el token en `AppModule` con `useValue` y declararlo con `providedIn: 'root'` + `factory`? ¿Cuándo elegirías cada uno?
- ¿Por qué conviene extraer `datos` del envoltorio **dentro del servicio** y no en el componente?

### Resultado esperado

El módulo de siniestros se comunica con el backend **sin que ningún servicio conozca direcciones literales**. Si mañana el gateway cambia, solo se toca un archivo.

---

## Fase 2 — Servicio de liquidación aislado por instancia (Element Injector)

### Para qué sirve en el sistema (en términos generales)

En Angular, los servicios no viven "en el aire": viven dentro de una **jerarquía de inyectores**. Según **dónde** registres un servicio, este tendrá un ciclo de vida distinto:

- **Root Injector** (`providedIn: 'root'`) → una sola instancia para toda la app (singleton global). Se usa para configuraciones y servicios compartidos.
- **Module Injector** (`providers` de un `@NgModule`) → una instancia por módulo.
- **Element/Component Injector** (`providers` del `@Component`) → **una instancia por cada componente creado**.

¿Por qué importa esto en SeguriTech? El gestor abre **varios reportes de liquidación "en caliente"** (borradores temporales). Si el servicio de cálculo viviera en el Root Injector, todos los reportes compartirían **el mismo objeto en memoria**: el valor que calcula un reporte aparecería en otro. Eso ya pasó en producción y costó una re-liquidación manual de 14 pólizas.

Tu tarea: implementar el servicio de cálculo y registrarlo en el **`providers` del componente**, para que **cada instancia del componente tenga su propia copia** del servicio. Así el estado temporal de un reporte vive y muere con su componente, sin contaminar a los demás.

### Qué debes construir (piezas y su propósito)

| Pieza que vas a crear | Para qué sirve en el sistema |
| --- | --- |
| Método `calcularLiquidacion(siniestro)` | Produce el valor temporal que verá el gestor. Usa la configuración financiera inyectada (Fase 1) para derivar monto liquidable, deducible y valor final. |
| Estado interno `ultimoResultadoCalculado` | Guarda el borrador del cálculo actual. Es **efímero**: debe desaparecer cuando el reporte se cierra. |
| Método `obtenerUltimaLiquidacion()` | Permite auditar el último cálculo. Debe devolver una **copia**, para que nadie mute el estado interno por accidente. |
| `providers: [LiquidacionCalculadorService]` en el `@Component` | La clave de todo: hace que cada instancia del componente cree **su propia instancia** del servicio (Element Injector). |

### Archivos involucrados (ruta de la práctica)

| Archivo | Qué se resuelve ahí |
| --- | --- |
| `features/siniestros/services/liquidacion-calculador.service.ts` | Implementar `calcularLiquidacion`, `obtenerUltimaLiquidacion` y `limpiarEstado`. Inyectar `CONFIG_FINANCIERA`. |
| `features/siniestros/components/evaluacion-danios/evaluacion-danios.component.ts` | Agregar `providers: [LiquidacionCalculadorService]` al decorador `@Component`. |

### Criterios de aceptación (verificables)

- [ ] `calcularLiquidacion` usa `topeCobertura`, `tasaDeducible` y `minimoLiquidable` inyectados (sin números literales en el cuerpo del método).
- [ ] `obtenerUltimaLiquidacion` devuelve una **copia** y no la referencia interna.
- [ ] El servicio **NO** está en el Root Injector: no usa `providedIn: 'root'`; se provee en el `@Component`.
- [ ] Verificación manual: al calcular una liquidación, cerrar el componente y volver a abrirlo, el estado anterior ya no existe.
- [ ] Al crear **dos instancias** del servicio, una no conoce el estado de la otra (puedes validarlo con una prueba unitaria).

### Decisiones de diseño que debes justificar

- ¿Por qué el `@Injectable()` de este servicio no declara `providedIn: 'root'`?
- ¿Qué ocurre con la instancia del servicio cuando el componente que la creó se destruye? ¿Por qué eso es una ventaja para un estado efímero?
- ¿En qué casos querrías, en cambio, un singleton global para un servicio de cálculo?

### Resultado esperado

Cada reporte de liquidación vive en su propia burbuja de memoria: **cero interferencia** entre pestañas o instancias.

---

## Fase 3 — Directiva personalizada `[appResaltarRiesgo]` (Renderer2 y @HostListener)

### Para qué sirve en el sistema (en términos generales)

Una **directiva de atributo** es una pieza de Angular que se "pega" a un elemento del HTML y le agrega comportamiento. En SeguriTech necesitamos una regla visual: **todo siniestro crítico debe resaltarse solo**, sin que cada fila de la tabla implemente su propia lógica. La directiva encapsula esa lógica y la hace **reutilizable** en cualquier elemento.

Dos conceptos clave que vas a usar:

- **`ElementRef` + `Renderer2`**: `Renderer2` es el "brazo seguro" de Angular para tocar el DOM. En lugar de escribir `elemento.style.color = rojo` directamente (frágil y acoplado al navegador), usas `renderer.addClass(...)` / `renderer.removeClass(...)`. Esto funciona igual en navegador, en Angular Universal (SSR) y en Web Workers, y es la práctica profesional recomendada.
- **`@HostListener`**: es la forma de "escuchar eventos del elemento al que está pegada la directiva". Angular se encarga de **crear y limpiar** el listener automáticamente; tú no gestionas `addEventListener`/`removeEventListener` a mano (evita fugas de memoria).

La regla de negocio 1 de SeguriTech: resaltar cuando el monto supera el umbral **O** la clasificación es `ALTO`. Además, al enfocar o pasar el puntero sobre una fila en riesgo, el resaltado debe **intensificarse** (accesibilidad).

### Qué debes construir (piezas y su propósito)

| Pieza que vas a crear | Para qué sirve en el sistema |
| --- | --- |
| Directiva `ResaltarRiesgoDirective` seleccionada por `[appResaltarRiesgo]` | La "cajita" reutilizable que decide si un elemento se resalta y controla el énfasis con foco/puntero. |
| Inputs (`appResaltarRiesgo` y `appClasificacionRiesgo`) | Permiten que **cada fila** le diga a la directiva "mi monto es X y mi riesgo es Y". Sin inputs, la directiva no tendría datos para decidir. |
| Uso de `Renderer2` para agregar/remover clases | Manipulación segura del DOM: la directiva solo alterna clases CSS; los estilos viven en `src/styles.css`. |
| `@HostListener('focus')`, `('blur')`, `('pointerenter')`, `('pointerleave')` | Reaccionan al teclado (accesibilidad) y al puntero, intensificando o apagando el énfasis **solo en filas en riesgo**. |
| Clases CSS `resaltado-riesgo` y `resaltado-riesgo-enfocado` en `src/styles.css` | Definen el "cómo se ve" el resaltado (color, borde, sombra) de forma accesible (no solo color). |

### Archivos involucrados (ruta de la práctica)

| Archivo | Qué se resuelve ahí |
| --- | --- |
| `features/siniestros/directives/resaltar-riesgo.directive.ts` | Lógica completa de la directiva. |
| `features/siniestros/components/evaluacion-danios/evaluacion-danios.component.html` | Aplicar la directiva en cada fila del `*ngFor`. |
| `src/styles.css` | Definir las clases de resaltado activas. |

### Criterios de aceptación (verificables)

- [ ] Una fila cuyo `montoEstimado > umbral` **o** cuya `clasificacionRiesgo === 'ALTO'` queda resaltada de inmediato.
- [ ] Una fila segura (monto bajo y riesgo no ALTO) **no** se resalta.
- [ ] Al enfocar o sobrevolar una fila en riesgo, el resaltado se intensifica; al salir, vuelve a su estado base.
- [ ] En el código de la directiva **no aparece** `nativeElement.style` (solo `Renderer2`).
- [ ] `ng test --include=**/siniestros/**` pasa las pruebas unitarias de la directiva (agrega las tuyas si hace falta).
- [ ] El resaltado es perceptible sin depender solo del color (usa borde, sombra o icono además del fondo).

### Decisiones de diseño que debes justificar

- ¿Por qué `Renderer2` en lugar de manipular `nativeElement.style` directamente?
- ¿Qué ventaja tiene que Angular gestione los listeners con `@HostListener` en lugar de `addEventListener`/`removeEventListener` manuales?
- ¿Por qué la directiva recibe monto y clasificación por separado si la regla es una sola condición compuesta? ¿Cuándo convendría un solo input con el objeto `Siniestro`?

### Resultado esperado

En pantalla, las filas críticas se distinguen a primera vista y responden al foco/puntero, cumpliendo la regla 1 auditada por la mesa de control.

---

## Fase 4 — Optimización del listado con `trackBy`

### Para qué sirve en el sistema (en términos generales)

Cuando Angular renderiza una lista con `*ngFor`, necesita saber **qué registros ya estaban en pantalla** y cuáles son nuevos. Sin ayuda, Angular compara por **identidad de objeto**: cada vez que el arreglo cambia (aunque sea un solo registro), cree que **todos** los elementos son nuevos y **destruye y recrea todas las filas del DOM**. Con un listado de 2.000+ siniestros que se actualiza cada pocos segundos, el navegador se congela.

**`trackBy`** le dice a Angular: "usa esta **llave estable** (el `id` del registro) para reconocer los elementos". Si el `id` ya existe, Angular **reutiliza el nodo** y solo actualiza los valores que cambiaron. Resultado: la tabla no parpadea, el navegador respira y las actualizaciones en tiempo real son fluidas.

### Qué debes construir (piezas y su propósito)

| Pieza que vas a crear | Para qué sirve en el sistema |
| --- | --- |
| Función `rastrearPorId(_indice, siniestro)` en el `.ts` del componente | Devuelve la **identidad única** de cada siniestro. Angular la consulta en cada cambio de la lista para decidir si reutiliza el nodo o crea uno nuevo. |
| `trackBy: rastrearPorId` en el `*ngFor` del HTML | Le dice a Angular "no uses la identidad del objeto, usa mi función". Sin esta línea, `rastrearPorId` no se usa. |
| Entender por qué la identidad debe ser el `id` y no el `índice` | El índice es posicional: si un siniestro cambia de posición, Angular con índices lo trataría como nuevo. Con `id`, el elemento se **mueve** sin destruirse. |

### Archivos involucrados (ruta de la práctica)

| Archivo | Qué se resuelve ahí |
| --- | --- |
| `features/siniestros/components/evaluacion-danios/evaluacion-danios.component.ts` | Implementar `rastrearPorId`. |
| `features/siniestros/components/evaluacion-danios/evaluacion-danios.component.html` | Agregar `trackBy: rastrearPorId` al `*ngFor`. |

### Criterios de aceptación (verificables)

- [ ] `rastrearPorId` devuelve el `id` del siniestro (no el índice).
- [ ] La plantilla usa `trackBy: rastrearPorId` en el `*ngFor`.
- [ ] Verificación manual (DevTools → Elements): al presionar varias veces "Simular actualización en tiempo real", los **mismos nodos** de fila permanecen en el DOM; solo cambia su contenido.
- [ ] Sin tocar la lógica de negocio, el listado mantiene el estado visual (por ejemplo, una fila resaltada por la directiva sigue resaltada tras las mutaciones).

### Decisiones de diseño que debes justificar

- ¿Qué le devuelve tu función a Angular para que pueda decidir si un nodo se reutiliza?
- ¿Por qué devolver el `id` y no el índice del arreglo? (Pista: ¿qué pasa cuando se reordenan o eliminan elementos?)
- ¿Cuándo usarías una **llave compuesta** (por ejemplo `poliza + tipo`) en lugar de solo `id`?

### Resultado esperado

El listado responde a las actualizaciones en tiempo real **sin repintar el DOM completo**: el navegador del gestor de campo deja de congelarse.

---

## Verificación final del taller

Antes de entregar, asegúrate de que:

- [ ] `practica` compila sin errores: `ng serve --port 4200`.
- [ ] `ng test --include=**/siniestros/**` corre sin fallos (las pruebas que definiste para directiva y servicio pasan).
- [ ] Las cuatro reglas de negocio se evidencian en pantalla:
  1. Fila crítica resaltada y con énfasis al enfocar/puntero (**Fase 3**).
  2. La tabla no repinta sus nodos al simular actualizaciones (**Fase 4**).
  3. Ningún servicio contiene URLs literales; la app carga desde el mock (**Fase 1**).
  4. Dos reportes de liquidación no comparten valores (**Fase 2**).
- [ ] Puedes justificar cada **decisión de diseño** de las fases 1 a 4.

> **Nota**: Si el resultado de tu práctica es equivalente al esperado pero con una implementación distinta (por ejemplo, una llave compuesta en lugar de solo `id`), documenta tu razonamiento: en esta clase se evalúa la **decisión**, no solo el código.