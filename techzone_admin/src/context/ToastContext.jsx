import { createContext, useContext, useEffect, useState } from 'react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toast, setToast] = useState({ id: 0, message: '' });

  useEffect(() => {
    if (!toast.message) return;
    const timer = setTimeout(() => {
      setToast((prev) => ({ ...prev, message: '' }));
    }, 3000);
    return () => clearTimeout(timer);
  }, [toast.id, toast.message]);

  function showToast(message) {
    setToast((prev) => ({ id: prev.id + 1, message }));
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast.message && (
        <div data-testid="toast" className="toast">
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
