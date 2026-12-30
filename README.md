# PetFriend

Sitio web de una veterinaria ficticia. Tiene una página de inicio de una sola vista y un sistema de cuentas donde los clientes registran a sus mascotas y agendan citas, y el personal las administra según su rol.

![Página de inicio de PetFriend](docs/inicio.png)

Todo corre en tu computadora: no necesita servicios externos, claves ni pagos.

## Pruébalo

Necesitas [Node.js](https://nodejs.org) 22.13 o posterior.

```bash
npm install
npm run db:seed
npm run dev
```

Abre <http://localhost:3000>. Estas cuentas de demostración usan la contraseña `petfriend-demo`:

| Correo | Rol |
| --- | --- |
| `cliente@petfriend.test` | Cliente |
| `recepcion@petfriend.test` | Recepción |
| `admin@petfriend.test` | Administración |
| `direccion@petfriend.test` | Dirección |

Para volver a los datos iniciales: `npm run db:seed -- --reset`. Esto borra la base local.

## La regla principal

El cliente puede editar la ficha de su mascota **hasta que la veterinaria confirma una cita**. Desde ese momento los datos ya fueron verificados y la ficha se bloquea. Si alguien sin permiso intenta cambiarla, el sistema le dice a quién avisar.

| Acción | Cliente | Recepción | Administración | Dirección |
| --- | :-: | :-: | :-: | :-: |
| Registrar mascotas y agendar | Las suyas | Sí | Sí | Sí |
| Editar ficha sin confirmar | Las suyas | Sí | Sí | Sí |
| Registrar clientes por teléfono | No | Sí | Sí | Sí |
| Confirmar y atender citas | No | Sí | Sí | Sí |
| **Editar ficha confirmada** | No | No | Sí | Sí |
| Cambiar precios | No | No | Sí | Sí |
| Administrar al equipo y ver el historial | No | No | No | Sí |

## Tecnologías

- **Next.js y React** para el frontend y el backend, en **TypeScript**
- **SQLite** con el módulo incluido en Node.js
- **Zod** para validar datos
- **Vitest** y **Playwright** para las pruebas
- **GitHub Actions** para integración continua

## Pruebas

| Comando | Qué revisa |
| --- | --- |
| `npm run test:unit` | Reglas puras: permisos, horarios, costos, edades |
| `npm run test:integration` | Servicios contra una base SQLite en memoria |
| `npm run test:e2e` | Recorridos completos en un navegador |
| `npm run lint` y `npm run typecheck` | Estilo y tipos |

La primera vez que corras las pruebas end-to-end, instala el navegador con `npx playwright install chromium`.

## Cambiar los términos y condiciones

Reemplaza `public/legal/terminos-y-condiciones.pdf` por el archivo nuevo, con el mismo nombre. No hay que tocar el código: la vista previa, la descarga y la impresión usan ese archivo. Cada cuenta nueva guarda la fecha en que aceptó y la huella (SHA-256) del PDF vigente.

El documento incluido es un ejemplo sin validez legal.

## Estructura

```text
src/
  app/        Rutas y páginas: inicio, acceso, mi-cuenta, panel y api
  modules/    Un módulo por tema: auth, pets, appointments, catalog, users, audit, legal
  shared/     Base de datos, formatos y componentes comunes
scripts/      Datos de demostración
tests/        unit, integration y e2e
docs/         Arquitectura y decisiones
```

Más detalle en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Límites conocidos

Es un proyecto de portafolio pensado para correr en local. Antes de publicarlo en internet harían falta límite de intentos al iniciar sesión, recuperación de contraseña y verificación de correo.

## Créditos

Fotografías de [Unsplash](https://unsplash.com), bajo la [licencia de Unsplash](https://unsplash.com/license). Código con licencia [MIT](LICENSE).
