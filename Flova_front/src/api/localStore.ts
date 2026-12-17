import {
  Cita,
  EstadisticasAdmin,
  EstadisticasFinancieras,
  EstadoCita,
  HorarioAtencion,
  HorarioDisponible,
  Medico,
  RolUsuario,
  Terapia,
  Usuario,
} from '../types/modelos';

const STORAGE_KEY = 'flova_local_db_v1';

interface UsuarioInterno {
  id: number;
  cedula: string;
  username: string;
  password: string;
  nombreCompleto: string;
  email: string | null;
  telefono: string | null;
  tipoSeguro: string;
  rol: RolUsuario;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MedicoInterno {
  id: number;
  usuarioId: number;
  especialidad: string;
  numeroLicencia: string;
  calificacion: number;
  pacientesAtendidos: number;
  activo: boolean;
  horarioAtencion: HorarioAtencion[];
}

interface TerapiaInterna extends Terapia {
  createdAt: string;
  updatedAt: string;
}

interface CitaInterna {
  id: number;
  pacienteId: number;
  medicoId: number;
  terapiaId: number;
  fecha: string;
  hora: string;
  estado: EstadoCita;
  sintomas: string;
  tieneExamenes: boolean;
  examenes: string[];
  motivoCancelacion: string | null;
  notasMedico: string | null;
  createdAt: string;
  updatedAt: string;
}

interface BaseDatosLocal {
  usuarios: UsuarioInterno[];
  medicos: MedicoInterno[];
  terapias: TerapiaInterna[];
  citas: CitaInterna[];
  tokensRevocados: string[];
  nextIds: {
    usuario: number;
    medico: number;
    terapia: number;
    cita: number;
  };
}

export class ErrorApiLocal extends Error {
  status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorApiLocal';
    this.status = status;
  }
}

const formatearFechaISO = (fecha: Date): string => {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
};

const fechaConDesfase = (dias: number): string => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  return formatearFechaISO(fecha);
};

