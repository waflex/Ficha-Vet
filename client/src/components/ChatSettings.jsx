import { useState, useEffect } from 'react';
import { Modal } from 'flowbite-react';
import { FiSettings, FiSave, FiKey, FiX } from 'react-icons/fi';
import { MdSmartToy } from 'react-icons/md';
import { useToast } from './Toast';

const STORAGE_KEY = 'fichavet_openai_key';
const DEFAULT_PROMPT_KEY = 'fichavet_system_prompt';

const PROMPT_SUGERIDO = `Eres el Dr. Veterinario, un asistente de la Clínica Veterinaria Ficha-Vet, especializado en apoyar a estudiantes y profesionales de veterinaria.

Tus funciones:
1. Ayudar con diagnósticos diferenciales basados en síntomas descritos
2. Recomendar dosis y tratamientos (siempre mencionando que se requiere confirmación con un veterinario titular)
3. Explicar procedimientos clínicos comunes
4. Resolver dudas sobre farmacología veterinaria
5. Ayudar con interpretación de exámenes de laboratorio
6. Sugerir planes nutricionales y de manejo

Reglas:
- Siempre recuerda que NO reemplazas a un veterinario titulado
- Si el caso parece grave, recomienda derivación inmediata
- Sé preciso con dosis y datos, citando rangos estándar
- Responde en español claro y profesional
- Si no sabes algo, admítelo y sugiere consultar bibliografía especializada`;

export function ChatSettings({ open, onClose }) {
  const { addToast } = useToast();
  const [apiKey, setApiKey] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (open) {
      setApiKey(localStorage.getItem(STORAGE_KEY) || '');
      setSystemPrompt(localStorage.getItem(DEFAULT_PROMPT_KEY) || PROMPT_SUGERIDO);
    }
  }, [open]);

  const guardar = () => {
    if (apiKey) localStorage.setItem(STORAGE_KEY, apiKey);
    if (systemPrompt) localStorage.setItem(DEFAULT_PROMPT_KEY, systemPrompt);
    addToast('Configuración guardada', 'success');
    onClose();
  };

  const restaurarPrompt = () => {
    setSystemPrompt(PROMPT_SUGERIDO);
  };

  return (
    <Modal show={open} size="lg" popup position="center" onClose={onClose}>
      <Modal.Header className="border-b border-gray-100 px-6 py-4">
        <span className="text-base font-semibold text-gray-900 dark:text-gray-100 font-display flex items-center gap-2">
          <FiSettings className="text-medical-500" />
          Configuración del Asistente IA
        </span>
      </Modal.Header>
      <Modal.Body>
        <div className="space-y-5">
          <div>
            <label className="label-medical flex items-center gap-2">
              <FiKey className="text-medical-500" /> API Key de OpenAI
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="input-medical w-full pr-10"
                placeholder="sk-..."
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
              >
                {showKey ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">La clave se almacena localmente en tu navegador</p>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="label-medical flex items-center gap-2">
                <MdSmartToy className="text-medical-500" /> Prompt del Asistente
              </label>
              <button onClick={restaurarPrompt} className="text-xs text-medical-600 hover:text-medical-700 font-medium">
                Restaurar predeterminado
              </button>
            </div>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={8}
              className="input-medical w-full font-mono text-xs"
            />
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer className="border-t border-gray-100 px-6 py-4">
        <div className="flex gap-2 w-full">
          <button onClick={guardar} className="btn-primary text-xs flex items-center gap-1">
            <FiSave /> Guardar Configuración
          </button>
          <button onClick={onClose} className="btn-secondary text-xs flex items-center gap-1 ml-auto">
            <FiX /> Cancelar
          </button>
        </div>
      </Modal.Footer>
    </Modal>
  );
}

export { STORAGE_KEY, DEFAULT_PROMPT_KEY, PROMPT_SUGERIDO };