import Usuario from '../models/user.model.js';
import bcrypt from 'bcryptjs';

export const checkSetupStatus = async (req, res) => {
  try {
    const userCount = await Usuario.countDocuments();
    res.json({ needsSetup: userCount === 0, userCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const initFirstUser = async (req, res) => {
  try {
    const userCount = await Usuario.countDocuments();
    if (userCount > 0) {
      return res.status(400).json({ message: 'El sistema ya tiene usuarios' });
    }

    const { rutUsuario, Nombre, Contrasena } = req.body;

    if (!rutUsuario || !Nombre || !Contrasena) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios' });
    }

    if (Contrasena.length < 6) {
      return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const passwordHash = await bcrypt.hash(Contrasena, 10);
    const newUser = new Usuario({
      rutUsuario,
      Nombre,
      Contrasena: passwordHash,
      tipoUsuario: '1',
      ultimaConexion: new Date(),
    });

    const userSaved = await newUser.save();

    const { createAccessToken } = await import('../libs/jwt.js');
    const token = await createAccessToken({ id: userSaved._id });
    res.cookie('token', token);

    res.status(201).json({
      message: 'Administrador creado exitosamente',
      user: {
        _id: userSaved._id,
        rutUsuario: userSaved.rutUsuario,
        Nombre: userSaved.Nombre,
        TipoUsuario: userSaved.tipoUsuario,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'El RUT ya está registrado' });
    }
    res.status(500).json({ message: error.message });
  }
};