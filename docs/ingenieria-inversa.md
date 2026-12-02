# Ingeniería inversa: YNAB

**Referencia:** [ynab.com](https://www.ynab.com/) y [Features](https://www.ynab.com/features)<br>
**Fecha de observación:** 2026-12-01<br>
**Método:** navegación pública en Chrome, capturas de pantalla a 375 × 812 y 1280 × 900, DOM/viewport y Resource Timing desde DevTools del navegador, y Lighthouse 13.6.0 en modo móvil. No se inició sesión, ni se abrieron pantallas de registro, pago o datos privados.

**Video comparativo:** [Descargar MP4 de 2 minutos](https://raw.githubusercontent.com/Gerar212/AuraFinal.C.A/gerar212-sprint-1-reverse-engineering/docs/video-comparativo.mp4). Incluye las vistas del prototipo y el puntaje de Lighthouse antes y después. GitHub descarga el archivo; ábrelo con un reproductor compatible con MP4.

## Evidencia visual

Capturas originales, guardadas directamente desde Chrome sin descargar ni reutilizar recursos del sitio en el prototipo:

| Vista observada | Teléfono (375 × 812) | Escritorio (1280 × 900) |
|---|---|---|
| Página de inicio | ![YNAB en móvil](capturas/ynab-original-mobile.png) | ![YNAB en escritorio](capturas/ynab-original-desktop.png) |
| Características | ![Características de YNAB en móvil](capturas/ynab-features-mobile.png) | ![Características de YNAB en escritorio](capturas/ynab-features-desktop.png) |

## Hallazgos

1. **Jerarquía de la página de inicio.** Una franja promocional precede la navegación; el primer bloque combina una promesa financiera, una llamada a la acción y una ilustración del producto. Más abajo aparecen prueba social, resultados, testimonios, explicación del método, beneficios y pie de página. Se ve en las dos capturas de inicio.
2. **Navegación adaptable.** En el escritorio se muestran enlaces de navegación y acciones en una barra horizontal. En la vista móvil observada, la navegación se contrae a un control «menu»; el snapshot de accesibilidad lo expone como botón.
3. **Composición del hero.** En escritorio, texto y llamada a la acción comparten el espacio con una ilustración de la aplicación móvil. A 375 px el contenido se apila y `document.documentElement.scrollWidth` coincide con el viewport; no se observó desbordamiento horizontal en la captura DevTools. El aviso de cookies sí cubre parte de la ilustración en la zona inferior.
4. **Paleta y tipografía.** Predominan índigo/violeta y azul oscuro; el CTA usa verde lima, con blanco y crema como fondos de contraste. Se observan sans serif redondeadas en titulares y textos, con titulares grandes y copy breve.
5. **Llamadas a la acción repetidas.** «Start Your Free Trial» y «Start Today» aparecen en varios bloques y apuntan a `/signup`. Se estudió el patrón de conversión, pero no se recreó el registro ni su destino.
6. **Prueba social visible.** La página combina reseñas y reconocimientos de terceros con métricas de encuestas sobre estrés, ahorro y recomendaciones; estas afirmaciones se presentan como contenido de YNAB, no como datos verificados de forma independiente.
7. **Beneficios organizados por intención.** El inicio separa objetivos del usuario —organizar finanzas, reducir estrés, pagar deudas y ahorrar— en bloques escaneables, en lugar de explicar primero detalles técnicos.
8. **Detalle de producto en Features.** La página pública destaca importación bancaria, sincronización entre dispositivos, objetivos, préstamos y reportes. La implementación propia se limita a prototipos locales; no afirma conectar bancos ni replicar capacidades no observadas.
9. **Consentimiento persistente/overlay.** Se observó un aviso inferior de cookies con botones «OK» y «Cookie Settings», que cubre parte de la ilustración y del contenido en móvil. El prototipo no carga analítica ni terceros, por lo que omite el overlay y deja una nota de privacidad en el pie.
10. **Carga y estructura de recursos.** En la visita completa al inicio, Resource Timing registró 55 recursos `script`, 16 `css`, 24 `img`, 87 `fetch`, 15 `xmlhttprequest`, 2 `iframe` y 11 `beacon`; el total transferido observado fue 277,849 bytes. Son lecturas de una sesión y pueden variar por caché, lazy loading, consentimiento y red.
11. **Estado de interfaz.** El aviso promocional superior tiene un control de cierre; la navegación móvil está contraída inicialmente y el aviso de cookies presenta acciones explícitas. El contenido del menú se ofrece como enlaces a páginas informativas y de producto.
12. **Semántica de encabezados.** Lighthouse señaló que los encabezados de Features no siguen siempre un orden descendente. El prototipo usa un solo `h1` por vista y jerarquía secuencial para facilitar navegación asistida.

## Lighthouse: antes y después

**Antes (sitio de referencia):** Lighthouse 13.6.0, móvil, URL `https://www.ynab.com/features`, viewport emulado de 412 × 823. La URL final coincide con la solicitada.

| Categoría | Antes: YNAB Features, móvil | Después: prototipo, móvil | Después: prototipo, escritorio |
|---|---:|---:|---:|
| Rendimiento | 34 | 100 | 100 |
| Accesibilidad | 99 | 100 | 100 |
| Buenas prácticas | 73 | 100 | 100 |
| SEO | 100 | 100 | 100 |

Hallazgos ponderados en la ejecución de referencia: LCP 8.5 s, TBT 5,250 ms, FCP 3.1 s, orden de encabezados no secuencial, 23 cookies de terceros y errores registrados en consola/Issues. Los valores de rendimiento son sensibles a la red y no garantizan repetirse en otra ejecución. En la ejecución más reciente, el prototipo obtuvo LCP 0.908 s y TBT 0 ms en móvil; escritorio obtuvo LCP 0.314 s y TBT 0 ms.

**Después (prototipo propio):** URL local `http://127.0.0.1:8765/`, Lighthouse 13.6.0. El preset móvil emuló 412 × 823; el preset de escritorio emuló 1350 × 940. Las capturas manuales y la verificación de layout cubren 375 × 812 y 1280 × 900, respectivamente.

**Límite de comparabilidad:** una auditoría directa de la página de inicio terminó navegando a `/signup`, fuera del alcance permitido; no se presenta su puntuación como la del inicio. La ejecución de escritorio de referencia terminó con `NO_NAVSTART`. Los valores «antes» corresponden a Features y los «después» al inicio del prototipo; son una comparación indicativa entre páginas/entornos distintos, no una comparación idéntica de ruta. No se inventan puntajes faltantes.

## Cambios correctivos aplicados en `clon/`

- Interfaz sin solicitudes externas, trackers ni cookies de terceros; al no usar analítica externa no necesita un overlay de consentimiento que tape la ilustración.
- Estructura semántica con encabezados en orden, controles con etiquetas y navegación completa por teclado.
- Código ligero y recursos propios para reducir bloqueo de JavaScript y demoras de renderizado.

El prototipo utiliza marca, paleta, textos, SVG e ilustraciones originales de **Gerardo Economia C.A.**; no reutiliza recursos del sitio de referencia.

## Capturas del prototipo

Cada pantalla se verificó a 375 × 812 y 1280 × 900. En las seis capturas, `scrollWidth` no supera el ancho del viewport.

| Pantalla | Móvil (375 × 812) | Escritorio (1280 × 900) |
|---|---|---|
| Inicio | [Captura](capturas/prototipo-inicio-mobile.png) | [Captura](capturas/prototipo-inicio-desktop.png) |
| Presupuesto | [Captura](capturas/prototipo-presupuesto-mobile.png) | [Captura](capturas/prototipo-presupuesto-desktop.png) |
| Metas | [Captura](capturas/prototipo-metas-mobile.png) | [Captura](capturas/prototipo-metas-desktop.png) |
