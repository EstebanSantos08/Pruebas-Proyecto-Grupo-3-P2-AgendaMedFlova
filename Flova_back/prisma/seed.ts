import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('ðŸŒ± Iniciando seed de la base de datos...\n');

  // Limpiar datos existentes
  console.log('ðŸ—‘ï¸  Limpiando datos existentes...');
  await prisma.cita.deleteMany();
  await prisma.horarioAtencion.deleteMany();
  await prisma.medico.deleteMany();
  await prisma.terapia.deleteMany();
  await prisma.usuario.deleteMany();
  console.log('âœ… Datos limpiados\n');

  // Hash de contraseÃ±as
  const passwordHash = await bcrypt.hash('password123', 10);
  const adminPasswordHash = await bcrypt.hash('admin123', 10);

  // ============================================
  // 1. CREAR USUARIOS
  // ============================================
  console.log('ðŸ‘¥ Creando usuarios...');

  // Admin
  const admin = await prisma.usuario.create({
    data: {
      cedula: 'admin',
      username: 'admin',
      password: adminPasswordHash,
      nombreCompleto: 'Administrador del Sistema',
      email: 'admin@flova.com',
      telefono: '0999999999',
      tipoSeguro: 'ninguno',
      rol: 'admin'
    }
  });
  console.log('  âœ“ Admin creado');

  // Pacientes
  const paciente1 = await prisma.usuario.create({
    data: {
      cedula: '1234567890',
      username: '1234567890',
      password: passwordHash,
      nombreCompleto: 'Juan PÃ©rez GarcÃ­a',
      email: 'juan.perez@email.com',
      telefono: '0987654321',
      tipoSeguro: 'iess',
      rol: 'paciente'
    }
  });

  const paciente2 = await prisma.usuario.create({
    data: {
      cedula: '0987654321',
      username: '0987654321',
      password: passwordHash,
      nombreCompleto: 'MarÃ­a GonzÃ¡lez LÃ³pez',
      email: 'maria.gonzalez@email.com',
      telefono: '0987654322',
      tipoSeguro: 'privado',
      rol: 'paciente'
    }
  });

  const paciente3 = await prisma.usuario.create({
    data: {
      cedula: '1122334455',
      username: '1122334455',
      password: passwordHash,
      nombreCompleto: 'Carlos RamÃ­rez Torres',
      email: 'carlos.ramirez@email.com',
      telefono: '0987654323',
      tipoSeguro: 'issfa',
      rol: 'paciente'
    }
  });

  console.log('  âœ“ 3 pacientes creados');

  // MÃ©dicos
  const medicoUser1 = await prisma.usuario.create({
    data: {
      cedula: '1111111111',
      username: '1111111111',
      password: passwordHash,
      nombreCompleto: 'Dr. Carlos Mendoza Silva',
      email: 'carlos.mendoza@flova.com',
      telefono: '0991111111',
      tipoSeguro: 'privado',
      rol: 'medico'
    }
  });

  const medicoUser2 = await prisma.usuario.create({
    data: {
      cedula: '2222222222',
      username: '2222222222',
      password: passwordHash,
      nombreCompleto: 'Dra. MarÃ­a GonzÃ¡lez Ruiz',
      email: 'maria.gonzalez.med@flova.com',
      telefono: '0992222222',
      tipoSeguro: 'privado',
      rol: 'medico'
    }
  });

  const medicoUser3 = await prisma.usuario.create({
    data: {
      cedula: '3333333333',
      username: '3333333333',
      password: passwordHash,
      nombreCompleto: 'Dr. Roberto Silva Morales',
      email: 'roberto.silva@flova.com',
      telefono: '0993333333',
      tipoSeguro: 'privado',
      rol: 'medico'
    }
  });

  const medicoUser4 = await prisma.usuario.create({
    data: {
      cedula: '4444444444',
      username: '4444444444',
      password: passwordHash,
      nombreCompleto: 'Dra. Ana MartÃ­nez Vega',
      email: 'ana.martinez@flova.com',
      telefono: '0994444444',
      tipoSeguro: 'privado',
      rol: 'medico'
    }
  });

  console.log('  âœ“ 4 mÃ©dicos creados\n');

  // ============================================
  // 2. CREAR PERFILES DE MÃ‰DICOS
  // ============================================
  console.log('ðŸ©º Creando perfiles de mÃ©dicos...');

  const medico1 = await prisma.medico.create({
    data: {
      usuarioId: medicoUser1.id,
      especialidad: 'Fisioterapia',
      numeroLicencia: 'MED-FIS-001',
      calificacion: 4.8,
      pacientesAtendidos: 245
    }
  });

  const medico2 = await prisma.medico.create({
    data: {
      usuarioId: medicoUser2.id,
      especialidad: 'Terapia Ocupacional',
      numeroLicencia: 'MED-TO-002',
      calificacion: 4.9,
      pacientesAtendidos: 189
    }
  });

  const medico3 = await prisma.medico.create({
    data: {
      usuarioId: medicoUser3.id,
      especialidad: 'PsicologÃ­a',
      numeroLicencia: 'MED-PSI-003',
      calificacion: 4.7,
      pacientesAtendidos: 312
    }
  });

  const medico4 = await prisma.medico.create({
    data: {
      usuarioId: medicoUser4.id,
      especialidad: 'Fisioterapia',
      numeroLicencia: 'MED-FIS-004',
      calificacion: 4.6,
      pacientesAtendidos: 156
    }
  });

  console.log('  âœ“ 4 perfiles de mÃ©dicos creados\n');

  // ============================================
  // 3. CREAR HORARIOS DE ATENCIÃ“N
  // ============================================
  console.log('ðŸ“… Creando horarios de atenciÃ³n...');

  // Horarios para Dr. Carlos Mendoza (Fisioterapia)
  // Lunes a Viernes: 08:00 - 16:00
  for (let dia = 1; dia <= 5; dia++) {
    await prisma.horarioAtencion.create({
      data: {
        medicoId: medico1.id,
        diaSemana: dia,
        horaInicio: '08:00',
        horaFin: '16:00'
      }
    });
  }
  // SÃ¡bado: 08:00 - 12:00 (medio dÃ­a)
  await prisma.horarioAtencion.create({
    data: {
      medicoId: medico1.id,
      diaSemana: 6,
      horaInicio: '08:00',
      horaFin: '12:00'
    }
  });

  // Horarios para Dra. MarÃ­a GonzÃ¡lez (Terapia Ocupacional)
  // Lunes a Viernes: 09:00 - 17:00
  for (let dia = 1; dia <= 5; dia++) {
    await prisma.horarioAtencion.create({
      data: {
        medicoId: medico2.id,
        diaSemana: dia,
        horaInicio: '09:00',
        horaFin: '17:00'
      }
    });
  }

  // Horarios para Dr. Roberto Silva (PsicologÃ­a)
  // Lunes a Viernes: 10:00 - 18:00
  for (let dia = 1; dia <= 5; dia++) {
    await prisma.horarioAtencion.create({
      data: {
        medicoId: medico3.id,
        diaSemana: dia,
        horaInicio: '10:00',
        horaFin: '18:00'
      }
    });
  }
  // SÃ¡bado: 10:00 - 14:00 (medio dÃ­a)
  await prisma.horarioAtencion.create({
    data: {
      medicoId: medico3.id,
      diaSemana: 6,
      horaInicio: '10:00',
      horaFin: '14:00'
    }
  });

  // Horarios para Dra. Ana MartÃ­nez (Fisioterapia)
  // Lunes a Viernes: 14:00 - 20:00
  for (let dia = 1; dia <= 5; dia++) {
    await prisma.horarioAtencion.create({
      data: {
        medicoId: medico4.id,
        diaSemana: dia,
        horaInicio: '14:00',
        horaFin: '20:00'
      }
    });
  }

  console.log('  âœ“ Horarios de atenciÃ³n creados\n');

  // ============================================
  // 4. CREAR TERAPIAS
  // ============================================
  console.log('ðŸ’Š Creando terapias...');

  const terapia1 = await prisma.terapia.create({
    data: {
      nombre: 'Fisioterapia Deportiva',
      descripcion: 'Tratamiento especializado para lesiones deportivas y recuperaciÃ³n de atletas. Incluye tÃ©cnicas de rehabilitaciÃ³n avanzadas.',
      especialidad: 'Fisioterapia',
      duracion: 60,
      precio: 45.00,
      imagen: 'https://picsum.photos/seed/fisio1/400/300',
      activa: true
    }
  });

  const terapia2 = await prisma.terapia.create({
    data: {
      nombre: 'RehabilitaciÃ³n Post-QuirÃºrgica',
      descripcion: 'Programa de rehabilitaciÃ³n integral despuÃ©s de cirugÃ­as ortopÃ©dicas. RecuperaciÃ³n funcional completa.',
      especialidad: 'Fisioterapia',
      duracion: 75,
      precio: 65.00,
      imagen: 'https://picsum.photos/seed/fisio2/400/300',
      activa: true
    }
  });

  const terapia3 = await prisma.terapia.create({
    data: {
      nombre: 'Terapia Ocupacional PediÃ¡trica',
      descripcion: 'IntervenciÃ³n temprana para niÃ±os con dificultades en el desarrollo motor y cognitivo.',
      especialidad: 'Terapia Ocupacional',
      duracion: 45,
      precio: 50.00,
      imagen: 'https://picsum.photos/seed/to1/400/300',
      activa: true
    }
  });

  const terapia4 = await prisma.terapia.create({
    data: {
      nombre: 'Terapia Ocupacional para Adultos Mayores',
      descripcion: 'Mejora de la independencia funcional y calidad de vida en adultos mayores.',
      especialidad: 'Terapia Ocupacional',
      duracion: 60,
      precio: 55.00,
      imagen: 'https://picsum.photos/seed/to2/400/300',
      activa: true
    }
  });

  const terapia5 = await prisma.terapia.create({
    data: {
      nombre: 'Terapia Cognitivo-Conductual',
      descripcion: 'Tratamiento psicolÃ³gico para ansiedad, depresiÃ³n y otros trastornos emocionales.',
      especialidad: 'PsicologÃ­a',
      duracion: 60,
      precio: 55.00,
      imagen: 'https://picsum.photos/seed/psi1/400/300',
      activa: true
    }
  });

  const terapia6 = await prisma.terapia.create({
    data: {
      nombre: 'Terapia Familiar',
      descripcion: 'IntervenciÃ³n psicolÃ³gica para mejorar la comunicaciÃ³n y resolver conflictos familiares.',
      especialidad: 'PsicologÃ­a',
      duracion: 90,
      precio: 75.00,
      imagen: 'https://picsum.photos/seed/psi2/400/300',
      activa: true
    }
  });

  console.log('  âœ“ 6 terapias creadas\n');

  // ============================================
  // 5. CREAR CITAS DE EJEMPLO
  // ============================================
  console.log('ðŸ“‹ Creando citas de ejemplo...');

  // Cita futura (pendiente)
  const fechaFutura = new Date();
  fechaFutura.setDate(fechaFutura.getDate() + 3);

  await prisma.cita.create({
    data: {
      pacienteId: paciente1.id,
      medicoId: medico1.id,
      terapiaId: terapia1.id,
      fecha: fechaFutura,
      hora: '10:00',
      estado: 'pendiente',
      sintomas: 'Dolor en rodilla derecha despuÃ©s de correr. Necesito evaluaciÃ³n para continuar entrenamiento.',
      tieneExamenes: false,
      examenes: []
    }
  });

  // Cita futura (confirmada)
  const fechaFutura2 = new Date();
  fechaFutura2.setDate(fechaFutura2.getDate() + 5);

  await prisma.cita.create({
    data: {
      pacienteId: paciente2.id,
      medicoId: medico2.id,
      terapiaId: terapia3.id,
      fecha: fechaFutura2,
      hora: '11:00',
      estado: 'confirmada',
      sintomas: 'Mi hijo de 5 aÃ±os tiene dificultades con la motricidad fina. Necesita evaluaciÃ³n.',
      tieneExamenes: true,
      examenes: ['evaluacion_escolar.pdf']
    }
  });

  // Cita pasada (completada)
  const fechaPasada = new Date();
  fechaPasada.setDate(fechaPasada.getDate() - 7);

  await prisma.cita.create({
    data: {
      pacienteId: paciente3.id,
      medicoId: medico3.id,
      terapiaId: terapia5.id,
      fecha: fechaPasada,
      hora: '15:00',
      estado: 'completada',
      sintomas: 'Ansiedad generalizada y problemas para dormir. Busco ayuda profesional.',
      tieneExamenes: false,
      examenes: [],
      notasMedico: 'Paciente presenta sÃ­ntomas de ansiedad moderada. Se recomienda continuar con sesiones semanales.'
    }
  });

  console.log('  âœ“ 3 citas de ejemplo creadas\n');

  // ============================================
  // RESUMEN
  // ============================================
  console.log('âœ… Seed completado exitosamente!\n');
  console.log('ðŸ“Š RESUMEN:');
  console.log('  â€¢ 1 Administrador');
  console.log('  â€¢ 3 Pacientes');
  console.log('  â€¢ 4 MÃ©dicos');
  console.log('  â€¢ 6 Terapias');
  console.log('  â€¢ 3 Citas de ejemplo');
  console.log('');
  console.log('ðŸ”‘ CREDENCIALES DE PRUEBA:');
  console.log('');
  console.log('  ðŸ‘¨â€ðŸ’¼ ADMIN:');
  console.log('     CÃ©dula: admin');
  console.log('     ContraseÃ±a: admin123');
  console.log('');
  console.log('  ðŸ‘¤ PACIENTE:');
  console.log('     CÃ©dula: 1234567890');
  console.log('     ContraseÃ±a: password123');
  console.log('');
  console.log('  ðŸ‘¨â€âš•ï¸ MÃ‰DICO (Fisioterapia):');
  console.log('     CÃ©dula: 1111111111');
  console.log('     ContraseÃ±a: password123');
  console.log('');
  console.log('  ðŸ‘©â€âš•ï¸ MÃ‰DICO (Terapia Ocupacional):');
  console.log('     CÃ©dula: 2222222222');
  console.log('     ContraseÃ±a: password123');
  console.log('');
  console.log('  ðŸ‘¨â€âš•ï¸ MÃ‰DICO (PsicologÃ­a):');
  console.log('     CÃ©dula: 3333333333');
  console.log('     ContraseÃ±a: password123');
  console.log('');
}

main()
  .catch((e) => {
    console.error('âŒ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

