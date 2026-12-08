import { test, expect } from '@playwright/test';

// Prueba 1: Verificar que la interfaz de autenticación se muestre correctamente
test('debe mostrar los elementos necesarios para iniciar sesión', async ({ page }) => {
  await page.goto('/login');

  await expect(
    page.getByRole('heading', { name: 'Iniciar sesión en Flova' })
  ).toBeVisible();

  await expect(page.getByLabel('Cédula')).toBeVisible();
  await expect(page.getByLabel('Contraseña')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible();
});

// Prueba 2: Iniciar sesión utilizando credenciales incorrectas
test('debe rechazar credenciales incorrectas', async ({ page }) => {
  await page.route('**/api/auth/login', async (route) => {
    await route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Contraseña incorrecta' }),
    });
  });

  await page.goto('/login');
  await page.getByLabel('Cédula').fill('usuarioIncorrecto');
  await page.getByLabel('Contraseña').fill('contraseñaIncorrecta');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  await expect(page.getByRole('alert')).toHaveText('Contraseña incorrecta');
  await expect(page.getByRole('heading', { name: 'Mis citas' })).not.toBeVisible();
});

// Prueba 3: Iniciar sesión utilizando credenciales correctas
test('debe permitir iniciar sesión con credenciales correctas', async ({ page }) => {
  await page.route('**/api/auth/login', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        message: 'Inicio de sesión exitoso',
        token: 'token-demo-paciente',
        usuario: {
          id: 2,
          cedula: '1234567890',
          username: '1234567890',
          nombreCompleto: 'Juan Pérez García',
          email: 'juan.perez@email.com',
          telefono: '0987654321',
          tipoSeguro: 'iess',
          rol: 'paciente',
          activo: true,
        },
      }),
    });
  });

  await page.route('**/api/citas*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  await page.goto('/login');
  await page.getByLabel('Cédula').fill('1234567890');
  await page.getByLabel('Contraseña').fill('password123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  await expect(page.getByRole('heading', { name: 'Mis citas' })).toBeVisible();
  await expect(page.getByText('Juan Pérez García')).toBeVisible();
});
