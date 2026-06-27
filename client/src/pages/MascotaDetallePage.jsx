import { Lateral } from '../components/Sidebar';
import { useEffect, useState } from 'react';
import { Spinner, Tabs } from 'flowbite-react';
import { useParams } from 'react-router-dom';
import { useMascotas } from '../context/MascotasContext';
import { MdPets, MdMedicalServices, MdOutlineDescription, MdOutlineHistory } from 'react-icons/md';
import { FaPaw } from 'react-icons/fa';
import { FiUser } from 'react-icons/fi';

const MascotaDetallePage = () => {
  const { Mascotas, getMascotas, getMascotaById } = useMascotas();
  const [loading, setLoading] = useState(true);
  const [mascota, setMascota] = useState(null);
  const { id } = useParams();

  useEffect(() => {
    if (Mascotas?.mascotas) {
      const encontrada = Mascotas.mascotas.find((m) => m._id === id);
      if (encontrada) {
        setMascota(encontrada);
        setLoading(false);
      } else {
        getMascotaById(id).then((res) => {
          setMascota(res);
          setLoading(false);
        }).catch(() => setLoading(false));
      }
    } else {
      getMascotas().then(() => {
        setTimeout(() => {
          const encontrada = Mascotas?.mascotas?.find((m) => m._id === id);
          if (encontrada) setMascota(encontrada);
          setLoading(false);
        }, 200);
      });
    }
  }, [id, Mascotas]);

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

  if (!mascota) {
    return (
      <div className="page-container">
        <Lateral />
        <div className="main-content flex items-center justify-center">
          <div className="card-medical p-12 text-center animate-fade-in">
            <MdPets className="text-5xl text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Paciente no encontrado</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-5xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-medical-50 rounded-xl flex items-center justify-center">
                <MdPets className="text-medical-600 text-lg" />
              </div>
              <div>
                <h1 className="page-title mb-0">{mascota.Nombre}</h1>
                <p className="text-sm text-gray-400">
                  {mascota.Especie || 'Especie no especificada'}
                  {mascota.Raza ? ` — ${mascota.Raza}` : ''}
                </p>
              </div>
            </div>
          </div>

          <Tabs.Group style="underline" className="mb-6 animate-slide-up">
            <Tabs.Item title="Información General" icon={FaPaw}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="card-medical p-5">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display mb-3">Paciente</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Nombre</span>
                      <span className="font-medium text-gray-800">{mascota.Nombre}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Especie</span>
                      <span>{mascota.Especie || '—'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Raza</span>
                      <span>{mascota.Raza || '—'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Sexo</span>
                      <span>{mascota.Sexo || '—'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Color</span>
                      <span>{mascota.Color || '—'}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-400">Castrado</span>
                      <span>{mascota.Castrado ? 'Sí' : 'No'}</span>
                    </div>
                  </div>
                </div>

                <div className="card-medical p-5">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display mb-3 flex items-center gap-2">
                    <FiUser className="text-medical-500" />
                    Tutor
                  </h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Nombre</span>
                      <span className="font-medium text-gray-800">{mascota.Rut_Tutor?.Nombre || '—'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400">Contacto</span>
                      <span>{mascota.Rut_Tutor?.Celular || '—'}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-400">Dirección</span>
                      <span className="truncate max-w-[200px]">{mascota.Rut_Tutor?.Direccion || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="card-medical p-5 md:col-span-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display mb-3">Información Adicional</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="text-gray-400">Fecha de Nacimiento</span>
                      <p className="font-medium text-gray-800">{formatearFecha(mascota.FechaNacimiento)}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Alergias</span>
                      <p className="font-medium text-gray-800">{mascota.Alergias || 'No registradas'}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Última Visita</span>
                      <p className="font-medium text-gray-800">{mascota.UltimaVisita ? formatearFecha(mascota.UltimaVisita) : '—'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Tabs.Item>

            <Tabs.Item title="Fichas Médicas" icon={MdOutlineDescription}>
              <div className="card-medical p-6 text-center">
                <MdOutlineDescription className="text-4xl text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">Historial de fichas médicas</p>
                <p className="text-xs text-gray-400 mt-1">Aquí se mostrarán las fichas asociadas</p>
              </div>
            </Tabs.Item>

            <Tabs.Item title="Historial" icon={MdOutlineHistory}>
              <div className="card-medical p-6 text-center">
                <MdOutlineHistory className="text-4xl text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">Historial clínico</p>
                <p className="text-xs text-gray-400 mt-1">Consultas, vacunas, y más</p>
              </div>
            </Tabs.Item>

            <Tabs.Item title="Tratamientos" icon={MdMedicalServices}>
              <div className="card-medical p-6 text-center">
                <MdMedicalServices className="text-4xl text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">Tratamientos activos</p>
                <p className="text-xs text-gray-400 mt-1">Medicamentos, dosis y recetas</p>
              </div>
            </Tabs.Item>
          </Tabs.Group>
        </div>
      </div>
    </div>
  );
};

export default MascotaDetallePage;

function formatearFecha(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;
}