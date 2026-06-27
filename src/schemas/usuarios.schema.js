import { z } from 'zod';

export const actualizarUsuarioSchema = z.object({
  Nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres').max(100).optional(),
  tipoUsuario: z.string().refine((val) => ['1', '2', '3'].includes(val), {
    message: 'Tipo de usuario no válido',
  }).optional(),
  rutUsuario: z.string().optional(),
});

export const cambiarContrasenaSchema = z.object({
  rutUsuario: z
    .string({ required_error: 'El RUT es obligatorio para restablecer' })
    .min(3),
  ContrasenaNueva: z
    .string()
    .min(6, 'La nueva contraseña debe tener al menos 6 caracteres')
    .optional(),
});