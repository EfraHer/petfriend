import { expect, type Page, test } from "@playwright/test";

// Cuentas de demostración creadas por scripts/seed.ts
const PASSWORD = "petfriend-demo";

async function login(page: Page, account: string) {
  await page.goto("/ingresar");
  await page.getByLabel("Correo").fill(`${account}@petfriend.test`);
  await page.getByLabel("Contraseña").fill(PASSWORD);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
}

test("el menú sigue fijo y lleva a cada sección", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Principal" });
  for (const [link, heading] of [
    ["Quiénes somos", "Quiénes somos"],
    ["Qué hacemos", "Qué hacemos"],
    ["Cuidados", "Cuidados para cada mascota"],
    ["Agenda tu cita", "Agenda tu cita"],
  ] as const) {
    await menu.getByRole("link", { name: link }).click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeInViewport();
    await expect(menu).toBeInViewport();
  }
});

test("una persona nueva crea cuenta, registra a su mascota y agenda", async ({ page }) => {
  await page.goto("/");
  await page.locator("#agenda").getByRole("link", { name: "Crear cuenta" }).click();
  await page.getByLabel("Nombre completo").fill("Pablo Núñez");
  await page.getByLabel("Correo").fill("pablo@petfriend.test");
  await page.getByLabel("Teléfono").fill("55 5555 0177");
  await page.getByLabel("Contraseña").fill("clave-de-prueba");
  await page.getByLabel("Acepto los términos y condiciones").check();
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await page.getByRole("link", { name: "Registrar mascota" }).click();
  await page.getByLabel("Nombre").fill("Kiwi");
  await page.getByLabel("Especie").selectOption("Ave");
  await page.getByLabel("Raza").fill("Perico");
  await page.getByLabel("Pelo o plumaje").fill("Verde");
  await page.getByLabel("Tamaño").selectOption("Chico");
  await page.getByLabel("Peso en kg").fill("0.09");
  await page.getByLabel("Fecha de nacimiento").fill("2024-01-01");
  await page.getByRole("button", { name: "Registrar mascota" }).click();
  await expect(page.getByRole("heading", { name: "Kiwi" })).toBeVisible();

  await page.getByRole("link", { name: "Agendar cita" }).first().click();
  const day = page.getByLabel("Día");
  // Una semana antes del límite evita chocar con las citas de demostración.
  const date = new Date(`${await day.getAttribute("max")}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 7);
  if (date.getUTCDay() === 0) date.setUTCDate(date.getUTCDate() + 1);
  await day.fill(date.toISOString().slice(0, 10));
  await page.getByRole("radio", { name: "10:00" }).check();
  await expect(page.getByText("Costo aproximado")).toContainText("$350");
  await page.getByRole("button", { name: "Agendar cita" }).click();
  await expect(page.getByText("Por confirmar")).toBeVisible();
});

test("al confirmar la cita, el cliente ya no puede editar la ficha", async ({ page, browser }) => {
  await login(page, "cliente");
  const rocco = page.getByRole("article").filter({ hasText: "Rocco" });
  await rocco.getByRole("link", { name: "Editar ficha" }).click();
  await expect(page.getByRole("button", { name: "Guardar cambios" })).toBeVisible();

  const staff = await (await browser.newContext()).newPage();
  await login(staff, "recepcion");
  const visit = staff.getByRole("listitem").filter({ hasText: "Rocco" });
  await visit.getByRole("button", { name: "Confirmar" }).click();
  await expect(visit.getByText("Confirmada")).toBeVisible();

  // El formulario del cliente seguía abierto: el servidor también lo rechaza.
  await page.getByLabel("Peso en kg").fill("40");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText(/pide el cambio a Administración/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Guardar cambios" })).toHaveCount(0);
  await expect(page.getByText("12.5 kg")).toBeVisible();
  await staff.context().close();
});

test("Administración corrige y Dirección lo ve en el historial", async ({ page, browser }) => {
  await login(page, "admin");
  await page.getByRole("link", { name: "Luna" }).click();
  await page.getByLabel("Peso en kg").fill("4.6");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Cambios guardados.")).toBeVisible();
  await page.goto("/panel/historial");
  await expect(page).toHaveURL(/\/panel$/);

  const owner = await (await browser.newContext()).newPage();
  await login(owner, "direccion");
  await owner.getByRole("link", { name: "Historial" }).click();
  await expect(owner.getByText(/peso: 4\.2 → 4\.6/)).toBeVisible();
  await owner.context().close();
});

test("recepción registra por teléfono y la persona activa su cuenta", async ({ page, browser }) => {
  await login(page, "recepcion");
  await page.getByRole("link", { name: "Clientes" }).click();
  await page.getByLabel("Nombre completo").fill("Rosa Méndez");
  await page.getByLabel("Correo", { exact: true }).fill("rosa@petfriend.test");
  await page.getByLabel("Teléfono", { exact: false }).last().fill("5555550188");
  await page.getByRole("button", { name: "Registrar cliente" }).click();
  const code = await page.locator(".code").innerText();

  const client = await (await browser.newContext()).newPage();
  await client.goto("/activar");
  await client.getByLabel("Correo").fill("rosa@petfriend.test");
  await client.getByLabel("Código de activación").fill(code);
  await client.getByLabel("Contraseña nueva").fill("clave-de-rosa");
  await client.getByLabel("Acepto los términos y condiciones").check();
  await client.getByRole("button", { name: "Activar cuenta" }).click();
  await expect(client.getByRole("heading", { name: "Mis mascotas" })).toBeVisible();
  await client.context().close();
});

test("los términos se pueden ver y descargar, y son obligatorios", async ({ page }) => {
  await page.goto("/registro");
  await page.getByLabel("Nombre completo").fill("Sin Aceptar");
  await page.getByRole("button", { name: "Leer los términos" }).click();
  const dialog = page.getByRole("dialog", { name: "Términos y condiciones" });
  // Hay navegadores sin visor de PDF: ahí debe aparecer el aviso en lugar de un hueco vacío.
  await expect(dialog.getByTitle(/Vista previa/).or(dialog.getByText(/no muestra archivos PDF/))).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Imprimir" })).toBeVisible();
  const download = page.waitForEvent("download");
  await dialog.getByRole("link", { name: "Descargar" }).click();
  expect((await download).suggestedFilename()).toBe("terminos-y-condiciones.pdf");
  await dialog.getByRole("button", { name: "Cerrar" }).click();

  await expect(page.getByLabel("Nombre completo")).toHaveValue("Sin Aceptar");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByLabel("Acepto los términos y condiciones")).not.toBeChecked();
  await expect(page).toHaveURL(/\/registro$/);
});

test("sin sesión no hay acceso a cuentas ni horarios", async ({ page, request }) => {
  await page.goto("/panel");
  await expect(page).toHaveURL(/\/ingresar$/);
  expect((await request.get("/api/horarios?dia=2026-03-02")).status()).toBe(401);
});