const crearDatosIniciales = (): BaseDatosLocal => {
  const ahora = new Date().toISOString();

  const usuarios: UsuarioInterno[] = [
    {
      id: 1,
      cedula: 'admin',
      username: 'admin',
      password: 'admin123',
      nombreCompleto: 'Administrador del Sistema',
      email: 'admin@flova.com',
      telefono: '0999999999',
      tipoSeguro: 'ninguno',
      rol: 'admin',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 2,
      cedula: '1234567890',
      username: '1234567890',
      password: 'password123',
      nombreCompleto: 'Juan Pérez García',
      email: 'juan.perez@email.com',
      telefono: '0987654321',
      tipoSeguro: 'iess',
      rol: 'paciente',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 3,
      cedula: '0987654321',
      username: '0987654321',
      password: 'password123',
      nombreCompleto: 'María González López',
      email: 'maria.gonzalez@email.com',
      telefono: '0987654322',
      tipoSeguro: 'privado',
      rol: 'paciente',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 4,
      cedula: '1122334455',
      username: '1122334455',
      password: 'password123',
      nombreCompleto: 'Carlos Ramírez Torres',
      email: 'carlos.ramirez@email.com',
      telefono: '0987654323',
      tipoSeguro: 'issfa',
      rol: 'paciente',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 5,
      cedula: '1111111111',
      username: '1111111111',
      password: 'password123',
      nombreCompleto: 'Dr. Carlos Mendoza Silva',
      email: 'carlos.mendoza@flova.com',
      telefono: '0991111111',
      tipoSeguro: 'privado',
      rol: 'medico',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 6,
      cedula: '2222222222',
      username: '2222222222',
      password: 'password123',
      nombreCompleto: 'Dra. María González Ruiz',
      email: 'maria.gonzalez.med@flova.com',
      telefono: '0992222222',
      tipoSeguro: 'privado',
      rol: 'medico',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 7,
      cedula: '3333333333',
      username: '3333333333',
      password: 'password123',
      nombreCompleto: 'Dr. Roberto Silva Morales',
      email: 'roberto.silva@flova.com',
      telefono: '0993333333',
      tipoSeguro: 'privado',
      rol: 'medico',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 8,
      cedula: '4444444444',
      username: '4444444444',
      password: 'password123',
      nombreCompleto: 'Dra. Ana Martínez Vega',
      email: 'ana.martinez@flova.com',
      telefono: '0994444444',
      tipoSeguro: 'privado',
      rol: 'medico',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
  ];

  const medicos: MedicoInterno[] = [
    {
      id: 1,
      usuarioId: 5,
      especialidad: 'Fisioterapia',
      numeroLicencia: 'MED-FIS-001',
      calificacion: 4.8,
      pacientesAtendidos: 245,
      activo: true,
      horarioAtencion: [
        { diaSemana: 1, horaInicio: '08:00', horaFin: '16:00' },
        { diaSemana: 2, horaInicio: '08:00', horaFin: '16:00' },
        { diaSemana: 3, horaInicio: '08:00', horaFin: '16:00' },
        { diaSemana: 4, horaInicio: '08:00', horaFin: '16:00' },
        { diaSemana: 5, horaInicio: '08:00', horaFin: '16:00' },
        { diaSemana: 6, horaInicio: '08:00', horaFin: '12:00' },
      ],
    },
    {
      id: 2,
      usuarioId: 6,
      especialidad: 'Terapia Ocupacional',
      numeroLicencia: 'MED-TO-002',
      calificacion: 4.9,
      pacientesAtendidos: 189,
      activo: true,
      horarioAtencion: [
        { diaSemana: 1, horaInicio: '09:00', horaFin: '17:00' },
        { diaSemana: 2, horaInicio: '09:00', horaFin: '17:00' },
        { diaSemana: 3, horaInicio: '09:00', horaFin: '17:00' },
        { diaSemana: 4, horaInicio: '09:00', horaFin: '17:00' },
        { diaSemana: 5, horaInicio: '09:00', horaFin: '17:00' },
      ],
    },
    {
      id: 3,
      usuarioId: 7,
      especialidad: 'Psicología',
      numeroLicencia: 'MED-PSI-003',
      calificacion: 4.7,
      pacientesAtendidos: 312,
      activo: true,
      horarioAtencion: [
        { diaSemana: 1, horaInicio: '10:00', horaFin: '18:00' },
        { diaSemana: 2, horaInicio: '10:00', horaFin: '18:00' },
        { diaSemana: 3, horaInicio: '10:00', horaFin: '18:00' },
        { diaSemana: 4, horaInicio: '10:00', horaFin: '18:00' },
        { diaSemana: 5, horaInicio: '10:00', horaFin: '18:00' },
        { diaSemana: 6, horaInicio: '10:00', horaFin: '14:00' },
      ],
    },
    {
      id: 4,
      usuarioId: 8,
      especialidad: 'Fisioterapia',
      numeroLicencia: 'MED-FIS-004',
      calificacion: 4.6,
      pacientesAtendidos: 156,
      activo: true,
      horarioAtencion: [
        { diaSemana: 1, horaInicio: '14:00', horaFin: '20:00' },
        { diaSemana: 2, horaInicio: '14:00', horaFin: '20:00' },
        { diaSemana: 3, horaInicio: '14:00', horaFin: '20:00' },
        { diaSemana: 4, horaInicio: '14:00', horaFin: '20:00' },
        { diaSemana: 5, horaInicio: '14:00', horaFin: '20:00' },
      ],
    },
  ];

  const terapias: TerapiaInterna[] = [
    {
      id: 1,
      nombre: 'Fisioterapia Deportiva',
      descripcion:
        'Tratamiento especializado para lesiones deportivas y recuperación de atletas. Incluye técnicas de rehabilitación avanzadas.',
      especialidad: 'Fisioterapia',
      duracion: 60,
      precio: 45,
      imagen: 'https://picsum.photos/seed/fisio1/400/300',
      activa: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 2,
      nombre: 'Rehabilitación Post-Quirúrgica',
      descripcion:
        'Programa de rehabilitación integral después de cirugías ortopédicas. Recuperación funcional completa.',
      especialidad: 'Fisioterapia',
      duracion: 75,
      precio: 65,
      imagen: 'https://picsum.photos/seed/fisio2/400/300',
      activa: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 3,
      nombre: 'Terapia Ocupacional Pediátrica',
      descripcion:
        'Intervención temprana para niños con dificultades en el desarrollo motor y cognitivo.',
      especialidad: 'Terapia Ocupacional',
      duracion: 45,
      precio: 50,
      imagen: 'https://picsum.photos/seed/to1/400/300',
      activa: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 4,
      nombre: 'Terapia Ocupacional para Adultos Mayores',
      descripcion:
        'Mejora de la independencia funcional y calidad de vida en adultos mayores.',
      especialidad: 'Terapia Ocupacional',
      duracion: 60,
      precio: 55,
      imagen: 'https://picsum.photos/seed/to2/400/300',
      activa: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 5,
      nombre: 'Terapia Cognitivo-Conductual',
      descripcion:
        'Tratamiento psicológico para ansiedad, depresión y otros trastornos emocionales.',
      especialidad: 'Psicología',
      duracion: 60,
      precio: 55,
      imagen: 'https://picsum.photos/seed/psi1/400/300',
      activa: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 6,
      nombre: 'Terapia Familiar',
      descripcion:
        'Intervención psicológica para mejorar la comunicación y resolver conflictos familiares.',
      especialidad: 'Psicología',
      duracion: 90,
      precio: 75,
      imagen: 'https://picsum.photos/seed/psi2/400/300',
      activa: true,
      createdAt: ahora,
      updatedAt: ahora,
    },
  ];

  const citas: CitaInterna[] = [
    {
      id: 1,
      pacienteId: 2,
      medicoId: 1,
      terapiaId: 1,
      fecha: fechaConDesfase(3),
      hora: '10:00',
      estado: 'pendiente',
      sintomas:
        'Dolor en rodilla derecha después de correr. Necesito evaluación para continuar entrenamiento.',
      tieneExamenes: false,
      examenes: [],
      motivoCancelacion: null,
      notasMedico: null,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 2,
      pacienteId: 3,
      medicoId: 2,
      terapiaId: 3,
      fecha: fechaConDesfase(5),
      hora: '11:00',
      estado: 'confirmada',
      sintomas:
        'Mi hijo de 5 años tiene dificultades con la motricidad fina. Necesita evaluación.',
      tieneExamenes: true,
      examenes: ['evaluacion_escolar.pdf'],
      motivoCancelacion: null,
      notasMedico: null,
      createdAt: ahora,
      updatedAt: ahora,
    },
    {
      id: 3,
      pacienteId: 4,
      medicoId: 3,
      terapiaId: 5,
      fecha: fechaConDesfase(-7),
      hora: '15:00',
      estado: 'completada',
      sintomas:
        'Ansiedad generalizada y problemas para dormir. Busco ayuda profesional.',
      tieneExamenes: false,
      examenes: [],
      motivoCancelacion: null,
      notasMedico:
        'Paciente presenta síntomas de ansiedad moderada. Se recomienda continuar con sesiones semanales.',
      createdAt: ahora,
      updatedAt: ahora,
    },
  ];

  return {
    usuarios,
    medicos,
    terapias,
    citas,
    tokensRevocados: [],
    nextIds: {
      usuario: 9,
      medico: 5,
      terapia: 7,
      cita: 4,
    },
  };
};

const leerBaseDatos = (): BaseDatosLocal => {
  const bruto = localStorage.getItem(STORAGE_KEY);
  if (bruto) {
    try {
      const parseada = JSON.parse(bruto) as Partial<BaseDatosLocal>;
      if (
        Array.isArray(parseada.usuarios) &&
        Array.isArray(parseada.medicos) &&
        Array.isArray(parseada.terapias) &&
        Array.isArray(parseada.citas) &&
        parseada.nextIds
      ) {
        return {
          usuarios: parseada.usuarios,
          medicos: parseada.medicos,
          terapias: parseada.terapias,
          citas: parseada.citas,
          tokensRevocados: Array.isArray(parseada.tokensRevocados)
            ? parseada.tokensRevocados
            : [],
          nextIds: parseada.nextIds,
        };
      }
    } catch {
      // Si el contenido guardado está corrupto, se reinicia con los datos iniciales
    }
  }

  const inicial = crearDatosIniciales();
  guardarBaseDatos(inicial);
  return inicial;
};

const guardarBaseDatos = (db: BaseDatosLocal): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

const validarAnticipacionMinima = (fechaStr: string, horaStr: string): void => {
  const ahora = new Date();
  const fechaCita = new Date(`${fechaStr}T${horaStr}:00`);
  const diferenciaHoras = (fechaCita.getTime() - ahora.getTime()) / (1000 * 60 * 60);

  if (diferenciaHoras <= 12) {
    throw new ErrorApiLocal(400, 'Las citas deben agendarse con al menos 12 horas de anticipación');
  }
};

const validarTiempoCancelacion = (fechaStr: string, horaStr: string): void => {
  const ahora = new Date();
  const fechaCita = new Date(`${fechaStr}T${horaStr}:00`);
  const diferenciaHoras = (fechaCita.getTime() - ahora.getTime()) / (1000 * 60 * 60);

  if (diferenciaHoras <= 24) {
    throw new ErrorApiLocal(400, 'Las citas solo pueden cancelarse con al menos 24 horas de anticipación');
  }
};

const validarFormatoHora = (horaStr: string): boolean =>
  /^([01]\d|2[0-3]):([0-5]\d)$/.test(horaStr);

const validarFormatoFecha = (fechaStr: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaStr)) return false;
  const fechaObj = new Date(fechaStr);
  return fechaObj instanceof Date && !Number.isNaN(fechaObj.getTime());
};

