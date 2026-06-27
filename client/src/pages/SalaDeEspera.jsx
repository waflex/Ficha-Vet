import { useState, useEffect } from 'react';
import { useDatosM } from '../context/DatosMedicos';
import { Lateral } from '../components/Sidebar';
import { useToast } from '../components/Toast';
import { FichaAtender, FichaCancelar } from '../api/salaEspera';
import { useNavigate } from 'react-router-dom';
import { Pagination, Spinner } from 'flowbite-react';
import { useAuth } from '../context/AuthContext';
import { ROLES, hasPermission, PERMISSIONS } from '../utils/roles';
import { MdOutlineMedicalServices, MdPets } from 'react-icons/md';
import { HiFilter } from 'react-icons/hi';
import {
  FiClock,
  FiUser,
  FiArrowRight,
  FiXCircle,
  FiCheckCircle,
  FiSearch,
} from 'react-icons/fi';

const estados = [
  { value: null, label: 'Todos', icon: HiFilter, color: 'gray' },
  { value: 'En Espera', label: 'Espera', icon: FiClock, color: 'amber' },
  { value: 'Ingresado', label: 'Ingresado', icon: FiArrowRight, color: 'blue' },
  { value: 'Finalizado', label: 'Finalizado', icon: FiCheckCircle, color: 'green' },
  { value: 'Cancelado', label: 'Cancelado', icon: FiXCircle, color: 'red' },
];

function SalaDeEspera() {
  const { user } = useAuth();
  const puedeCancelar = hasPermission(user, PERMISSIONS.clinical.delete);
  const { obtenerDatosM, DatosM } = useDatosM();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [filtro, setFiltro] = useState(null);
  const [search, setSearch] = useState('');
  const Navigate = useNavigate();
  const pacientesPorPagina = 9;

  useEffect(() => {
    obtenerDatosM()
      .then(() => setLoading(false))
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    obtenerDatosM();
  }, [filtro]);

  const handleFiltro = (filtroSeleccionado) => {
    setFiltro(filtroSeleccionado === filtro ? null : filtroSeleccionado);
    setCurrentPage(1);
  };

  const handelAtender = async (idPaciente) => {
    try {
      const res = await FichaAtender(idPaciente);
      if (res.status === 200) {
        addToast('Paciente ingresado a consulta', 'success');
        Navigate(`/Ficha/${idPaciente}`);
      }
    } catch (error) {
      addToast('Error al ingresar paciente', 'error');
    }
  };

  const handelCancelar = async (data) => {
    try {
      const res = await FichaCancelar(data);
      if (res.status === 200) {
        addToast('Ficha cancelada', 'success');
        obtenerDatosM();
      }
    } catch (error) {
      addToast('Error al cancelar ficha', 'error');
    }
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

  const fichas = DatosM?.Fichas || [];
  const filtradas = fichas.filter((f) => {
    if (filtro && f.Estado !== filtro) return false;
    if (search) {
      const s = search.toLowerCase();
      const nombre = f.ID_Mascota?.Nombre?.toLowerCase() || '';
      const tutor = f.ID_Tutor?.Nombre?.toLowerCase() || '';
      return nombre.includes(s) || tutor.includes(s);
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtradas.length / pacientesPorPagina));
  const startIdx = (currentPage - 1) * pacientesPorPagina;
  const actuales = filtradas.slice(startIdx, startIdx + pacientesPorPagina);

  const badgeClass = (estado) => {
    switch (estado) {
      case 'En Espera': return 'badge-en-espera';
      case 'Ingresado': return 'badge-ingresado';
      case 'Finalizado': return 'badge-finalizado';
      case 'Cancelado': return 'badge-cancelado';
      default: return 'badge-medical bg-gray-50 text-gray-600';
    }
  };

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Sala de Espera</h1>
            <p className="page-subtitle">Pacientes en espera de atención veterinaria</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between animate-slide-up">
            <div className="flex items-center gap-2 flex-wrap">
              {estados.map((est) => {
                const Icon = est.icon;
                const active = filtro === est.value;
                const colorMap = {
                  amber: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
                  blue: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
                  green: 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100',
                  red: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
                  gray: 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100',
                };
                return (
                  <button
                    key={est.label}
                    onClick={() => handleFiltro(est.value)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      active ? 'ring-2 ring-offset-1 ' + (est.value ? colorMap[est.color] : 'bg-medical-50 text-medical-700 border-medical-200') : colorMap[est.color]
                    }`}>
                    <Icon className="text-sm" />
                    {est.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Buscar paciente o tutor..."
                className="input-medical pl-9"
              />
            </div>
          </div>

          {actuales.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 animate-fade-in">
                {actuales.map((fila) => (
                  <div key={fila._id} className="card-medical p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-medical-50 rounded-lg flex items-center justify-center">
                          <MdPets className="text-medical-600 text-lg" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm">
                            {fila.ID_Mascota?.Nombre || 'Sin nombre'}
                          </h3>
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            {fila.ID_Mascota?.Especie || 'Mascota'}
                          </p>
                        </div>
                      </div>
                      <span className={badgeClass(fila.Estado)}>
                        {fila.Estado}
                      </span>
                    </div>

                    <div className="space-y-1.5 mb-4">
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <FiUser className="flex-shrink-0" />
                        <span>Tutor: {fila.ID_Tutor?.Nombre || 'Sin registro'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <FiClock className="flex-shrink-0" />
                        <span>Ingreso: {formatearTiempo(fila.Fecha)}</span>
                      </div>
                      {fila.Sintomas && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 line-clamp-2 mt-2">
                          {fila.Sintomas}
                        </p>
                      )}
                    </div>

                    {fila.Estado !== 'Cancelado' && fila.Estado !== 'Finalizado' && (
                      <div className="flex gap-2 pt-3 border-t border-gray-100">
                        <button
                          onClick={() => handelAtender(fila._id)}
                          className="btn-primary flex-1 text-xs py-2">
                          Atender
                        </button>
                        {puedeCancelar && (
                          <button
                            onClick={() => handelCancelar(fila._id)}
                            className="btn-secondary flex-1 text-xs py-2">
                            Cancelar
                          </button>
                        )}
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
              <MdOutlineMedicalServices className="text-5xl text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400 font-medium">No hay pacientes en esta sala</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                {filtro ? 'No hay resultados para el filtro seleccionado' : 'Registra una nueva consulta para comenzar'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SalaDeEspera;

function formatearTiempo(fechaCompleta) {
  if (!fechaCompleta) return '—';
  const fecha = new Date(fechaCompleta);
  const ahora = new Date();
  const diffMs = Math.abs(ahora - fecha);
  const mins = Math.floor(diffMs / 60000);

  if (mins < 60) return `Hace ${mins} min`;
  const horas = Math.floor(mins / 60);
  const rest = mins % 60;
  return `Hace ${horas}h ${rest}min`;
}