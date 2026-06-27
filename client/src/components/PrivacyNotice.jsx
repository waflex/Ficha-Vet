import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { FiShield } from 'react-icons/fi';

const CONSENT_COOKIE = 'fichavet_consent';

export function usePrivacyConsent() {
  const [consent, setConsent] = useState(() => {
    return Cookies.get(CONSENT_COOKIE);
  });

  const acceptAll = () => {
    Cookies.set(CONSENT_COOKIE, 'all', { expires: 365, sameSite: 'Lax' });
    setConsent('all');
  };

  const acceptNecessary = () => {
    Cookies.set(CONSENT_COOKIE, 'necessary', { expires: 365, sameSite: 'Lax' });
    setConsent('necessary');
  };

  const revokeConsent = () => {
    Cookies.remove(CONSENT_COOKIE);
    setConsent(null);
  };

  return { consent, acceptAll, acceptNecessary, revokeConsent };
}

export function PrivacyNotice() {
  const { consent, acceptAll, acceptNecessary } = usePrivacyConsent();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 500);
      return () => clearTimeout(timer);
    }
  }, [consent]);

  if (consent || !visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] animate-slide-up">
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-2xl">
        <div className="max-w-6xl mx-auto p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-medical-50 dark:bg-medical-900/50 rounded-xl flex items-center justify-center">
              <FiShield className="text-medical-600 dark:text-medical-400 text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 font-display">
                Protección de Datos Personales
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                Este sistema almacena cookies y datos personales (nombre, RUT, teléfono, dirección) conforme a la{' '}
                <strong>Ley N° 21.719</strong> sobre Protección de Datos Personales en Chile.
                Utilizamos estos datos únicamente para la gestión clínica veterinaria.
                Puedes aceptar todas las cookies o solo las necesarias para el funcionamiento.
                Revisa la sección de Privacidad en Configuración para más información.
              </p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button onClick={acceptNecessary} className="btn-secondary text-xs py-2 px-3">
                Solo necesarias
              </button>
              <button onClick={acceptAll} className="btn-primary text-xs py-2 px-3">
                Aceptar todas
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}