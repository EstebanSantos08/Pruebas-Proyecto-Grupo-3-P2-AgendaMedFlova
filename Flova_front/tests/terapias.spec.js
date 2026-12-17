import { test, expect } from '@playwright/test';

// Función auxiliar para autenticación de administrador
async function loginAdmin(page) {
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
        terapias: { total: 6, activas: 6 },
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

  await page.goto('/login');
  await page.getByLabel('Cédula').fill('admin');
  await page.getByLabel('Contraseña').fill('admin123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.getByRole('heading', { name: 'Panel de Administración' })).toBeVisible();
}

// Prueba 6: Comprobar la validación cuando se intenta crear una terapia vacía
test('no debe registrar una terapia vacía', async ({ page }) => {
  await page.route('**/api/terapias*', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });

  await loginAdmin(page);
  await page.goto('/admin/terapias');

  await page.getByRole('button', { name: 'Agregar terapia' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'El nombre y la descripción de la terapia son obligatorios.'
  );
});

// Prueba 7: Comprobar que se puede crear una terapia correctamente
test('debe permitir crear una terapia correctamente', async ({ page }) => {
  const terapias = [];

  await page.route('**/api/terapias*', async (route) => {
    if (route.request().method() === 'POST') {
      const nueva = {
        id: 99,
        nombre: 'Terapia de Prueba',
        descripcion: 'Descripción de prueba',
        especialidad: 'Fisioterapia',
        duracion: 45,
        precio: 35,
        imagen: null,
        activa: true,
      };
      terapias.push(nueva);
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Terapia creada exitosamente', terapia: nueva }),
      });
    } else {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(terapias) });
    }
  });

  await loginAdmin(page);
  await page.goto('/admin/terapias');

  await page.getByLabel('Nombre de la terapia').fill('Terapia de Prueba');
  await page.getByLabel('Descripción').fill('Descripción de prueba');
  await page.getByRole('button', { name: 'Agregar terapia' }).click();

  await expect(page.locator('#terapia-mensaje')).toHaveText('Terapia registrada correctamente.');
  await expect(page.getByText('Terapia de Prueba')).toBeVisible();
});

// Prueba 8: Eliminar una terapia correctamente
test('debe permitir eliminar una terapia correctamente', async ({ page }) => {
  let terapias = [];
  let siguienteId = 100;

  await page.route('**/api/terapias**', async (route) => {
    const metodo = route.request().method();
    const url = new URL(route.request().url());

    if (metodo === 'POST') {
      const payload = route.request().postDataJSON();
      const nueva = {
        id: siguienteId++,
        nombre: payload.nombre,
        descripcion: payload.descripcion,
        especialidad: payload.especialidad,
        duracion: payload.duracion,
        precio: payload.precio,
        imagen: null,
        activa: true,
      };
      terapias.push(nueva);
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Terapia creada exitosamente', terapia: nueva }),
      });
      return;
    }

    if (metodo === 'DELETE') {
      const id = Number(url.pathname.split('/').pop());
      terapias = terapias.filter((t) => t.id !== id);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Terapia eliminada exitosamente' }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(terapias),
    });
  });

  await loginAdmin(page);
  await page.goto('/admin/terapias');

  await page.getByLabel('Nombre de la terapia').fill('Terapia para eliminar');
  await page.getByLabel('Descripción').fill('Descripción temporal');
  await page.getByRole('button', { name: 'Agregar terapia' }).click();

  await expect(page.getByText('Terapia para eliminar')).toBeVisible();

  await page.getByRole('button', { name: 'Eliminar Terapia para eliminar' }).click();

  await expect(page.getByText('Terapia para eliminar')).not.toBeVisible();
});
