# PRD inicial — Gerardo Economia C.A.

**Estado:** borrador para aprobación<br>
**Producto:** plataforma y aplicación de finanzas personales y presupuestos<br>
**Audiencia inicial:** personas que quieren organizar su dinero, ahorrar y pagar deudas<br>
**Referencia de experiencia:** YNAB (estudio de patrones públicos, no de su marca o recursos)

## Problema y oportunidad

Las personas suelen repartir su dinero entre gastos, ahorro y deudas sin una vista simple de lo que ya está comprometido ni de lo que todavía pueden usar. El producto debe ayudarles a asignar ingresos con intención, revisar movimientos y seguir metas sin exigir conexión bancaria para empezar.

## Propuesta de valor

Un espacio claro en español para planificar el presupuesto del período, registrar ingresos y gastos, reservar dinero para objetivos y ver avances de deuda. La primera entrega es manual y local; no promete sincronización bancaria, asesoría financiera ni resultados de ahorro.

## Objetivos y métricas iniciales

- Que una persona pueda entender el saldo disponible y las categorías presupuestadas desde una vista.
- Que pueda registrar un movimiento y ver el saldo actualizado.
- Que pueda crear una meta de ahorro o deuda y seguir su progreso.
- Validar comprensión y utilidad con pruebas de usabilidad antes de definir metas cuantitativas de negocio.

## Alcance del primer prototipo

- Inicio informativo con propuesta de valor y accesos a las pantallas funcionales.
- Resumen mensual con ingresos, asignación, disponible y movimientos de ejemplo.
- Vista de metas de ahorro/deuda y creación local de una meta.
- Registro local de ingreso/gasto, persistencia en `localStorage` del navegador y diseño adaptable.

## Fuera de alcance

- Inicio de sesión, registro, suscripción, pagos o checkout.
- Importación bancaria, credenciales financieras, sincronización entre dispositivos o transferencias.
- Recomendaciones automatizadas, asesoría financiera, inversiones, impuestos y crédito.
- Backend, colaboración entre personas, notificaciones y reportes regulatorios.

## Historias de usuario y criterios de aceptación

**H1.1 — Entender la propuesta.** Como persona que visita el producto, quiero comprender qué resuelve para decidir si explorar el presupuesto.<br>
**Aceptación:** la portada presenta beneficio, resumen del flujo y navegación a Presupuesto/Metas; los CTA no conducen a registro ni a pago.

**H1.2 — Revisar el presupuesto.** Como persona usuaria, quiero ver lo asignado, lo disponible y movimientos recientes para decidir qué puedo gastar.<br>
**Aceptación:** los importes de demostración están identificados como ejemplos; registrar un ingreso o gasto actualiza el saldo disponible; la navegación funciona con teclado y en 375 px.

**H1.3 — Seguir una meta.** Como persona usuaria, quiero ver el avance de ahorro o deuda y añadir una meta para mantener el rumbo.<br>
**Aceptación:** cada meta muestra progreso y monto objetivo; una meta nueva aparece en la vista y persiste localmente; no se envían datos a terceros.

**H0.3 — Definir el modelo de datos inicial.** Como equipo, queremos acordar entidades y relaciones básicas antes de implementar almacenamiento persistente.<br>
**Aceptación:** este documento define entidades, montos, relaciones, alcance del prototipo y preguntas pendientes; se solicita aprobación en un Issue.

## Modelo de datos inicial

Los importes se representan como enteros en unidades menores (por ejemplo, céntimos) y se asocian siempre a un código ISO 4217. No se asume una moneda, jurisdicción ni tasa de cambio. El prototipo actual usa importes ficticios en USD solo como ejemplo visual.

| Entidad | Campos iniciales | Relaciones / reglas |
|---|---|---|
| `Profile` | `id`, `display_name`, `locale`, `created_at` | Un perfil posee uno o más presupuestos. No implica autenticación en el prototipo. |
| `Budget` | `id`, `owner_id`, `name`, `period`, `currency_code`, `created_at` | Pertenece a un perfil; contiene cuentas, categorías, movimientos y metas. Moneda explícita por presupuesto. |
| `Account` | `id`, `budget_id`, `name`, `type`, `opening_balance_minor`, `currency_code`, `archived_at` | Pertenece a un presupuesto; tipos iniciales: efectivo, corriente, ahorro, crédito. |
| `Category` | `id`, `budget_id`, `name`, `assigned_minor`, `spent_minor`, `sort_order`, `archived_at` | Pertenece a un presupuesto; agrupa la asignación y el gasto de un período. |
| `Transaction` | `id`, `account_id`, `category_id`, `amount_minor`, `currency_code`, `occurred_at`, `memo`, `created_at` | Pertenece a una cuenta; el signo distingue ingreso/gasto; categoría puede ser nula para movimientos sin categorizar. |
| `Goal` | `id`, `budget_id`, `category_id`, `name`, `target_minor`, `current_minor`, `due_date`, `status` | Pertenece a un presupuesto; puede vincularse a una categoría; estado inicial: activa, pausada o completada. |

**Integridad:** cada entidad usa un identificador estable; las relaciones validan que cuenta, categoría y meta pertenezcan al mismo presupuesto. No se mezclan monedas ni se convierten importes implícitamente. Los valores de demostración del navegador no son datos financieros reales ni respaldo de seguridad.

## Preguntas para aprobación

1. ¿Se aprueba el alcance manual/local como primera versión?
2. ¿Qué países y monedas deben soportarse inicialmente? ¿Se requiere presupuesto multidivisa o solo una moneda por presupuesto?
3. ¿La conexión bancaria queda fuera del MVP hasta definir proveedor, consentimiento, seguridad y cumplimiento?
4. ¿Qué política de privacidad, retención y eliminación de datos se requiere antes de sustituir el almacenamiento local?
5. ¿El producto será individual en el MVP o necesita presupuestos compartidos desde el comienzo?

## Riesgos y supuestos

- Una demo local no resuelve autenticación, respaldo, cifrado en reposo ni sincronización.
- Importes y metas prellenados son ficticios y no deben interpretarse como consejo o promesa de resultados.
- El soporte de monedas, reglas de redondeo y tratamiento de tarjetas necesitan aprobación antes del backend.
- La referencia se usó para estudiar estructura y patrones públicos; la identidad visual y el contenido del prototipo son propios.
