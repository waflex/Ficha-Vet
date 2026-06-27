import { useState, useEffect } from 'react';
import { Lateral } from '../components/Sidebar';
import { Spinner } from 'flowbite-react';
import { MdPets, MdSmartToy } from 'react-icons/md';
import { FiSend, FiSettings } from 'react-icons/fi';
import { ChatSettings, STORAGE_KEY, DEFAULT_PROMPT_KEY, PROMPT_SUGERIDO } from '../components/ChatSettings';
import { useAuth } from '../context/AuthContext';
import { hasPermission, PERMISSIONS } from '../utils/roles';

const Chat = () => {
  const { user } = useAuth();
  const puedeConfigurarIA = hasPermission(user, PERMISSIONS.ia.configure);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) || import.meta.env.VITE_OPENAI_API_KEY || '');

  const appendMessage = (text, sender) => {
    setMessages((prev) => [...prev, { text, sender }]);
  };

  useEffect(() => {
    const onStorage = () => {
      setApiKey(localStorage.getItem(STORAGE_KEY) || import.meta.env.VITE_OPENAI_API_KEY || '');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const getSystemPrompt = () => {
    return localStorage.getItem(DEFAULT_PROMPT_KEY) || PROMPT_SUGERIDO;
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    const userMessage = inputText;
    setInputText('');
    appendMessage(userMessage, 'user');
    setLoading(true);

    const currentKey = localStorage.getItem(STORAGE_KEY) || import.meta.env.VITE_OPENAI_API_KEY || '';

    if (!currentKey) {
      appendMessage('No hay una API key configurada. Ve a Configuración (icono de engranaje) para agregar tu clave de OpenAI.', 'bot');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: getSystemPrompt() },
            ...messages.map((m) => ({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text })),
            { role: 'user', content: userMessage },
          ],
        }),
      });

      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();
      appendMessage(data.choices[0].message.content, 'bot');
    } catch (error) {
      appendMessage('Lo siento, no pude procesar tu mensaje. Verifica que la API key sea válida.', 'bot');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Lateral />
      <div className="main-content bg-grid overflow-y-auto">
        <div className="p-6 lg:p-8 max-w-4xl mx-auto flex flex-col h-screen">
          <div className="mb-6 flex items-center justify-between animate-fade-in">
            <div>
              <h1 className="page-title">Asistente IA</h1>
              <p className="page-subtitle">Consultas veterinarias asistidas por inteligencia artificial</p>
            </div>
            {puedeConfigurarIA && (
              <button onClick={() => setSettingsOpen(true)} className="btn-secondary text-xs flex items-center gap-1">
                <FiSettings /> Configuración
              </button>
            )}
          </div>

          <div className="flex-1 flex flex-col card-medical p-5 min-h-0 animate-slide-up">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-4">
              <div className="w-8 h-8 bg-medical-50 rounded-lg flex items-center justify-center">
                <MdSmartToy className="text-medical-600 text-sm" />
              </div>
              <span className="text-sm font-semibold text-gray-900">Dr. Veterinario — Tutor IA</span>
            </div>

            <div className="flex-1 overflow-y-auto mb-4 space-y-3">
              {messages.length === 0 && (
                <div className="text-center text-gray-400 mt-16">
                  <MdPets className="text-5xl text-gray-200 mx-auto mb-3" />
                  <p className="text-base font-medium">Bienvenido al Dr. Veterinario</p>
                  <p className="text-sm mt-1">Consultas sobre salud, diagnósticos, tratamientos y nutrición animal</p>
                  {!apiKey && (
                    <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200 inline-block">
                      <p className="text-xs text-amber-700">Configura tu API key de OpenAI en el botón de engranaje para comenzar</p>
                    </div>
                  )}
                </div>
              )}
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                    message.sender === 'user'
                      ? 'bg-medical-500 text-white rounded-br-sm'
                      : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                  }`}>
                    {message.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 px-4 py-2.5 rounded-xl rounded-bl-sm">
                    <Spinner size="sm" />
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-3 border-t border-gray-100">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Describe los síntomas o tu consulta..."
                className="input-medical flex-1"
              />
              <button
                onClick={handleSendMessage}
                disabled={loading || !inputText.trim()}
                className="btn-primary flex items-center gap-2 disabled:opacity-50">
                <FiSend className="text-sm" /> Enviar
              </button>
            </div>
          </div>
        </div>
      </div>
      {puedeConfigurarIA && <ChatSettings open={settingsOpen} onClose={() => setSettingsOpen(false)} />}
    </div>
  );
};

export default Chat;