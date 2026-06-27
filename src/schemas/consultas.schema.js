import { z } from 'zod';

export const crearFichaSchema = z.object({
  rut: z.string({ required_error: 'El RUT del tutor es obligatorio' }).min(3).max(20),
  nombreTutor: z.string({ required_error: 'El nombre del tutor es obligatorio' }).min(3).max(100),
  correo: z.string().email('Correo no válido').optional().or(z.literal('')),
  celular: z.string().optional().or(z.literal('')),
  direccion: z.string().optional().or(z.literal('')),
  nombreMascota: z.string({ required_error: 'El nombre de la mascota es obligatorio' }).min(1).max(100),
  especie: z.string().optional().or(z.literal('')),
  raza: z.string().optional().or(z.literal('')),
  rutChip: z.string().optional().or(z.literal('')),
  antecedentes: z.string().optional().or(z.literal('')),
  comentarios: z.string({ required_error: 'Los síntomas son obligatorios' }).min(1, 'Debes ingresar los síntomas'),
  existenciaTutor: z.boolean().optional(),
  existenciaMascota: z.boolean().optional(),
});

export const crearControlSchema = z.object({
  valores: z.object({
    _id: z.string({ required_error: 'ID de ficha es obligatorio' }),
    Fecha: z.string({ required_error: 'La fecha es obligatoria' }),
    Estado: z.string().default('Pendiente'),
  }),
});

export const agendarControlSchema = z.object({
  _id: z.string({ required_error: 'ID del control es obligatorio' }),
  ID_Mascota: z.object({
    _id: z.string(),
    Rut_Tutor: z.object({
      _id: z.string(),
    }),
  }),
  user: z.object({
    _id: z.string(),
  }),
});

export const finalizarFichaSchema = z.object({
  Peso: z.string({ required_error: 'El peso es obligatorio' }).min(1),
  Tamaño: z.string({ required_error: 'El tamaño es obligatorio' }).min(1),
  Edad: z.string({ required_error: 'La edad es obligatoria' }).min(1),
  Diagnostico: z.string({ required_error: 'El diagnóstico es obligatorio' }).min(1),
  Mascota: z.string({ required_error: 'ID de mascota es obligatorio' }),
  Medico: z.string({ required_error: 'ID de médico es obligatorio' }),
  Temperatura: z.string().optional().or(z.literal('')),
  FrecuenciaCardiaca: z.string().optional().or(z.literal('')),
  FrecuenciaRespiratoria: z.string().optional().or(z.literal('')),
  CondicionCorporal: z.enum(['Bajo peso', 'Ideal', 'Sobrepeso', 'Obeso']).optional(),
  TipoExamen: z.string().optional().or(z.literal('')),
  PruebasDiagnosticas: z.string().optional().or(z.literal('')),
  Tratamiento: z.string().optional().or(z.literal('')),
  Observaciones: z.string().optional().or(z.literal('')),
});

export const actualizarEstadoFichaSchema = z.object({
  Estado: z.enum(['En Espera', 'Ingresado', 'Finalizado', 'Cancelado']),
  id: z.string({ required_error: 'ID de ficha es obligatorio' }),
});