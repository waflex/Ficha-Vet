import { Lateral } from '../components/Sidebar';
import { useEffect, useState } from 'react';
import { Checkbox, Spinner, Pagination } from 'flowbite-react';
import { BsTelephoneOutboundFill, BsWhatsapp } from 'react-icons/bs';
import { useControles } from '../context/ControlesContext';
import { useAuth } from '../context/AuthContext';
import { ROLES, hasPermission, PERMISSIONS } from '../utils/roles';
import { FiSearch, FiCalendar } from 'react-icons/fi';
import { MdPets } from 'react-icons/md';

function ListadoControles() {
  const { user } = useAuth();
  const puedeCancelar = hasPermission(user, PERMISSIONS.clinical.delete);
  const { controles, getControles, cancelarControles, agendarControl } = useControles();
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [inputValue, setInputValue] = useState('');
  const [filteredControles, setFilteredControles] = useState([]);
  const [selectedControls, setSelectedControls] = useState({});
  const controlesPorPagina = 9;

  useEffect(() => {
    getControles().then(() => setLoading(false)).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const filtered = controles.filter((c) =>
      c.ID_Mascota?.Nombre?.toLowerCase().includes(inputValue.toLowerCase())
    );
    setFilteredControles(filtered);
    setCurrentPage(1);
  }, [controles, inputValue]);

  const handleCheckboxChange = (id) => {
    setSelectedControls((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCancelSelected = () => {
    cancelarControles(selectedControls);
    window.location.reload();
  };

  const handleAgendar = (data) => {
    agendarControl(data);
  };

  if (loading) {
    return (
      <div className="page-container">
        <Lateral />
        <div className="main-content flex items-center justify-center">
          <Spinner size="xl" />
        </div>
      </div>
    );
  }

  const areAnyControlsSelected = Object.values(selectedControls).some(Boolean);
  const controlesToDisplay = inputValue ? filteredControles : controles;
  const totalPages = Math.max(1, Math.ceil(controlesToDisplay.length / controlesPorPagina));
  const startIdx = (currentPage - 1) * controlesPorPagina;
  const actuales = controlesToDisplay.slice(startIdx, startIdx + controlesPorPagina);

  const badgeEstado = (estado) => {
    switch (estado) {
      case 'Pendiente': return 'badge-pendiente';
      case 'Agendado': return 'badge-agendado';
      case 'Cancelado': return 'badge-cancelado';
      case 'Realizado': return 'badge-finalizado';
      default: return 'badge-medical';
    }
  };

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Controles</h1>
            <p className="page-subtitle">Próximos controles y seguimiento de pacientes</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between animate-slide-up">
            <div className="relative w-full sm:w-64">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Buscar por paciente..."
                className="input-medical pl-9"
              />
            </div>
            {areAnyControlsSelected && puedeCancelar && (
              <div className="flex gap-2">
                <button onClick={handleCancelSelected} className="btn-secondary text-xs">Cancelar seleccionados</button>
              </div>
            )}
          </div>

          {actuales.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 animate-fade-in">
                {actuales.map((control) => (
                  <div key={control._id} className={`card-medical p-5 ${control.Estado === 'Cancelado' ? 'opacity-60' : ''}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-medical-50 rounded-lg flex items-center justify-center">
                          <MdPets className="text-medical-600 text-lg" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm">
                            {control.ID_Mascota?.Nombre || 'Sin nombre'}
                          </h3>
                          <p className="text-xs text-gray-400">Tutor: {control.ID_Mascota?.Rut_Tutor?.Nombre}</p>
                        </div>
                      </div>
                      <span className={badgeEstado(control.Estado)}>{control.Estado}</span>
                    </div>

                    <div className="space-y-1 mb-4">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <FiCalendar className="flex-shrink-0" />
                        <span>{formatearFecha(control.Fecha)} — {formatearHora(control.Fecha)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <BsTelephoneOutboundFill />
                        <span>{control.ID_Mascota?.Rut_Tutor?.Celular || 'Sin teléfono'}</span>
                      </div>
                      {control.ID_Mascota?.Rut_Tutor?.Celular && (
                        <div className="flex gap-2 mt-2">
                          <a href={`tel:${control.ID_Mascota?.Rut_Tutor?.Celular}`}
                             className="btn-secondary text-xs py-1 px-3 flex items-center gap-1">
                            <BsTelephoneOutboundFill /> Llamar
                          </a>
                          <a href={`https://wa.me/${control.ID_Mascota?.Rut_Tutor?.Celular}?text=Hola%20${control.ID_Mascota?.Nombre}%20tiene%20un%20control%20el%20${formatearFecha(control.Fecha)}`}
                             target="_blank" rel="noopener noreferrer"
                             className="btn-secondary text-xs py-1 px-3 flex items-center gap-1">
                            <BsWhatsapp /> WhatsApp
                          </a>
                        </div>
                      )}
                    </div>

                    {control.Estado !== 'Agendado' && (
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        {control.Estado !== 'Cancelado' && (
                          <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer">
                            <Checkbox
                              checked={selectedControls[control._id] || false}
                              onChange={() => handleCheckboxChange(control._id)}
                            />
                            Seleccionar
                          </label>
                        )}
                        <button
                          onClick={() => { control.user = user; handleAgendar(control); }}
                          className="btn-primary text-xs py-1.5 px-3 ml-auto">
                          Agendar
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-6 flex justify-center">
                  <Pagination
                    layout="pagination"
                    currentPage={currentPage}
                    totalPages={totalPages}
                    previousLabel="Anterior"
                    nextLabel="Siguiente"
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="card-medical p-12 text-center animate-fade-in">
              <FiCalendar className="text-5xl text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No hay controles próximos</p>
              <p className="text-sm text-gray-400 mt-1">Los controles aparecerán aquí cuando sean agendados</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ListadoControles;

function formatearFecha(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
}

function formatearHora(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}