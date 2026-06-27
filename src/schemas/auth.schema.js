import { z } from 'zod';

export const registerSchema = z.object({
  rutUsuario: z
    .string({ required_error: 'El RUT es obligatorio' })
    .min(3, 'El RUT debe tener al menos 3 caracteres')
    .max(20, 'El RUT no puede exceder 20 caracteres'),
  Nombre: z
    .string({ required_error: 'El nombre es obligatorio' })
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres'),
  TipoUsuario: z
    .string({ required_error: 'Debes seleccionar un tipo de usuario' })
    .refine((val) => ['1', '2', '3'].includes(val), {
      message: 'Tipo de usuario no válido (1=Admin, 2=Docente, 3=Alumno)',
    }),
});

export const loginSchema = z.object({
  rutUsuario: z
    .string({ required_error: 'Debes ingresar un RUT' })
    .min(1, 'El RUT es obligatorio'),
  Contrasena: z
    .string({ required_error: 'Debes ingresar una contraseña' })
    .min(1, 'La contraseña es obligatoria'),
});