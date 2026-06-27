import { Modal } from 'flowbite-react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { FiUserPlus, FiSave, FiX, FiCopy, FiCheck } from 'react-icons/fi';
import { formatRut, cleanRut } from '../utils/formatters';

function RegistroUser() {
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const { regUser, errors: regErrors } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [copied, setCopied] = useState(false);

  const copyCredentials = () => {
    const text = `Usuario: ${successData.rut}\nContraseña: ${successData.contrasena}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await regUser({ ...values, rutUsuario: cleanRut(values.rutUsuario) });
      if (res?.data) {
        setSuccessData({
          nombre: res.data.nombreUsuario,
          rut: values.rutUsuario,
          contrasena: res.data.contrasenaTemporal,
        });
      }
    } catch (error) {
      setOpenModal(false);
    }
  });

  const cerrarSuccess = () => {
    setSuccessData(null);
    setOpenModal(false);
  };

  return (
    <>
      <button onClick={() => setOpenModal(true)} className="btn-primary text-xs flex items-center gap-1">
        <FiUserPlus /> Agregar Usuario
      </button>

      <Modal show={openModal && !successData} size="md" popup position="center" onClose={() => setOpenModal(false)}>
        <Modal.Header className="border-b border-gray-100 px-6 py-4">
          <span className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display">Registro de Usuario</span>
        </Modal.Header>
        <Modal.Body>
          {regErrors.length > 0 && (
            <div className="mb-4 space-y-1">
              {regErrors.map((error, i) => (
                <div key={i} className="bg-red-50 border border-red-200 text-red-700 text-xs p-2 rounded-lg">
                  {typeof error === 'object' ? error.message || JSON.stringify(error) : error}
                </div>
              ))}
            </div>
          )}
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="label-medical">RUT Usuario</label>
              <input type="text" {...register('rutUsuario', { required: true })} onChange={(e) => setValue('rutUsuario', formatRut(e.target.value), { shouldValidate: true })} className="input-medical" placeholder="12.345.678-9" />
              {errors.rutUsuario && <p className="text-red-500 text-xs mt-1">Debes ingresar un RUT</p>}
            </div>
            <div>
              <label className="label-medical">Nombre Usuario</label>
              <input type="text" {...register('Nombre', { required: true })} className="input-medical" placeholder="Nombre completo" />
              {errors.Nombre && <p className="text-red-500 text-xs mt-1">Debes ingresar un nombre</p>}
            </div>
            <div>
              <label className="label-medical">Tipo de Usuario</label>
              <select defaultValue="1" {...register('TipoUsuario', { required: true })} className="input-medical">
                <option value="1">Administrador</option>
                <option value="2">Docente</option>
                <option value="3">Alumno</option>
              </select>
              {errors.TipoUsuario && <p className="text-red-500 text-xs mt-1">Debes seleccionar un tipo</p>}
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer className="border-t border-gray-100 px-6 py-4">
          <div className="flex gap-2 w-full">
            <button onClick={handleSubmit(onSubmit)} className="btn-primary text-xs flex items-center gap-1">
              <FiSave /> Guardar
            </button>
            <button onClick={() => setOpenModal(false)} className="btn-secondary text-xs flex items-center gap-1 ml-auto">
              <FiX /> Cancelar
            </button>
          </div>
        </Modal.Footer>
      </Modal>

      <Modal show={!!successData} size="md" popup position="center" onClose={cerrarSuccess}>
        <Modal.Header className="border-b border-gray-100 px-6 py-4">
          <span className="text-base font-semibold text-green-700 font-display flex items-center gap-2">
            <FiCheck className="text-green-500" /> Usuario Creado
          </span>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center space-y-4">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <FiCheck className="text-green-600 text-2xl" />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              El usuario ha sido registrado correctamente. Entrega estas credenciales al nuevo usuario:
            </p>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-3 text-left">
              <div>
                <p className="text-2xs text-gray-400 uppercase tracking-wider font-semibold">Nombre</p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{successData?.nombre}</p>
              </div>
              <div>
                <p className="text-2xs text-gray-400 uppercase tracking-wider font-semibold">Usuario (RUT)</p>
                <p className="text-sm font-mono font-medium text-gray-900 dark:text-gray-100">{successData?.rut}</p>
              </div>
              <div>
                <p className="text-2xs text-gray-400 uppercase tracking-wider font-semibold">Contraseña temporal</p>
                <p className="text-sm font-mono font-medium text-medical-700 dark:text-medical-300">{successData?.contrasena}</p>
              </div>
            </div>
            <button onClick={copyCredentials} className="btn-secondary text-xs flex items-center gap-1 mx-auto">
              {copied ? <><FiCheck /> Copiado</> : <><FiCopy /> Copiar credenciales</>}
            </button>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-t border-gray-100 px-6 py-4">
          <button onClick={cerrarSuccess} className="btn-primary text-xs mx-auto">
            Listo
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default RegistroUser;