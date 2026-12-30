# Arquitectura

PetFriend es un monolito modular: una sola aplicación, dividida por temas del negocio.

## Capas

```text
Página o formulario   src/app, componentes .tsx
        ↓
Acción de servidor    modules/*/actions.ts    lee la sesión y valida el formulario
        ↓
Servicio              modules/*/service.ts    aplica permisos y reglas, consulta la base
        ↓
Dominio               modules/*/domain.ts     tipos y funciones puras
```

- Los **servicios** reciben la base y a la persona que actúa (`Actor`). No dependen de Next.js, así que se prueban con una base en memoria.
- El **dominio** no usa la base, y el navegador puede reutilizarlo. Por eso el costo que ve el cliente se calcula con la misma función que usa el servidor.
- Las páginas ocultan lo que no corresponde al rol, pero **quien protege los datos es el servicio**. Un formulario abierto antes de la confirmación también se rechaza.

## Decisiones

**La ficha bloqueada se calcula, no se guarda.** Una mascota está bloqueada si tiene una cita confirmada o atendida. Así no existe un campo que pueda quedar desincronizado. Si se cancela su única cita confirmada, la ficha se vuelve a abrir.

**Un horario no se reserva dos veces.** Lo garantiza un índice único en la base, no solo una consulta previa.

**Horas locales de la clínica.** Las citas se guardan como `YYYY-MM-DDTHH:mm` en la hora de Ciudad de México, sin importar dónde corra el servidor.

**Dinero en centavos.** Se guarda como número entero para evitar errores de redondeo. Cada cita conserva el costo estimado del día en que se agendó.

**Sesiones en la base.** La cookie es `httpOnly` y contiene un token aleatorio; en la base solo se guarda su hash. Las contraseñas usan `scrypt`.

**Altas por teléfono.** Recepción nunca conoce la contraseña del cliente: el sistema genera un código de un solo uso para que la persona elija la suya.

**SQLite incluido en Node.js.** Quien clona el proyecto no instala ni configura una base de datos.
