import { z } from 'zod';

export const initFirstUserSchema = z.object({
  rutUsuario: z
    .string({ required_error: 'El RUT es obligatorio' })
    .min(3, 'El RUT debe tener al menos 3 caracteres')
    .max(20, 'El RUT no puede exceder 20 caracteres'),
  Nombre: z
    .string({ required_error: 'El nombre es obligatorio' })
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres'),
  Contrasena: z
    .string({ required_error: 'La contraseña es obligatoria' })
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(50, 'La contraseña no puede exceder 50 caracteres'),
});