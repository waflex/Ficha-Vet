import { Lateral } from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { getRoleName } from '../utils/roles';
import {
  MdPets,
  MdOutlineMedicalServices,
  MdCalendarToday,
} from 'react-icons/md';
import { HiClipboardList, HiHeart } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';

const quickActions = [
  {
    label: 'Nueva Consulta',
    icon: HiClipboardList,
    path: '/IngresoPage',
    color: 'bg-medical-500',
  },
  {
    label: 'Sala de Espera',
    icon: HiHeart,
    path: '/SalaDeEspera',
    color: 'bg-amber-500',
  },
  {
    label: 'Pacientes',
    icon: MdPets,
    path: '/ListadoFichasMedicas',
    color: 'bg-emerald-500',
  },
  {
    label: 'Controles',
    icon: MdCalendarToday,
    path: '/ListadoControles',
    color: 'bg-cyan-500',
  },
];

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="mb-8 animate-fade-in">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-8 h-8 bg-medical-100 rounded-lg flex items-center justify-center">
                <MdOutlineMedicalServices className="text-medical-600 text-lg" />
              </div>
              <div>
                <h1 className="page-title dark:text-gray-200">
                  Bienvenido, {user?.Nombre?.split(' ')[0]}
                </h1>
                <p className="page-subtitle">
                  Panel de control del sistema de gestión veterinaria
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-slide-up">
            {quickActions.map((action) => (
              <button
                key={action.path}
                onClick={() => navigate(action.path)}
                className="card-medical p-5 flex items-center gap-4 cursor-pointer group text-left">
                <div
                  className={`${action.color} w-12 h-12 rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-200`}>
                  <action.icon className="text-xl" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {action.label}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    Acceso rápido
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="card-medical p-6 animate-slide-up mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 font-display mb-4">
              Acerca del Sistema
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  Sistema integral para la gestión de registros médicos
                  veterinarios. Administra pacientes, consultas, controles y más
                  desde un solo lugar.
                </p>
                <ul className="space-y-2">
                  {[
                    'Registro de pacientes y tutores',
                    'Historial clínico completo',
                    'Control de citas y seguimiento',
                    'Herramientas clínicas auxiliares',
                  ].map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <div className="w-1.5 h-1.5 bg-medical-500 rounded-full" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-medical-50 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-medical-800 mb-3">
                  Resumen del Sistema
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Versión
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      1.0.0
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Usuario
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {getRoleName(user?.TipoUsuario)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Institución
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      IP Valle Central
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-gray-400 dark:text-gray-600 py-4">
            Ficha-Vet &copy; {new Date().getFullYear()} — IP Valle Central, La
            Serena
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
