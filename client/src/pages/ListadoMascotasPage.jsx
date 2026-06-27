import { Lateral } from '../components/Sidebar';
import { useEffect, useState } from 'react';
import { Spinner, Pagination } from 'flowbite-react';
import { useMascotas } from '../context/MascotasContext';
import { Link } from 'react-router-dom';
import { MdPets } from 'react-icons/md';
import { FiSearch } from 'react-icons/fi';

const ListadoMascotasPage = () => {
  const { Mascotas, getMascotas } = useMascotas();
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [inputValue, setInputValue] = useState('');
  const [filteredMascotas, setFilteredMascotas] = useState([]);
  const mascotasPorPagina = 12;

  useEffect(() => {
    getMascotas().then(() => setLoading(false)).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (Mascotas?.mascotas) {
      const filtered = Mascotas.mascotas.filter((m) =>
        m.Nombre?.toLowerCase().includes(inputValue.toLowerCase())
      );
      setFilteredMascotas(filtered);
    }
  }, [Mascotas, inputValue]);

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

  const totalPages = Math.max(1, Math.ceil(filteredMascotas.length / mascotasPorPagina));
  const startIdx = (currentPage - 1) * mascotasPorPagina;
  const actuales = filteredMascotas.slice(startIdx, startIdx + mascotasPorPagina);

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Pacientes</h1>
            <p className="page-subtitle">Listado completo de mascotas registradas</p>
          </div>

          <div className="relative w-full sm:w-64 mb-6 animate-slide-up">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={inputValue}
              onChange={(e) => { setInputValue(e.target.value); setCurrentPage(1); }}
              placeholder="Buscar por nombre..."
              className="input-medical pl-9"
            />
          </div>

          {actuales.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 animate-fade-in">
                {actuales.map((mascota) => (
                  <Link
                    to={`Mascota/${mascota._id}`}
                    key={mascota._id}
                    className="card-medical p-4 text-center group hover:-translate-y-0.5">
                    <div className="w-12 h-12 bg-medical-50 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                      <MdPets className="text-medical-600 text-xl" />
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm truncate">{mascota.Nombre}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{mascota.Especie || '—'}</p>
                    <p className="text-xs text-gray-400 truncate">{mascota.Rut_Tutor?.Nombre || 'Sin tutor'}</p>
                  </Link>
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
                    onPageChange={(p) => { setCurrentPage(p); window.scrollTo(0, 0); }}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="card-medical p-12 text-center animate-fade-in">
              <MdPets className="text-5xl text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No hay pacientes registrados</p>
              <p className="text-sm text-gray-400 mt-1">Las mascotas aparecerán aquí cuando sean registradas</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListadoMascotasPage;