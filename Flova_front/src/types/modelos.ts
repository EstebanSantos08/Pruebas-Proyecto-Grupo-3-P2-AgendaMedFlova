export type RolUsuario = 'paciente' | 'medico' | 'admin';

export type EstadoCita = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';

export interface MedicoResumen {
  id: number;
  especialidad: string;
  numeroLicencia: string;
  calificacion: number;
  pacientesAtendidos: number;
}

export interface Usuario {
  id: number;
  cedula: string;
  username: string;
  nombreCompleto: string;
  email: string | null;
  telefono: string | null;
  tipoSeguro: string;
  rol: RolUsuario;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
  medico?: MedicoResumen;
}

export interface HorarioAtencion {
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
}

export interface Medico {
  id: number;
  usuarioId: number;
  nombreCompleto: string;
  cedula: string;
  email: string | null;
  telefono: string | null;
  especialidad: string;
  numeroLicencia: string;
  calificacion: number;
  pacientesAtendidos: number;
  horarioAtencion: HorarioAtencion[];
}

export interface Terapia {
  id: number;
  nombre: string;
  descripcion: string;
  especialidad: string;
  duracion: number;
  precio: number;
  imagen: string | null;
  activa: boolean;
}

export interface Cita {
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
  paciente?: {
    id: number;
    nombreCompleto: string;
    cedula: string;
    email: string | null;
    telefono: string | null;
    tipoSeguro: string;
  };
  medico?: {
    id: number;
    nombreCompleto: string;
    especialidad: string;
    numeroLicencia: string;
    calificacion: number;
  };
  terapia?: {
    id: number;
    nombre: string;
    descripcion: string;
    especialidad: string;
    duracion: number;
    precio: number;
  };
}

export interface HorarioDisponible {
  fecha: string;
  hora: string;
  disponible: boolean;
  medicoId: number;
}

export interface EstadisticasAdmin {
  usuarios: {
    total: number;
    pacientes: number;
    medicos: number;
    admins: number;
    nuevosUltimos7Dias: number;
  };
  citas: {
    total: number;
    pendientes: number;
    confirmadas: number;
    completadas: number;
    canceladas: number;
    recientes: Array<{
      id: number;
      fecha: string;
      hora: string;
      estado: EstadoCita;
      paciente: string;
      medico: string;
      terapia: string;
      precio: number;
    }>;
  };
  terapias: {
    total: number;
    activas: number;
  };
  finanzas: {
    ingresosEsperados: number;
    ingresosCompletados: number;
    ingresosPendientes: number;
  };
}

export interface EstadisticasFinancieras {
  resumen: {
    ingresosCompletados: number;
    ingresosConfirmados: number;
    ingresosPendientes: number;
    ingresosPerdidos: number;
    ingresosTotal: number;
    cantidadCitas: {
      completadas: number;
      confirmadas: number;
      pendientes: number;
      canceladas: number;
      total: number;
    };
  };
  porTerapia: Array<{
    id: number;
    nombre: string;
    especialidad: string;
    precio: number;
    cantidadCitas: number;
    ingresosTotal: number;
    citasCompletadas: number;
    citasPendientes: number;
    citasCanceladas: number;
  }>;
  porMedico: Array<{
    id: number;
    nombre: string;
    especialidad: string;
    cantidadCitas: number;
    ingresosTotal: number;
    citasCompletadas: number;
  }>;
}