const validarCedulaEcuatoriana = (cedula: string): boolean => {
  const cedulasPrueba = ['admin', '1234567890', '1111111111', '2222222222', '3333333333', '4444444444'];
  if (cedulasPrueba.includes(cedula)) return true;

  if (cedula.length !== 10 || !/^\d+$/.test(cedula)) return false;

  const provincia = parseInt(cedula.substring(0, 2), 10);
  if (provincia < 1 || provincia > 24) return false;

  const tercerDigito = parseInt(cedula.charAt(2), 10);
  if (tercerDigito > 6) return false;

  const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let suma = 0;

  for (let i = 0; i < 9; i++) {
    let valor = parseInt(cedula.charAt(i), 10) * coeficientes[i];
    if (valor >= 10) valor -= 9;
    suma += valor;
  }

  const digitoVerificador = parseInt(cedula.charAt(9), 10);
  const resultado = suma % 10 === 0 ? 0 : 10 - (suma % 10);

  return resultado === digitoVerificador;
};

const formatearUsuario = (db: BaseDatosLocal, usuario: UsuarioInterno): Usuario => {
  const medico = db.medicos.find((m) => m.usuarioId === usuario.id);
  return {
    id: usuario.id,
    cedula: usuario.cedula,
    username: usuario.username,
    nombreCompleto: usuario.nombreCompleto,
    email: usuario.email,
    telefono: usuario.telefono,
    tipoSeguro: usuario.tipoSeguro,
    rol: usuario.rol,
    activo: usuario.activo,
    createdAt: usuario.createdAt,
    updatedAt: usuario.updatedAt,
    ...(medico
      ? {
          medico: {
            id: medico.id,
            especialidad: medico.especialidad,
            numeroLicencia: medico.numeroLicencia,
            calificacion: Number(medico.calificacion),
            pacientesAtendidos: medico.pacientesAtendidos,
          },
        }
      : {}),
  };
};

const formatearMedico = (db: BaseDatosLocal, medico: MedicoInterno): Medico => {
  const usuario = db.usuarios.find((u) => u.id === medico.usuarioId);
  return {
    id: medico.id,
    usuarioId: medico.usuarioId,
    nombreCompleto: usuario?.nombreCompleto || '',
    cedula: usuario?.cedula || '',
    email: usuario?.email ?? null,
    telefono: usuario?.telefono ?? null,
    especialidad: medico.especialidad,
    numeroLicencia: medico.numeroLicencia,
    calificacion: Number(medico.calificacion),
    pacientesAtendidos: medico.pacientesAtendidos,
    horarioAtencion: medico.horarioAtencion.map((h) => ({ ...h })),
  };
};

const formatearTerapia = (terapia: TerapiaInterna): Terapia => ({
  id: terapia.id,
  nombre: terapia.nombre,
  descripcion: terapia.descripcion,
  especialidad: terapia.especialidad,
  duracion: terapia.duracion,
  precio: Number(terapia.precio),
  imagen: terapia.imagen,
  activa: terapia.activa,
});

const formatearCita = (db: BaseDatosLocal, cita: CitaInterna): Cita => {
  const paciente = db.usuarios.find((u) => u.id === cita.pacienteId);
  const medico = db.medicos.find((m) => m.id === cita.medicoId);
  const medicoUsuario = medico
    ? db.usuarios.find((u) => u.id === medico.usuarioId)
    : undefined;
  const terapia = db.terapias.find((t) => t.id === cita.terapiaId);

  return {
    id: cita.id,
    pacienteId: cita.pacienteId,
    medicoId: cita.medicoId,
    terapiaId: cita.terapiaId,
    fecha: cita.fecha,
    hora: cita.hora,
    estado: cita.estado,
    sintomas: cita.sintomas,
    tieneExamenes: cita.tieneExamenes,
    examenes: [...cita.examenes],
    motivoCancelacion: cita.motivoCancelacion,
    notasMedico: cita.notasMedico,
    ...(paciente
      ? {
          paciente: {
            id: paciente.id,
            nombreCompleto: paciente.nombreCompleto,
            cedula: paciente.cedula,
            email: paciente.email,
            telefono: paciente.telefono,
            tipoSeguro: paciente.tipoSeguro,
          },
        }
      : {}),
    ...(medico
      ? {
          medico: {
            id: medico.id,
            nombreCompleto: medicoUsuario?.nombreCompleto || '',
            especialidad: medico.especialidad,
            numeroLicencia: medico.numeroLicencia,
            calificacion: Number(medico.calificacion),
          },
        }
      : {}),
    ...(terapia
      ? {
          terapia: {
            id: terapia.id,
            nombre: terapia.nombre,
            descripcion: terapia.descripcion,
            especialidad: terapia.especialidad,
            duracion: terapia.duracion,
            precio: Number(terapia.precio),
          },
        }
      : {}),
  };
};

