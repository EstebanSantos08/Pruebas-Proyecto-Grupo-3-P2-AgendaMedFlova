import { Response } from 'express';
import { EstadisticasModel } from '../models/estadisticas.model';
import { AuthRequest } from '../middlewares/auth.middleware';

export const obtenerEstadisticasAdmin = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const datos = await EstadisticasModel.obtenerResumenGeneral();

    const ingresosEsperados = datos.citasPendientesOConfirmadas.reduce(
      (total, cita) => total + Number(cita.terapia.precio),
      0
    );

    const ingresosCompletados = datos.citasCompletadasDetalle.reduce(
      (total, cita) => total + Number(cita.terapia.precio),
      0
    );

    res.json({
      usuarios: {
        total: datos.totalUsuarios,
        pacientes: datos.totalPacientes,
        medicos: datos.totalMedicos,
        admins: datos.totalAdmins,
        nuevosUltimos7Dias: datos.nuevosUltimos7Dias,
      },
      citas: {
        total: datos.totalCitas,
        pendientes: datos.citasPendientes,
        confirmadas: datos.citasConfirmadas,
        completadas: datos.citasCompletadas,
        canceladas: datos.citasCanceladas,
        recientes: datos.citasRecientes.map((cita) => ({
          id: cita.id,
          fecha: cita.fecha.toISOString().split('T')[0],
          hora: cita.hora,
          estado: cita.estado,
          paciente: cita.paciente.nombreCompleto,
          medico: cita.medico.usuario.nombreCompleto,
          terapia: cita.terapia.nombre,
          precio: Number(cita.terapia.precio),
        })),
      },
      terapias: {
        total: datos.totalTerapias,
        activas: datos.terapiasActivas,
      },
      finanzas: {
        ingresosEsperados: Number(ingresosEsperados.toFixed(2)),
        ingresosCompletados: Number(ingresosCompletados.toFixed(2)),
        ingresosPendientes: Number((ingresosEsperados - ingresosCompletados).toFixed(2)),
      },
    });
  } catch (error: any) {
    console.error('Error en obtenerEstadisticasAdmin:', error);
    res.status(500).json({ error: error.message || 'Error al obtener estadísticas' });
  }
};

export const obtenerEstadisticasFinancieras = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const mes = req.query.mes as string | undefined;
    const anio = (req.query.anio || req.query.año) as string | undefined;

    const where: any = {};
    if (mes && anio) {
      const mesNum = parseInt(mes, 10);
      const anioNum = parseInt(anio, 10);
      where.fecha = {
        gte: new Date(anioNum, mesNum - 1, 1),
        lte: new Date(anioNum, mesNum, 0),
      };
    }

    const citas = await EstadisticasModel.obtenerCitasFinancieras(where);

    let ingresosCompletados = 0;
    let ingresosConfirmados = 0;
    let ingresosPendientes = 0;
    let ingresosPerdidos = 0;
    const conteo = { completadas: 0, confirmadas: 0, pendientes: 0, canceladas: 0, total: citas.length };

    const porTerapiaMap: Record<number, any> = {};
    const porMedicoMap: Record<number, any> = {};

    for (const cita of citas) {
      const precio = Number(cita.terapia.precio);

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

      if (!porTerapiaMap[cita.terapia.id]) {
        porTerapiaMap[cita.terapia.id] = {
          id: cita.terapia.id,
          nombre: cita.terapia.nombre,
          especialidad: cita.terapia.especialidad,
          precio,
          cantidadCitas: 0,
          ingresosTotal: 0,
          citasCompletadas: 0,
          citasPendientes: 0,
          citasCanceladas: 0,
        };
      }
      const terapiaItem = porTerapiaMap[cita.terapia.id];
      terapiaItem.cantidadCitas++;
      terapiaItem.ingresosTotal += precio;
      if (cita.estado === 'completada') terapiaItem.citasCompletadas++;
      if (cita.estado === 'pendiente' || cita.estado === 'confirmada') terapiaItem.citasPendientes++;
      if (cita.estado === 'cancelada') terapiaItem.citasCanceladas++;

      if (!porMedicoMap[cita.medico.id]) {
        porMedicoMap[cita.medico.id] = {
          id: cita.medico.id,
          nombre: cita.medico.usuario.nombreCompleto,
          especialidad: cita.medico.especialidad,
          cantidadCitas: 0,
          ingresosTotal: 0,
          citasCompletadas: 0,
        };
      }
      const medicoItem = porMedicoMap[cita.medico.id];
      medicoItem.cantidadCitas++;
      medicoItem.ingresosTotal += precio;
      if (cita.estado === 'completada') medicoItem.citasCompletadas++;
    }

    const porTerapia = Object.values(porTerapiaMap).sort((a, b) => b.ingresosTotal - a.ingresosTotal);
    const porMedico = Object.values(porMedicoMap).sort((a, b) => b.ingresosTotal - a.ingresosTotal);

    res.json({
      resumen: {
        ingresosCompletados: Number(ingresosCompletados.toFixed(2)),
        ingresosConfirmados: Number(ingresosConfirmados.toFixed(2)),
        ingresosPendientes: Number(ingresosPendientes.toFixed(2)),
        ingresosPerdidos: Number(ingresosPerdidos.toFixed(2)),
        ingresosTotal: Number((ingresosCompletados + ingresosConfirmados + ingresosPendientes).toFixed(2)),
        cantidadCitas: conteo,
      },
      porTerapia,
      porMedico,
    });
  } catch (error: any) {
    console.error('Error en obtenerEstadisticasFinancieras:', error);
    res.status(500).json({ error: error.message || 'Error al obtener estadísticas financieras' });
  }
};
