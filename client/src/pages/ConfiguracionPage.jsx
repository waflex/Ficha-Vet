import { useState } from 'react';
import { Lateral } from '../components/Sidebar';
import { ThemeToggle, useDarkMode } from '../components/ThemeToggle';
import { usePrivacyConsent } from '../components/PrivacyNotice';
import { useToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { MdPets, MdSmartToy } from 'react-icons/md';
import { FiSettings, FiSun, FiKey, FiShield, FiSave, FiEye, FiEyeOff, FiTrash2 } from 'react-icons/fi';
import { STORAGE_KEY, DEFAULT_PROMPT_KEY, PROMPT_SUGERIDO } from '../components/ChatSettings';
import { ROLES, hasPermission, PERMISSIONS } from '../utils/roles';

function ConfiguracionPage() {
  const { user } = useAuth();
  const puedeConfigurarIA = hasPermission(user, PERMISSIONS.config.ia);
  const [seccion, setSeccion] = useState('apariencia');
  const { addToast } = useToast();

  const SECCIONES = [
    { id: 'apariencia', label: 'Apariencia', icon: FiSun },
    ...(puedeConfigurarIA ? [{ id: 'ia', label: 'Asistente IA', icon: MdSmartToy }] : []),
    { id: 'privacidad', label: 'Privacidad y Datos', icon: FiShield },
  ];

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-5xl mx-auto">
          <div className="mb-6 animate-fade-in">
            <h1 className="page-title">Configuración</h1>
            <p className="page-subtitle">Personaliza la aplicación y administra tus preferencias</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 animate-slide-up">
            <div className="lg:w-56 flex-shrink-0">
              <nav className="card-medical p-2 space-y-1 sticky top-6">
                {SECCIONES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSeccion(s.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg transition-colors ${
                      seccion === s.id
                        ? 'bg-medical-50 dark:bg-medical-900/30 text-medical-700 dark:text-medical-300 font-medium'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <s.icon className="text-base" />
                    {s.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex-1 min-w-0">
              {seccion === 'apariencia' && <SeccionApariencia />}
              {seccion === 'ia' && <SeccionIA />}
              {seccion === 'privacidad' && <SeccionPrivacidad />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfiguracionPage;

function SeccionApariencia() {
  const [isDark] = useDarkMode();

  return (
    <div className="card-medical p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 bg-medical-50 dark:bg-medical-900/50 rounded-lg flex items-center justify-center">
          <FiSun className="text-medical-600 dark:text-medical-400" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display">Apariencia</h2>
          <p className="text-xs text-gray-400">Tema visual de la aplicación</p>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Modo oscuro</p>
          <p className="text-xs text-gray-400 mt-0.5">El cambio se guarda automáticamente</p>
        </div>
        <ThemeToggle />
      </div>

      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Estado actual: <span className="font-medium text-gray-700 dark:text-gray-300">{isDark ? 'Oscuro' : 'Claro'}</span>
        </p>
      </div>
    </div>
  );
}

function SeccionIA() {
  const { addToast } = useToast();
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [systemPrompt, setSystemPrompt] = useState(() => localStorage.getItem(DEFAULT_PROMPT_KEY) || PROMPT_SUGERIDO);
  const [showKey, setShowKey] = useState(false);

  const guardar = () => {
    if (apiKey) localStorage.setItem(STORAGE_KEY, apiKey);
    if (systemPrompt) localStorage.setItem(DEFAULT_PROMPT_KEY, systemPrompt);
    addToast('Configuración del asistente guardada', 'success');
  };

  const limpiarKey = () => {
    setApiKey('');
    localStorage.removeItem(STORAGE_KEY);
    addToast('API key eliminada', 'success');
  };

  const restaurarPrompt = () => {
    setSystemPrompt(PROMPT_SUGERIDO);
    addToast('Prompt restaurado al predeterminado', 'success');
  };

  return (
    <div className="card-medical p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 bg-medical-50 dark:bg-medical-900/50 rounded-lg flex items-center justify-center">
          <MdSmartToy className="text-medical-600 dark:text-medical-400" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display">Asistente IA</h2>
          <p className="text-xs text-gray-400">Configuración del tutor veterinario inteligente</p>
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <label className="label-medical dark:text-gray-300 flex items-center gap-2">
            <FiKey className="text-medical-500" /> API Key de OpenAI
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="input-medical w-full pr-20"
              placeholder="sk-..."
            />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1">
              <button onClick={() => setShowKey(!showKey)} className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                {showKey ? <FiEyeOff size={14} /> : <FiEye size={14} />}
              </button>
              {apiKey && (
                <button onClick={limpiarKey} className="p-1.5 text-red-400 hover:text-red-600">
                  <FiTrash2 size={14} />
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-1">La clave se almacena localmente en el navegador</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="label-medical dark:text-gray-300 flex items-center gap-2">
              <MdSmartToy className="text-medical-500" /> Prompt del Asistente
            </label>
            <button onClick={restaurarPrompt} className="text-xs text-medical-600 hover:text-medical-700 dark:text-medical-400 font-medium">
              Restaurar
            </button>
          </div>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={10}
            className="input-medical w-full font-mono text-xs"
          />
        </div>

        <button onClick={guardar} className="btn-primary flex items-center gap-2">
          <FiSave /> Guardar Configuración
        </button>
      </div>
    </div>
  );
}

function SeccionPrivacidad() {
  const { consent, acceptAll, acceptNecessary, revokeConsent } = usePrivacyConsent();

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="card-medical p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 bg-medical-50 dark:bg-medical-900/50 rounded-lg flex items-center justify-center">
            <FiShield className="text-medical-600 dark:text-medical-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display">Privacidad y Datos</h2>
            <p className="text-xs text-gray-400">Protección de datos personales según Ley N° 21.719</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
            <p className="font-medium text-amber-800 dark:text-amber-300 text-xs">
              Ley N° 19.628 — Protección de la Vida Privada
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
              Este sistema cumple con la legislación chilena sobre tratamiento de datos personales.
              Los datos almacenados son utilizados exclusivamente para la gestión clínica veterinaria.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-2">¿Qué datos almacenamos?</h3>
            <ul className="space-y-1.5 text-xs">
              <li className="flex items-start gap-2">
                <span className="text-medical-500 mt-0.5">•</span>
                Datos de tutores: nombre, RUT, correo, teléfono, dirección
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-500 mt-0.5">•</span>
                Datos de pacientes: nombre, especie, raza, edad, historial médico
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-500 mt-0.5">•</span>
                Datos de usuarios: nombre, RUT, tipo de usuario, última conexión
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-500 mt-0.5">•</span>
                Cookies: preferencia de tema (oscuro/claro) y consentimiento de cookies
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-2">Tus derechos</h3>
            <ul className="space-y-1.5 text-xs">
              <li className="flex items-start gap-2">
                <span className="text-medical-500 mt-0.5">•</span>
                <strong>Acceso:</strong> Solicitar una copia de tus datos almacenados
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-500 mt-0.5">•</span>
                <strong>Rectificación:</strong> Solicitar corrección de datos incorrectos
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-500 mt-0.5">•</span>
                <strong>Cancelación:</strong> Solicitar eliminación de tus datos
              </li>
              <li className="flex items-start gap-2">
                <span className="text-medical-500 mt-0.5">•</span>
                <strong>Oposición:</strong> Oponerte al tratamiento de tus datos
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm mb-2">Preferencias de cookies</h3>
            <div className="flex flex-wrap gap-2">
              {consent === 'all' ? (
                <span className="badge-agendado text-xs">Aceptaste todas las cookies</span>
              ) : consent === 'necessary' ? (
                <span className="badge-pendiente text-xs">Solo cookies necesarias</span>
              ) : (
                <span className="badge-cancelado text-xs">Sin consentimiento</span>
              )}
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={acceptAll} className="btn-primary text-xs py-2 px-3">
                Aceptar todas
              </button>
              <button onClick={acceptNecessary} className="btn-secondary text-xs py-2 px-3">
                Solo necesarias
              </button>
              {consent && (
                <button onClick={revokeConsent} className="btn-secondary text-xs py-2 px-3 text-red-500 border-red-200 hover:bg-red-50">
                  Revocar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}