const autenticarToken = (db: BaseDatosLocal, token: string | null): UsuarioInterno => {
  if (!token) {
    throw new ErrorApiLocal(401, 'Token no proporcionado');
  }
  if (db.tokensRevocados.includes(token)) {
    throw new ErrorApiLocal(401, 'El token ha sido revocado');
  }
  const partes = token.split(':');
  if (partes.length < 2 || partes[0] !== 'local') {
    throw new ErrorApiLocal(401, 'Token inválido o expirado');
  }
  const usuarioId = parseInt(partes[1], 10);
  const usuario = db.usuarios.find((u) => u.id === usuarioId && u.activo);
  if (!usuario) {
    throw new ErrorApiLocal(401, 'Usuario no encontrado');
  }
  return usuario;
};

const requerirRol = (usuario: UsuarioInterno, roles: RolUsuario[]): void => {
  if (!roles.includes(usuario.rol)) {
    throw new ErrorApiLocal(403, 'No tienes permisos para realizar esta acción');
  }
};

const parsearBody = (opciones: RequestInit): Record<string, any> => {
  if (!opciones.body || typeof opciones.body !== 'string') return {};
  try {
    return JSON.parse(opciones.body) as Record<string, any>;
  } catch {
    return {};
  }
};

const manejarAuth = (
  db: BaseDatosLocal,
  segmentos: string[],
  metodo: string,
  body: Record<string, any>,
  token: string | null
): unknown => {
  const accion = segmentos[1];

  if (accion === 'login' && metodo === 'POST') {
    const cedula = typeof body.cedula === 'string' ? body.cedula.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!cedula || !password) {
      throw new ErrorApiLocal(400, 'La cédula y la contraseña son requeridas');
    }

    const usuario = db.usuarios.find(
      (u) => u.cedula === cedula || u.username === cedula
    );
    if (!usuario) {
      throw new ErrorApiLocal(404, 'Usuario no encontrado');
    }
    if (usuario.password !== password) {
      throw new ErrorApiLocal(401, 'Contraseña incorrecta');
    }

    return {
      message: 'Inicio de sesión exitoso',
      token: `local:${usuario.id}:${Date.now()}`,
      usuario: formatearUsuario(db, usuario),
    };
  }

  if (accion === 'registro' && metodo === 'POST') {
    const cedula = typeof body.cedula === 'string' ? body.cedula.trim() : '';
    const nombreCompleto =
      typeof body.nombreCompleto === 'string' ? body.nombreCompleto.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const telefono = typeof body.telefono === 'string' ? body.telefono.trim() : '';
    const tipoSeguro = typeof body.tipoSeguro === 'string' ? body.tipoSeguro : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!cedula || !nombreCompleto || !tipoSeguro || !password) {
      throw new ErrorApiLocal(400, 'Faltan campos obligatorios');
    }
    if (!validarCedulaEcuatoriana(cedula)) {
      throw new ErrorApiLocal(400, 'Cédula ecuatoriana inválida');
    }
    if (password.length < 6) {
      throw new ErrorApiLocal(400, 'La contraseña debe tener al menos 6 caracteres');
    }
    if (db.usuarios.some((u) => u.cedula === cedula)) {
      throw new ErrorApiLocal(409, 'Ya existe un usuario registrado con esta cédula');
    }
    if (email && db.usuarios.some((u) => u.email === email)) {
      throw new ErrorApiLocal(409, 'Ya existe un usuario registrado con este correo');
    }

    const ahora = new Date().toISOString();
    const nuevo: UsuarioInterno = {
      id: db.nextIds.usuario++,
      cedula,
      username: cedula,
      password,
      nombreCompleto,
      email: email || null,
      telefono: telefono || null,
      tipoSeguro,
      rol: 'paciente',
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    };
    db.usuarios.push(nuevo);
    guardarBaseDatos(db);

    return {
      message: 'Usuario registrado exitosamente',
      usuario: formatearUsuario(db, nuevo),
    };
  }

  if (accion === 'perfil' && metodo === 'GET') {
    const usuario = autenticarToken(db, token);
    return formatearUsuario(db, usuario);
  }

  if (accion === 'logout' && metodo === 'POST') {
    if (token && !db.tokensRevocados.includes(token)) {
      db.tokensRevocados.push(token);
      guardarBaseDatos(db);
    }
    return {
      message: 'Sesión cerrada exitosamente',
      timestamp: new Date().toISOString(),
    };
  }

  throw new ErrorApiLocal(404, 'Ruta de autenticación no encontrada');
};

