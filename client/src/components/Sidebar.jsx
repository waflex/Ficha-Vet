import { Sidebar, Spinner } from 'flowbite-react';
import { ThemeToggle } from './ThemeToggle';
import {
  HiHome,
  HiClipboard,
  HiUser,
  HiHeart,
  HiUserGroup,
  HiKey,
  HiCalculator,
  HiMenu,
  HiX,
  HiCog,
} from 'react-icons/hi';
import { BsCalendarCheckFill } from 'react-icons/bs';
import { MdOutlinePets, MdPets } from 'react-icons/md';
import { TbPremiumRights } from 'react-icons/tb';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ROLES, hasPermission } from '../utils/roles';

export const Lateral = () => {
  const { user, loading, logout } = useAuth();
  const [userLoaded, setUserLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (!loading && user) {
      setUserLoaded(true);
    }
  }, [loading, user]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const isActive = (path) => {
    if (path === '/Home') return location.pathname === '/Home';
    return location.pathname.startsWith(path);
  };

  if (loading || !userLoaded) {
    return (
      <div className="flex h-full items-center justify-center bg-white">
        <Spinner size="xl" />
      </div>
    );
  }

  const NavContent = () => (
    <>
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-medical-600 rounded-lg flex items-center justify-center text-white">
            <MdPets className="text-lg" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display">Ficha-Vet</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Gestión Veterinaria</p>
          </div>
        </div>
      </div>

      <div className="px-3 py-2">
        <p className="text-2xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-3 mb-1">
          Módulos
        </p>
        <Sidebar.ItemGroup>
          <Sidebar.Item href="/Home" icon={HiHome} active={isActive('/Home')}>
            Inicio
          </Sidebar.Item>
          <Sidebar.Item href="/SalaDeEspera" icon={HiHeart} active={isActive('/SalaDeEspera')}>
            Sala de Espera
          </Sidebar.Item>
          <Sidebar.Item href="/IngresoPage" icon={HiClipboard} active={isActive('/IngresoPage')}>
            Nueva Consulta
          </Sidebar.Item>
          <Sidebar.Item href="/ListadoFichasMedicas" icon={MdOutlinePets} active={isActive('/ListadoFichasMedicas')}>
            Pacientes
          </Sidebar.Item>
          <Sidebar.Item href="/ListadoControles" icon={BsCalendarCheckFill} active={isActive('/ListadoControles')}>
            Controles
          </Sidebar.Item>
        </Sidebar.ItemGroup>
      </div>

      <div className="px-3 py-2">
        <p className="text-2xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-3 mb-1">
          Herramientas
        </p>
        <Sidebar.ItemGroup>
          <Sidebar.Collapse
            icon={HiCalculator}
            label="Clínicas"
            open={isActive('/Dosis') || isActive('/Dietas') || isActive('/Chat')}>
            <Sidebar.Item href="/Dosis" active={isActive('/Dosis')}>Calcular Dosis</Sidebar.Item>
            <Sidebar.Item href="/Dietas" active={isActive('/Dietas')}>Plan de Dietas</Sidebar.Item>
            <Sidebar.Item href="/Chat" icon={TbPremiumRights} active={isActive('/Chat')}>Asistente IA</Sidebar.Item>
          </Sidebar.Collapse>
        </Sidebar.ItemGroup>
      </div>

      <div className="mt-auto border-t border-gray-100 px-3 py-3">
        <p className="text-2xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-3 mb-1">
          Sistema
        </p>
        <Sidebar.ItemGroup>
          <div className="px-3 py-2 flex items-center gap-2 text-sm text-gray-600">
            <div className="w-7 h-7 bg-medical-100 rounded-full flex items-center justify-center">
              <HiUser className="text-medical-600 text-sm" />
            </div>
            <span className="truncate">{obtenerNombreApellido(user?.Nombre)}</span>
          </div>
          {hasPermission(user, [ROLES.ADMIN]) && (
            <Sidebar.Item href="/Usuarios" icon={HiUserGroup} active={isActive('/Usuarios')}>
              Usuarios
            </Sidebar.Item>
          )}
          <Sidebar.Item href="/Configuracion" icon={HiCog} active={isActive('/Configuracion')}>
            Configuración
          </Sidebar.Item>
          <Sidebar.Item href="/" onClick={() => logout()} icon={HiKey}>
            Cerrar Sesión
          </Sidebar.Item>
          <div className="px-3 pt-2 flex items-center justify-between">
            <span className="text-xs text-gray-400 dark:text-gray-500">Modo oscuro</span>
            <ThemeToggle />
          </div>
        </Sidebar.ItemGroup>
      </div>
    </>
  );

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md border border-gray-200 text-gray-600 hover:text-medical-600 transition-colors"
        onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? <HiX className="text-xl" /> : <HiMenu className="text-xl" />}
      </button>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 !bg-white border-r border-gray-200
        transform transition-transform duration-200 ease-in-out
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col overflow-y-auto scrollbar-thin
      `}>
        <NavContent />
      </Sidebar>
    </>
  );
};

function obtenerNombreApellido(nombreCompleto) {
  if (!nombreCompleto) return 'Usuario';
  const partes = nombreCompleto.split(' ');
  if (partes.length < 2) return partes[0];
  return partes[0] + ' ' + partes[partes.length - 1];
}

function toggleSidebar() {
  const sideBar = document.querySelector('.SideBar');
  if (sideBar) {
    sideBar.classList.toggle('show');
  }
}