import { useEffect, useState } from 'react';
import { useUsers } from '../context/UsersContext';
import { Lateral } from '../components/Sidebar';
import ModificarUsuario from '../components/ModificarUsuario';
import RegistroUser from '../components/RegistroUser';
import { FiUsers, FiSearch, FiTrash2, FiUserPlus } from 'react-icons/fi';
import { HiFilter } from 'react-icons/hi';

function Usuarios() {
  const [filtro, setFiltro] = useState(null);
  const { users, getUsers } = useUsers();
  const [inputValue, setInputValue] = useState('');

  const handleFiltroQuit = () => { setFiltro(null); };
  const handleFiltroAdmin = () => { setFiltro(filtro === 'Administrador' ? null : 'Administrador'); };
  const handleFiltroDocente = () => { setFiltro(filtro === 'Docente' ? null : 'Docente'); };
  const handleFiltroAlumno = () => { setFiltro(filtro === 'Alumno' ? null : 'Alumno'); };

  useEffect(() => { getUsers(); }, []);

  const usuariosFiltrados = (users.Usuarios || []).filter((usuario) => {
    if (filtro && verificarTipoUsuario(usuario.tipoUsuario) !== filtro) return false;
    if (inputValue && !usuario.Nombre?.toLowerCase().includes(inputValue.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Usuarios</h1>
            <p className="page-subtitle">Gestión de usuarios del sistema</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between animate-slide-up">
            <div className="relative w-full sm:w-64">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Buscar por nombre..."
                className="input-medical pl-9"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleFiltroAdmin}
                className={`btn-secondary text-xs ${filtro === 'Administrador' ? 'ring-2 ring-medical-400' : ''}`}>
                Admin
              </button>
              <button
                onClick={handleFiltroDocente}
                className={`btn-secondary text-xs ${filtro === 'Docente' ? 'ring-2 ring-medical-400' : ''}`}>
                Docente
              </button>
              <button
                onClick={handleFiltroAlumno}
                className={`btn-secondary text-xs ${filtro === 'Alumno' ? 'ring-2 ring-medical-400' : ''}`}>
                Alumno
              </button>
              {filtro && (
                <button onClick={handleFiltroQuit} className="btn-secondary text-xs flex items-center gap-1">
                  <HiFilter /> Quitar filtro
                </button>
              )}
              <RegistroUser />
            </div>
          </div>

          {usuariosFiltrados.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
              {usuariosFiltrados.map((fila) => (
                <div key={fila._id} className="card-medical p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-medical-50 rounded-lg flex items-center justify-center">
                      <FiUsers className="text-medical-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-sm truncate">{fila.Nombre}</h3>
                      <span className={`badge-medical text-xs ${verificarTipoUsuario(fila.tipoUsuario) === 'Administrador' ? 'badge-agendado' : verificarTipoUsuario(fila.tipoUsuario) === 'Docente' ? 'badge-pendiente' : 'badge-finalizado'}`}>
                        {verificarTipoUsuario(fila.tipoUsuario)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1 text-xs text-gray-500 mb-4">
                    <p>RUT: {fila.rutUsuario}</p>
                    <p>Última conexión: {calcularTiempo(fila.ultimaConexion)}</p>
                  </div>
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <ModificarUsuario
                      Nombre={fila.Nombre}
                      id={fila._id}
                      rutUsuario={fila.rutUsuario}
                      tipoUsuario={verificarTipoUsuario(fila.tipoUsuario)}
                    />
                    <button className="btn-secondary text-xs flex items-center gap-1">
                      <FiTrash2 /> Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card-medical p-12 text-center animate-fade-in">
              <FiUsers className="text-5xl text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No hay usuarios registrados</p>
              <p className="text-sm text-gray-400 mt-1">Los usuarios aparecerán aquí cuando sean creados</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Usuarios;

function calcularTiempo(fechaCompleta) {
  if (!fechaCompleta) return 'Desconocido';
  const fecha = new Date(fechaCompleta);
  const fechaBase = new Date('1900-01-01T00:00:00.000Z');
  if (fecha.getTime() === fechaBase.getTime()) return 'Nunca';
  const minutos = Math.floor((Date.now() - fecha.getTime()) / 60000);
  if (minutos < 60) return `Hace ${minutos} minutos`;
  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;
  return `Hace ${horas}h ${mins}m`;
}

function verificarTipoUsuario(tipoUsuario) {
  switch (tipoUsuario) {
    case '1': return 'Administrador';
    case '2': return 'Docente';
    case '3': return 'Alumno';
    default: return 'Tipo no válido';
  }
}