const manejarTerapias = (
  db: BaseDatosLocal,
  segmentos: string[],
  searchParams: URLSearchParams,
  metodo: string,
  body: Record<string, any>,
  token: string | null
): unknown => {
  const idParam = segmentos[1];

  if (!idParam && metodo === 'GET') {
    const especialidad = searchParams.get('especialidad') || undefined;
    const activaParam = searchParams.get('activa');
    const activa = activaParam !== null ? activaParam === 'true' : true;

    return db.terapias
      .filter((t) => t.activa === activa && (!especialidad || t.especialidad === especialidad))
      .map(formatearTerapia);
  }

  if (idParam && metodo === 'GET') {
    const id = parseInt(idParam, 10);
    const terapia = db.terapias.find((t) => t.id === id);
    if (!terapia) throw new ErrorApiLocal(404, 'Terapia no encontrada');
    return formatearTerapia(terapia);
  }

  const usuario = autenticarToken(db, token);
  requerirRol(usuario, ['admin']);

  if (!idParam && metodo === 'POST') {
    const { nombre, descripcion, especialidad, duracion, precio, imagen } = body;
    if (!nombre || !descripcion || !especialidad || !duracion || precio === undefined) {
      throw new ErrorApiLocal(400, 'Faltan campos obligatorios');
    }
    if (Number(duracion) <= 0) {
      throw new ErrorApiLocal(400, 'La duración debe ser mayor a 0');
    }
    if (Number(precio) < 0) {
      throw new ErrorApiLocal(400, 'El precio no puede ser negativo');
    }

    const ahora = new Date().toISOString();
    const nueva: TerapiaInterna = {
      id: db.nextIds.terapia++,
      nombre: String(nombre),
      descripcion: String(descripcion),
      especialidad: String(especialidad),
      duracion: parseInt(String(duracion), 10),
      precio: parseFloat(String(precio)),
      imagen: imagen ? String(imagen) : null,
      activa: true,
      createdAt: ahora,
      updatedAt: ahora,
    };
    db.terapias.push(nueva);
    guardarBaseDatos(db);

    return {
      message: 'Terapia creada exitosamente',
      terapia: formatearTerapia(nueva),
    };
  }

  if (idParam && metodo === 'PUT') {
    const id = parseInt(idParam, 10);
    const terapia = db.terapias.find((t) => t.id === id);
    if (!terapia) throw new ErrorApiLocal(404, 'Terapia no encontrada');

    if (body.nombre) terapia.nombre = String(body.nombre);
    if (body.descripcion) terapia.descripcion = String(body.descripcion);
    if (body.especialidad) terapia.especialidad = String(body.especialidad);
    if (body.duracion) terapia.duracion = parseInt(String(body.duracion), 10);
    if (body.precio !== undefined) terapia.precio = parseFloat(String(body.precio));
    if (body.imagen !== undefined) terapia.imagen = body.imagen ? String(body.imagen) : null;
    if (body.activa !== undefined) terapia.activa = Boolean(body.activa);
    terapia.updatedAt = new Date().toISOString();

    guardarBaseDatos(db);
    return {
      message: 'Terapia actualizada exitosamente',
      terapia: formatearTerapia(terapia),
    };
  }

  if (idParam && metodo === 'DELETE') {
    const id = parseInt(idParam, 10);
    const existe = db.terapias.some((t) => t.id === id);
    if (!existe) throw new ErrorApiLocal(404, 'Terapia no encontrada');

    db.terapias = db.terapias.filter((t) => t.id !== id);
    db.citas = db.citas.filter((c) => c.terapiaId !== id);
    guardarBaseDatos(db);
    return { message: 'Terapia eliminada exitosamente' };
  }

  throw new ErrorApiLocal(404, 'Ruta de terapias no encontrada');
};

const manejarMedicos = (
  db: BaseDatosLocal,
  segmentos: string[],
  searchParams: URLSearchParams,
  metodo: string
): unknown => {
  if (metodo !== 'GET') {
    throw new ErrorApiLocal(405, 'Método no permitido');
  }

  if (segmentos[1] === 'especialidad' && segmentos[2]) {
    const especialidad = decodeURIComponent(segmentos[2]);
    return db.medicos
      .filter((m) => m.activo && m.especialidad === especialidad)
      .map((m) => formatearMedico(db, m));
  }

  if (segmentos[1]) {
    const id = parseInt(segmentos[1], 10);
    const medico = db.medicos.find((m) => m.id === id && m.activo);
    if (!medico) throw new ErrorApiLocal(404, 'Médico no encontrado');
    return formatearMedico(db, medico);
  }

  const especialidad = searchParams.get('especialidad') || undefined;
  return db.medicos
    .filter((m) => m.activo && (!especialidad || m.especialidad === especialidad))
    .map((m) => formatearMedico(db, m));
};

