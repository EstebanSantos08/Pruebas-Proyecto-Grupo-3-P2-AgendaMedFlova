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

// Función auxiliar con estado en memoria para pruebas completas de citas
async function prepararFlujoCitasAdmin(page) {
  const usuarioAdmin = {
    id: 1,
    cedula: 'admin',
    username: 'admin',
    nombreCompleto: 'Administrador del Sistema',
    email: 'admin@flova.com',
    telefono: '0999999999',
    tipoSeguro: 'ninguno',
    rol: 'admin',
    activo: true,
  };

  const citas = [];
  let siguienteId = 1;

  await page.route('**/api/auth/login', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        message: 'Inicio de sesión exitoso',
        token: 'token-demo-admin',
        usuario: usuarioAdmin,
      }),
    });
  });

  await page.route('**/api/auth/perfil', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(usuarioAdmin),
    });
  });

  await page.route('**/api/estadisticas/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        usuarios: { total: 8, pacientes: 3, medicos: 4, admins: 1, nuevosUltimos7Dias: 8 },
        citas: { total: 0, pendientes: 0, confirmadas: 0, completadas: 0, canceladas: 0, recientes: [] },
        terapias: { total: 1, activas: 1 },
        finanzas: { ingresosEsperados: 0, ingresosCompletados: 0, ingresosPendientes: 0 },
        resumen: {
          ingresosCompletados: 0,
          ingresosConfirmados: 0,
          ingresosPendientes: 0,
          ingresosPerdidos: 0,
          ingresosTotal: 0,
          cantidadCitas: { completadas: 0, confirmadas: 0, pendientes: 0, canceladas: 0, total: 0 },
        },
        porTerapia: [],
        porMedico: [],
      }),
    });
  });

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

  await page.route('**/api/citas**', async (route) => {
    const url = new URL(route.request().url());
    const metodo = route.request().method();

    if (url.pathname.includes('/horarios-disponibles')) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { fecha: '2026-12-20', hora: '09:00', disponible: true, medicoId: 1 },
          { fecha: '2026-12-20', hora: '10:00', disponible: true, medicoId: 1 },
        ]),
      });
      return;
    }

    if (metodo === 'GET') {
      const estado = url.searchParams.get('estado');
      const resultado = estado ? citas.filter((c) => c.estado === estado) : citas;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(resultado),
      });
      return;
    }

    if (metodo === 'POST') {
      const payload = route.request().postDataJSON();
      const nuevaCita = {
        id: siguienteId++,
        pacienteId: usuarioAdmin.id,
        medicoId: payload.medicoId,
        terapiaId: payload.terapiaId,
        fecha: payload.fecha,
        hora: payload.hora,
        estado: 'pendiente',
        sintomas: payload.sintomas,
        tieneExamenes: false,
        examenes: [],
        motivoCancelacion: null,
        notasMedico: null,
        medico: {
          id: 1,
          nombreCompleto: 'Dr. Carlos Mendoza Silva',
          especialidad: 'Fisioterapia',
          numeroLicencia: 'MED-FIS-001',
          calificacion: 4.8,
        },
        terapia: {
          id: 1,
          nombre: 'Fisioterapia Deportiva',
          descripcion: 'Recuperación muscular',
          especialidad: 'Fisioterapia',
          duracion: 60,
          precio: 45,
        },
      };
      citas.push(nuevaCita);
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Cita creada exitosamente', cita: nuevaCita }),
      });
      return;
    }

    if (metodo === 'PUT') {
      const id = Number(url.pathname.split('/').pop());
      const payload = route.request().postDataJSON();
      const cita = citas.find((c) => c.id === id);
      if (cita && payload.estado) {
        cita.estado = payload.estado;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Cita actualizada exitosamente', cita }),
      });
      return;
    }

    await route.continue();
  });

  await page.goto('/login');
  await page.getByLabel('Cédula').fill('admin');
  await page.getByLabel('Contraseña').fill('admin123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.getByRole('heading', { name: 'Panel de Administración' })).toBeVisible();
}

// Prueba 6: Flujo completo de autenticación, creación y completado de cita
test('flujo completo de autenticacion y creacion de cita', async ({ page }) => {
  await prepararFlujoCitasAdmin(page);

  await page.goto('/paciente/agendar');
  await page.getByLabel('Terapia').selectOption('1');
  await page.getByLabel('Médico').selectOption('1');
  await page.getByLabel('Fecha').fill('2026-12-20');
  await page.getByLabel('Hora').selectOption('09:00');
  await page.getByLabel('Síntomas').fill('Realizar control de fisioterapia');
  await page.getByRole('button', { name: 'Agendar cita' }).click();

  await expect(page.locator('#cita-mensaje')).toHaveText('Cita agendada correctamente.');

  await page.goto('/paciente/citas');
  await expect(page.getByText('Realizar control de fisioterapia')).toBeVisible();

  await page.getByRole('button', { name: 'Completar Realizar control de fisioterapia' }).click();

  const cita = page.getByText('Realizar control de fisioterapia').locator('..');
  await expect(cita).toHaveClass(/completed/);
});

// Prueba 7: Filtrado de citas (Pendientes, Completadas, Todas)
test('debe filtrar las citas correctamente', async ({ page }) => {
  await prepararFlujoCitasAdmin(page);

  await page.goto('/paciente/agendar');
  await page.getByLabel('Terapia').selectOption('1');
  await page.getByLabel('Médico').selectOption('1');
  await page.getByLabel('Fecha').fill('2026-12-20');
  await page.getByLabel('Hora').selectOption('09:00');
  await page.getByLabel('Síntomas').fill('Cita pendiente de control');
  await page.getByRole('button', { name: 'Agendar cita' }).click();
  await expect(page.locator('#cita-mensaje')).toHaveText('Cita agendada correctamente.');

  await page.getByLabel('Hora').selectOption('10:00');
  await page.getByLabel('Síntomas').fill('Cita completada de control');
  await page.getByRole('button', { name: 'Agendar cita' }).click();
  await expect(page.locator('#cita-mensaje')).toHaveText('Cita agendada correctamente.');

  await page.goto('/paciente/citas');
  await page.getByRole('button', { name: 'Completar Cita completada de control' }).click();
  await expect(page.getByText('Cita completada de control').locator('..')).toHaveClass(/completed/);

  await page.getByRole('button', { name: 'Pendientes' }).click();
  await expect(page.getByText('Cita pendiente de control')).toBeVisible();
  await expect(page.getByText('Cita completada de control')).not.toBeVisible();

  await page.getByRole('button', { name: 'Completadas' }).click();
  await expect(page.getByText('Cita completada de control')).toBeVisible();
  await expect(page.getByText('Cita pendiente de control')).not.toBeVisible();

  await page.getByRole('button', { name: 'Todas' }).click();
  await expect(page.getByText('Cita pendiente de control')).toBeVisible();
  await expect(page.getByText('Cita completada de control')).toBeVisible();
});
