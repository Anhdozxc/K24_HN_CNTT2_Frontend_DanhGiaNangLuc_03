import { useState, createContext } from "react";

const ToastCtx = createContext();

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState("");

  function showToast(text) {
    setMsg(text);
    setTimeout(() => setMsg(""), 3000);
  }
  return (
    <ToastCtx.Provider value={{ showToast }}>
      {children}
      {msg && (
        <div data-testid="toast" className="toast">
          {msg}
        </div>
      )}
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