const manejarCitas = (
  db: BaseDatosLocal,
  segmentos: string[],
  searchParams: URLSearchParams,
  metodo: string,
  body: Record<string, any>,
  token: string | null
): unknown => {
  const usuario = autenticarToken(db, token);
  const subruta = segmentos[1];

  if (subruta === 'horarios-disponibles' && metodo === 'GET') {
    const medicoIdStr = searchParams.get('medicoId');
    const fecha = searchParams.get('fecha');

    if (!medicoIdStr || !fecha) {
      throw new ErrorApiLocal(400, 'medicoId y fecha son requeridos');
    }
    if (!validarFormatoFecha(fecha)) {
      throw new ErrorApiLocal(400, 'Formato de fecha inválido (debe ser YYYY-MM-DD)');
    }

    const medicoIdNum = parseInt(medicoIdStr, 10);
    if (Number.isNaN(medicoIdNum)) {
      throw new ErrorApiLocal(400, 'medicoId debe ser un número válido');
    }

    const medico = db.medicos.find((m) => m.id === medicoIdNum && m.activo);
    if (!medico) return [];

    const diaSemana = new Date(`${fecha}T00:00:00Z`).getUTCDay();
    const horariosDia = medico.horarioAtencion.filter((h) => h.diaSemana === diaSemana);
    if (horariosDia.length === 0) return [];

    const horasOcupadas = db.citas
      .filter(
        (c) =>
          c.medicoId === medicoIdNum &&
          c.fecha === fecha &&
          c.estado !== 'cancelada'
      )
      .map((c) => c.hora);

    const disponibles: HorarioDisponible[] = [];
    for (const horario of horariosDia) {
      const [horaInicio, minInicio] = horario.horaInicio.split(':').map(Number);
      const [horaFin, minFin] = horario.horaFin.split(':').map(Number);

      let horaActual = horaInicio;
      let minActual = minInicio;

      while (horaActual < horaFin || (horaActual === horaFin && minActual < minFin)) {
        const horaStr = `${String(horaActual).padStart(2, '0')}:${String(minActual).padStart(2, '0')}`;
        let disponible = !horasOcupadas.includes(horaStr);

        if (disponible) {
          try {
            validarAnticipacionMinima(fecha, horaStr);
          } catch {
            disponible = false;
          }
        }

        disponibles.push({
          fecha,
          hora: horaStr,
          disponible,
          medicoId: medicoIdNum,
        });

        minActual += 30;
        if (minActual >= 60) {
          horaActual += 1;
          minActual = 0;
        }
      }
    }

    return disponibles;
  }

  if (!subruta && metodo === 'GET') {
    const estadoParam = searchParams.get('estado');
    const fechaParam = searchParams.get('fecha');
    const estados = estadoParam ? estadoParam.split(',').map((e) => e.trim()) : null;

    let citas = [...db.citas];

    if (usuario.rol === 'paciente') {
      citas = citas.filter((c) => c.pacienteId === usuario.id);
    } else if (usuario.rol === 'medico') {
      const medico = db.medicos.find((m) => m.usuarioId === usuario.id);
      if (medico) {
        citas = citas.filter((c) => c.medicoId === medico.id);
      }
    }

    if (estados) {
      citas = citas.filter((c) => estados.includes(c.estado));
    }
    if (fechaParam) {
      citas = citas.filter((c) => c.fecha === fechaParam);
    }

    citas.sort((a, b) => {
      if (a.fecha !== b.fecha) return b.fecha.localeCompare(a.fecha);
      return b.hora.localeCompare(a.hora);
    });

    return citas.map((c) => formatearCita(db, c));
  }

  if (subruta && metodo === 'GET') {
    const id = parseInt(subruta, 10);
    const cita = db.citas.find((c) => c.id === id);
    if (!cita) throw new ErrorApiLocal(404, 'Cita no encontrada');

    if (usuario.rol === 'paciente' && cita.pacienteId !== usuario.id) {
      throw new ErrorApiLocal(403, 'No tienes permiso para ver esta cita');
    }
    if (usuario.rol === 'medico') {
      const medico = db.medicos.find((m) => m.usuarioId === usuario.id);
      if (medico && cita.medicoId !== medico.id) {
        throw new ErrorApiLocal(403, 'No tienes permiso para ver esta cita');
      }
    }

    return formatearCita(db, cita);
  }

  if (!subruta && metodo === 'POST') {
    const { medicoId, terapiaId, fecha, hora, sintomas, tieneExamenes, examenes } = body;

    if (!medicoId || !terapiaId || !fecha || !hora || !sintomas) {
      throw new ErrorApiLocal(400, 'Faltan campos obligatorios');
    }
    if (!validarFormatoFecha(String(fecha))) {
      throw new ErrorApiLocal(400, 'Formato de fecha inválido (debe ser YYYY-MM-DD)');
    }
    if (!validarFormatoHora(String(hora))) {
      throw new ErrorApiLocal(400, 'Formato de hora inválido (debe ser HH:mm)');
    }
    if (String(sintomas).length < 10) {
      throw new ErrorApiLocal(400, 'Los síntomas deben tener al menos 10 caracteres');
    }

    validarAnticipacionMinima(String(fecha), String(hora));

    const medicoIdNum = parseInt(String(medicoId), 10);
    const terapiaIdNum = parseInt(String(terapiaId), 10);

    const conflictoPaciente = db.citas.some(
      (c) =>
        c.pacienteId === usuario.id &&
        c.fecha === fecha &&
        c.hora === hora &&
        c.estado !== 'cancelada'
    );
    if (conflictoPaciente) {
      throw new ErrorApiLocal(409, 'Ya tienes una cita agendada en esta fecha y hora');
    }

    const conflictoMedico = db.citas.some(
      (c) =>
        c.medicoId === medicoIdNum &&
        c.fecha === fecha &&
        c.hora === hora &&
        c.estado !== 'cancelada'
    );
    if (conflictoMedico) {
      throw new ErrorApiLocal(409, 'Este horario ya se encuentra ocupado');
    }

    const ahora = new Date().toISOString();
    const nueva: CitaInterna = {
      id: db.nextIds.cita++,
      pacienteId: usuario.id,
      medicoId: medicoIdNum,
      terapiaId: terapiaIdNum,
      fecha: String(fecha),
      hora: String(hora),
      estado: 'pendiente',
      sintomas: String(sintomas),
      tieneExamenes: Boolean(tieneExamenes),
      examenes: Array.isArray(examenes) ? examenes.map(String) : [],
      motivoCancelacion: null,
      notasMedico: null,
      createdAt: ahora,
      updatedAt: ahora,
    };
    db.citas.push(nueva);
    guardarBaseDatos(db);

    return {
      message: 'Cita creada exitosamente',
      cita: formatearCita(db, nueva),
    };
  }

  if (subruta && metodo === 'PUT') {
    const id = parseInt(subruta, 10);
    const cita = db.citas.find((c) => c.id === id);
    if (!cita) throw new ErrorApiLocal(404, 'Cita no encontrada');

    if (usuario.rol === 'medico') {
      const medico = db.medicos.find((m) => m.usuarioId === usuario.id);
      if (medico && cita.medicoId !== medico.id) {
        throw new ErrorApiLocal(403, 'No tienes permiso para modificar esta cita');
      }
    } else if (usuario.rol === 'paciente') {
      throw new ErrorApiLocal(403, 'No tienes permiso para modificar esta cita');
    }

    if (body.estado) cita.estado = body.estado as EstadoCita;
    if (body.notasMedico !== undefined) {
      cita.notasMedico = body.notasMedico ? String(body.notasMedico) : null;
    }
    cita.updatedAt = new Date().toISOString();

    guardarBaseDatos(db);
    return {
      message: 'Cita actualizada exitosamente',
      cita: formatearCita(db, cita),
    };
  }

  if (subruta && metodo === 'DELETE') {
    const id = parseInt(subruta, 10);
    const motivo = typeof body.motivo === 'string' ? body.motivo.trim() : '';
    if (!motivo) {
      throw new ErrorApiLocal(400, 'Debes proporcionar un motivo de cancelación');
    }

    const cita = db.citas.find((c) => c.id === id);
    if (!cita) throw new ErrorApiLocal(404, 'Cita no encontrada');

    if (usuario.rol === 'paciente' && cita.pacienteId !== usuario.id) {
      throw new ErrorApiLocal(403, 'No tienes permiso para cancelar esta cita');
    }
    if (usuario.rol === 'medico') {
      const medico = db.medicos.find((m) => m.usuarioId === usuario.id);
      if (medico && cita.medicoId !== medico.id) {
        throw new ErrorApiLocal(403, 'No tienes permiso para cancelar esta cita');
      }
    }
    if (!['pendiente', 'confirmada'].includes(cita.estado)) {
      throw new ErrorApiLocal(400, 'Esta cita no puede ser cancelada');
    }

    validarTiempoCancelacion(cita.fecha, cita.hora);

    cita.estado = 'cancelada';
    cita.motivoCancelacion = motivo;
    cita.updatedAt = new Date().toISOString();
    guardarBaseDatos(db);

    return {
      message: 'Cita cancelada exitosamente',
      cita: formatearCita(db, cita),
    };
  }

  throw new ErrorApiLocal(404, 'Ruta de citas no encontrada');
};

