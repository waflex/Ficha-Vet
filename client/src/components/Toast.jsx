import { useState, createContext, useContext, useCallback } from 'react';
import { Toast as FlowbiteToast } from 'flowbite-react';
import { HiCheck, HiExclamation, HiX } from 'react-icons/hi';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast debe estar dentro de ToastProvider');
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] space-y-2">
        {toasts.map((toast) => (
          <FlowbiteToast key={toast.id} className="animate-slide-in">
            <div className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              toast.type === 'success'
                ? 'bg-green-100 text-green-500 dark:bg-green-800 dark:text-green-200'
                : toast.type === 'error'
                ? 'bg-red-100 text-red-500 dark:bg-red-800 dark:text-red-200'
                : 'bg-yellow-100 text-yellow-500 dark:bg-yellow-800 dark:text-yellow-200'
            }`}>
              {toast.type === 'success' ? <HiCheck className="h-5 w-5" /> :
               toast.type === 'error' ? <HiX className="h-5 w-5" /> :
               <HiExclamation className="h-5 w-5" />}
            </div>
            <div className="ml-3 text-sm font-normal">{toast.message}</div>
            <FlowbiteToast.Toggle onClick={() => removeToast(toast.id)} />
          </FlowbiteToast>
        ))}
      </div>
    </ToastContext.Provider>
  );
};