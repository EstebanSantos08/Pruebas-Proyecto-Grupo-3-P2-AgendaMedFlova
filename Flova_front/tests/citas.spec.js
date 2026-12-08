import { test, expect } from '@playwright/test';

// Función auxiliar para autenticación de paciente
async function loginPaciente(page) {
  const usuarioPaciente = {
    id: 2,
    cedula: '1234567890',
    username: '1234567890',
    nombreCompleto: 'Juan Pérez García',
    email: 'juan.perez@email.com',
    telefono: '0987654321',
    tipoSeguro: 'iess',
    rol: 'paciente',
    activo: true,
  };

  await page.route('**/api/auth/login', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        message: 'Inicio de sesión exitoso',
        token: 'token-demo-paciente',
        usuario: usuarioPaciente,
      }),
    });
  });

  await page.route('**/api/auth/perfil', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(usuarioPaciente),
    });
  });

  await page.route('**/api/citas', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    } else {
      await route.continue();
    }
  });

  await page.goto('/login');
  await page.getByLabel('Cédula').fill('1234567890');
  await page.getByLabel('Contraseña').fill('password123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.getByRole('heading', { name: 'Mis citas' })).toBeVisible();
}

// Prueba 4: Comprobar la validación cuando se intenta agendar una cita vacía
test('no debe agendar una cita con campos vacíos', async ({ page }) => {
  await loginPaciente(page);
  await page.goto('/paciente/agendar');

  await page.getByRole('button', { name: 'Agendar cita' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'Todos los campos son obligatorios para agendar la cita.'
  );
});

// Prueba 5: Comprobar que se puede agendar una cita correctamente
test('debe permitir agendar una cita correctamente', async ({ page }) => {
  await page.route('**/api/terapias*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 1,
          nombre: 'Fisioterapia Deportiva',
          descripcion: 'Recuperación muscular',
          especialidad: 'Fisioterapia',
          duracion: 60,
          precio: 45,
          imagen: null,
          activa: true,
        },
      ]),
    });
  });

  await page.route('**/api/medicos*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 1,
          usuarioId: 5,
          nombreCompleto: 'Dr. Carlos Mendoza Silva',
          cedula: '1111111111',
          email: 'carlos@flova.com',
          telefono: '0991111111',
          especialidad: 'Fisioterapia',
          numeroLicencia: 'MED-FIS-001',
          calificacion: 4.8,
          pacientesAtendidos: 245,
          horarioAtencion: [],
        },
      ]),
    });
  });

  await page.route('**/api/citas/horarios-disponibles*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        { fecha: '2026-12-20', hora: '09:00', disponible: true, medicoId: 1 },
      ]),
    });
  });

  await loginPaciente(page);

  await page.route('**/api/citas', async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Cita creada exitosamente',
          cita: { id: 10 },
        }),
      });
    } else {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    }
  });

  await page.goto('/paciente/agendar');

  await page.getByLabel('Terapia').selectOption('1');
  await page.getByLabel('Médico').selectOption('1');
  await page.getByLabel('Fecha').fill('2026-12-20');
  await page.getByLabel('Hora').selectOption('09:00');
  await page.getByLabel('Síntomas').fill('Dolor lumbar persistente desde hace tres días.');

  await page.getByRole('button', { name: 'Agendar cita' }).click();

  await expect(page.locator('#cita-mensaje')).toHaveText('Cita agendada correctamente.');
});