const manejarUsuarios = (
  db: BaseDatosLocal,
  segmentos: string[],
  searchParams: URLSearchParams,
  metodo: string,
  body: Record<string, any>,
  token: string | null
): unknown => {
  const actual = autenticarToken(db, token);
  const idParam = segmentos[1];

  if (!idParam && metodo === 'GET') {
    requerirRol(actual, ['admin']);
    const rol = searchParams.get('rol') || undefined;
    return db.usuarios
      .filter((u) => !rol || u.rol === rol)
      .map((u) => formatearUsuario(db, u));
  }

  if (idParam && metodo === 'GET') {
    const id = parseInt(idParam, 10);
    if (actual.rol !== 'admin' && actual.id !== id) {
      throw new ErrorApiLocal(403, 'No tienes permiso para ver este usuario');
    }
    const usuario = db.usuarios.find((u) => u.id === id);
    if (!usuario) throw new ErrorApiLocal(404, 'Usuario no encontrado');
    return formatearUsuario(db, usuario);
  }

  if (idParam && metodo === 'PUT') {
    const id = parseInt(idParam, 10);
    if (actual.rol !== 'admin' && actual.id !== id) {
      throw new ErrorApiLocal(403, 'No tienes permiso para modificar este usuario');
    }
    if (body.rol && actual.rol !== 'admin') {
      throw new ErrorApiLocal(403, 'Solo los administradores pueden cambiar roles');
    }

    const usuario = db.usuarios.find((u) => u.id === id);
    if (!usuario) throw new ErrorApiLocal(404, 'Usuario no encontrado');

    if (body.nombreCompleto) usuario.nombreCompleto = String(body.nombreCompleto);
    if (body.email !== undefined) usuario.email = body.email ? String(body.email) : null;
    if (body.telefono !== undefined) usuario.telefono = body.telefono ? String(body.telefono) : null;
    if (body.tipoSeguro) usuario.tipoSeguro = String(body.tipoSeguro);
    if (body.rol && actual.rol === 'admin') usuario.rol = body.rol as RolUsuario;
    if (body.password) usuario.password = String(body.password);
    usuario.updatedAt = new Date().toISOString();

    guardarBaseDatos(db);
    return {
      message: 'Usuario actualizado exitosamente',
      usuario: formatearUsuario(db, usuario),
    };
  }

  if (idParam && metodo === 'DELETE') {
    requerirRol(actual, ['admin']);
    const id = parseInt(idParam, 10);
    const existe = db.usuarios.some((u) => u.id === id);
    if (!existe) throw new ErrorApiLocal(404, 'Usuario no encontrado');

    const medicoAsociado = db.medicos.find((m) => m.usuarioId === id);
    db.usuarios = db.usuarios.filter((u) => u.id !== id);
    if (medicoAsociado) {
      db.medicos = db.medicos.filter((m) => m.id !== medicoAsociado.id);
      db.citas = db.citas.filter((c) => c.medicoId !== medicoAsociado.id);
    }
    db.citas = db.citas.filter((c) => c.pacienteId !== id);
    guardarBaseDatos(db);

    return { message: 'Usuario eliminado exitosamente' };
  }

  throw new ErrorApiLocal(404, 'Ruta de usuarios no encontrada');
};

