import { useState } from 'react';
import { Button, Modal } from 'flowbite-react';
import { HiUserCircle } from 'react-icons/hi';
import { actualizarUsuario, restablecerContrasena } from '../api/Usuarios';
import { useToast } from './Toast';
import { useAuth } from '../context/AuthContext';
import { FiEdit3, FiSave, FiLock, FiX } from 'react-icons/fi';

const ModificarUsuario = (Data) => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [openModal, setOpenModal] = useState(false);
  const [formData, setFormData] = useState({
    Nombre: Data.Nombre,
    rutUsuario: Data.rutUsuario,
    tipoUsuario: Data.tipoUsuario,
  });

  const handleChange = (e) => {
    let { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleModificar = async () => {
    try {
      const modifiedData = {};
      for (const key in formData) {
        if (Data[key] !== formData[key]) modifiedData[key] = formData[key];
      }
      const response = await actualizarUsuario(Data.id, modifiedData);
      if (response.status === 200) addToast('Cambios guardados', 'success');
      setOpenModal(false);
    } catch (error) {
      addToast('Error al guardar cambios', 'error');
    }
  };

  const handleRestablecer = async () => {
    try {
      const response = await restablecerContrasena(Data.id, Data);
      if (response.status === 200) addToast('Contraseña restablecida', 'success');
      setOpenModal(false);
    } catch (error) {
      addToast('Error al restablecer contraseña', 'error');
    }
  };

  return (
    <>
      <button onClick={() => setOpenModal(true)} className="btn-secondary text-xs flex items-center gap-1">
        <FiEdit3 /> Modificar
      </button>
      <Modal show={openModal} size="md" popup position="center" onClose={() => setOpenModal(false)}>
        <Modal.Header className="border-b border-gray-100 px-6 py-4">
          <span className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display">Modificar Usuario</span>
        </Modal.Header>
        <Modal.Body>
          <div className="space-y-5">
            <div>
              <label className="label-medical">Nombre Usuario</label>
              <input
                type="text"
                id="Nombre"
                name="Nombre"
                value={formData.Nombre}
                onChange={handleChange}
                className="input-medical"
                required
              />
            </div>
            <div>
              <label className="label-medical">RUT</label>
              <input
                type="text"
                id="rut"
                name="rutUsuario"
                value={formData.rutUsuario}
                disabled
                className="input-medical bg-gray-50 text-gray-400"
              />
              <p className="text-xs text-gray-400 mt-1">Para modificar el RUT, contacte a soporte</p>
            </div>
            <div>
              <label className="label-medical">Tipo de Usuario</label>
              <select
                name="tipoUsuario"
                onChange={handleChange}
                defaultValue={tipoUsuario(formData.tipoUsuario)}
                disabled={formData.rutUsuario === user.rutUsuario}
                className="input-medical">
                <option value="1">Administrador</option>
                <option value="2">Docente</option>
                <option value="3">Alumno</option>
              </select>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-t border-gray-100 px-6 py-4">
          <div className="flex gap-2 w-full">
            <button onClick={handleModificar} className="btn-primary text-xs flex items-center gap-1">
              <FiSave /> Guardar
            </button>
            <button onClick={handleRestablecer} className="btn-secondary text-xs flex items-center gap-1">
              <FiLock /> Restablecer Contraseña
            </button>
            <button onClick={() => setOpenModal(false)} className="btn-secondary text-xs flex items-center gap-1 ml-auto">
              <FiX /> Cancelar
            </button>
          </div>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ModificarUsuario;

function tipoUsuario(tipoUsuario) {
  switch (tipoUsuario) {
    case 'Administrador': return 1;
    case 'Docente': return 2;
    case 'Alumno': return 3;
    default: return 1;
  }
}