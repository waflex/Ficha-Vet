import Usuario from '../models/user.model.js';

export const adminRequired = async (req, res, next) => {
  try {
    const user = await Usuario.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'Usuario no encontrado' });
    if (user.tipoUsuario !== '1') return res.status(403).json({ message: 'Acceso denegado. Se requiere rol de Administrador' });
    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};