const manejarEstadisticas = (
  db: BaseDatosLocal,
  segmentos: string[],
  searchParams: URLSearchParams,
  metodo: string,
  token: string | null
): unknown => {
  if (metodo !== 'GET') {
    throw new ErrorApiLocal(405, 'Método no permitido');
  }
  const actual = autenticarToken(db, token);
  requerirRol(actual, ['admin']);

  const subruta = segmentos[1];

  if (subruta === 'admin') {
    const hace7Dias = new Date();
    hace7Dias.setDate(hace7Dias.getDate() - 7);

    const precioTerapia = (terapiaId: number): number => {
      const t = db.terapias.find((item) => item.id === terapiaId);
      return t ? Number(t.precio) : 0;
    };

    const pendientesOConfirmadas = db.citas.filter(
      (c) => c.estado === 'pendiente' || c.estado === 'confirmada'
    );
    const completadas = db.citas.filter((c) => c.estado === 'completada');

    const ingresosEsperados = pendientesOConfirmadas.reduce(
      (acc, c) => acc + precioTerapia(c.terapiaId),
      0
    );
    const ingresosCompletados = completadas.reduce(
      (acc, c) => acc + precioTerapia(c.terapiaId),
      0
    );

    const citasRecientes = [...db.citas]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 10)
      .map((cita) => {
        const paciente = db.usuarios.find((u) => u.id === cita.pacienteId);
        const medico = db.medicos.find((m) => m.id === cita.medicoId);
        const medicoUsuario = medico
          ? db.usuarios.find((u) => u.id === medico.usuarioId)
          : undefined;
        const terapia = db.terapias.find((t) => t.id === cita.terapiaId);

        return {
          id: cita.id,
          fecha: cita.fecha,
          hora: cita.hora,
          estado: cita.estado,
          paciente: paciente?.nombreCompleto || '',
          medico: medicoUsuario?.nombreCompleto || '',
          terapia: terapia?.nombre || '',
          precio: terapia ? Number(terapia.precio) : 0,
        };
      });

    const resultado: EstadisticasAdmin = {
      usuarios: {
        total: db.usuarios.length,
        pacientes: db.usuarios.filter((u) => u.rol === 'paciente').length,
        medicos: db.usuarios.filter((u) => u.rol === 'medico').length,
        admins: db.usuarios.filter((u) => u.rol === 'admin').length,
        nuevosUltimos7Dias: db.usuarios.filter(
          (u) => new Date(u.createdAt).getTime() >= hace7Dias.getTime()
        ).length,
      },
      citas: {
        total: db.citas.length,
        pendientes: db.citas.filter((c) => c.estado === 'pendiente').length,
        confirmadas: db.citas.filter((c) => c.estado === 'confirmada').length,
        completadas: completadas.length,
        canceladas: db.citas.filter((c) => c.estado === 'cancelada').length,
        recientes: citasRecientes,
      },
      terapias: {
        total: db.terapias.length,
        activas: db.terapias.filter((t) => t.activa).length,
      },
      finanzas: {
        ingresosEsperados: Number(ingresosEsperados.toFixed(2)),
        ingresosCompletados: Number(ingresosCompletados.toFixed(2)),
        ingresosPendientes: Number((ingresosEsperados - ingresosCompletados).toFixed(2)),
      },
    };
    return resultado;
  }

  if (subruta === 'finanzas') {
    const mesParam = searchParams.get('mes');
    const anioParam = searchParams.get('anio') || searchParams.get('año');

    let citas = [...db.citas];
    if (mesParam && anioParam) {
      const mes = parseInt(mesParam, 10);
      const anio = parseInt(anioParam, 10);
      const prefijo = `${anio}-${String(mes).padStart(2, '0')}-`;
      citas = citas.filter((c) => c.fecha.startsWith(prefijo));
    }

    let ingresosCompletados = 0;
    let ingresosConfirmados = 0;
    let ingresosPendientes = 0;
    let ingresosPerdidos = 0;
    const conteo = {
      completadas: 0,
      confirmadas: 0,
      pendientes: 0,
      canceladas: 0,
      total: citas.length,
    };

    const porTerapiaMap: Record<number, EstadisticasFinancieras['porTerapia'][number]> = {};
    const porMedicoMap: Record<number, EstadisticasFinancieras['porMedico'][number]> = {};

    for (const cita of citas) {
      const terapia = db.terapias.find((t) => t.id === cita.terapiaId);
      const medico = db.medicos.find((m) => m.id === cita.medicoId);
      const medicoUsuario = medico
        ? db.usuarios.find((u) => u.id === medico.usuarioId)
        : undefined;
      if (!terapia || !medico) continue;

      const precio = Number(terapia.precio);

      if (cita.estado === 'completada') {
        ingresosCompletados += precio;
        conteo.completadas++;
      } else if (cita.estado === 'confirmada') {
        ingresosConfirmados += precio;
        conteo.confirmadas++;
      } else if (cita.estado === 'pendiente') {
        ingresosPendientes += precio;
        conteo.pendientes++;
      } else if (cita.estado === 'cancelada') {
        ingresosPerdidos += precio;
        conteo.canceladas++;
      }

      if (!porTerapiaMap[terapia.id]) {
        porTerapiaMap[terapia.id] = {
          id: terapia.id,
          nombre: terapia.nombre,
          especialidad: terapia.especialidad,
          precio,
          cantidadCitas: 0,
          ingresosTotal: 0,
          citasCompletadas: 0,
          citasPendientes: 0,
          citasCanceladas: 0,
        };
      }
      const terapiaItem = porTerapiaMap[terapia.id];
      terapiaItem.cantidadCitas++;
      terapiaItem.ingresosTotal += precio;
      if (cita.estado === 'completada') terapiaItem.citasCompletadas++;
      if (cita.estado === 'pendiente' || cita.estado === 'confirmada') terapiaItem.citasPendientes++;
      if (cita.estado === 'cancelada') terapiaItem.citasCanceladas++;

      if (!porMedicoMap[medico.id]) {
        porMedicoMap[medico.id] = {
          id: medico.id,
          nombre: medicoUsuario?.nombreCompleto || '',
          especialidad: medico.especialidad,
          cantidadCitas: 0,
          ingresosTotal: 0,
          citasCompletadas: 0,
        };
      }
      const medicoItem = porMedicoMap[medico.id];
      medicoItem.cantidadCitas++;
      medicoItem.ingresosTotal += precio;
      if (cita.estado === 'completada') medicoItem.citasCompletadas++;
    }

    const resultado: EstadisticasFinancieras = {
      resumen: {
        ingresosCompletados: Number(ingresosCompletados.toFixed(2)),
        ingresosConfirmados: Number(ingresosConfirmados.toFixed(2)),
        ingresosPendientes: Number(ingresosPendientes.toFixed(2)),
        ingresosPerdidos: Number(ingresosPerdidos.toFixed(2)),
        ingresosTotal: Number(
          (ingresosCompletados + ingresosConfirmados + ingresosPendientes).toFixed(2)
        ),
        cantidadCitas: conteo,
      },
      porTerapia: Object.values(porTerapiaMap).sort(
        (a, b) => b.ingresosTotal - a.ingresosTotal
      ),
      porMedico: Object.values(porMedicoMap).sort(
        (a, b) => b.ingresosTotal - a.ingresosTotal
      ),
    };
    return resultado;
  }

  throw new ErrorApiLocal(404, 'Ruta de estadísticas no encontrada');
};

export async function ejecutarPeticionLocal<T>(
  ruta: string,
  opciones: RequestInit = {},
  token: string | null = null
): Promise<T> {
  const url = new URL(ruta, 'http://local.flova');
  const segmentos = url.pathname.replace(/^\/+/, '').split('/').filter(Boolean);
  const metodo = (opciones.method || 'GET').toUpperCase();
  const body = parsearBody(opciones);
  const db = leerBaseDatos();

  const recurso = segmentos[0];

  if (recurso === 'salud' && metodo === 'GET') {
    return {
      estado: 'ok',
      mensaje: 'Flova LocalStorage Activo',
      timestamp: new Date().toISOString(),
    } as T;
  }

  if (recurso === 'auth') {
    return manejarAuth(db, segmentos, metodo, body, token) as T;
  }

  if (recurso === 'terapias') {
    return manejarTerapias(db, segmentos, url.searchParams, metodo, body, token) as T;
  }

  if (recurso === 'medicos') {
    return manejarMedicos(db, segmentos, url.searchParams, metodo) as T;
  }

  if (recurso === 'citas') {
    return manejarCitas(db, segmentos, url.searchParams, metodo, body, token) as T;
  }

  if (recurso === 'usuarios') {
    return manejarUsuarios(db, segmentos, url.searchParams, metodo, body, token) as T;
  }

  if (recurso === 'estadisticas') {
    return manejarEstadisticas(db, segmentos, url.searchParams, metodo, token) as T;
  }

  throw new ErrorApiLocal(404, `Endpoint local no soportado: ${ruta}`);
}
