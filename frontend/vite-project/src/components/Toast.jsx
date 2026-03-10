import { useState, useCallback } from "react";
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from "lucide-react";
import { ToastContext } from "../hooks/useToast";

// Generate unique IDs
let toastIdCounter = 0;
const getUniqueId = () => {
  toastIdCounter += 1;
  return `toast-${toastIdCounter}-${Math.random()
    .toString(36)
    .substr(2, 9)}`;
};

// Toast Provider
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info", duration = 5000) => {
    const id = getUniqueId();

    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const toast = {
    success: (message, duration) =>
      addToast(message, "success", duration),
    error: (message, duration) =>
      addToast(message, "error", duration),
    warning: (message, duration) =>
      addToast(message, "warning", duration),
    info: (message, duration) =>
      addToast(message, "info", duration),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

// Toast Container
function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3">
      {toasts.map((toastItem) => (
        <Toast
          key={toastItem.id}
          toast={toastItem}
          onRemove={() => onRemove(toastItem.id)}
        />
      ))}
    </div>
  );
}

// Individual Toast
function Toast({ toast: toastItem, onRemove }) {
  const [isLeaving, setIsLeaving] = useState(false);

  const handleRemove = useCallback(() => {
    setIsLeaving(true);
    setTimeout(() => onRemove(), 300);
  }, [onRemove]);

  const icons = {
    success: <CheckCircle className="w-5 h-5" />,
    error: <AlertCircle className="w-5 h-5" />,
    warning: <AlertTriangle className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />,
  };

  const colors = {
    success: "bg-emerald-500/20 border-emerald-500/30 text-emerald-500",
    error: "bg-red-500/20 border-red-500/30 text-red-500",
    warning: "bg-amber-500/20 border-amber-500/30 text-amber-500",
    info: "bg-blue-500/20 border-blue-500/30 text-blue-500",
  };

  const iconColors = {
    success: "text-emerald-500",
    error: "text-red-500",
    warning: "text-amber-500",
    info: "text-blue-500",
  };

  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-sm
        shadow-lg transition-all duration-300 min-w-[300px] max-w-[400px]
        ${colors[toastItem.type]}
        ${
          !isLeaving
            ? "translate-x-0 opacity-100"
            : "translate-x-full opacity-0"
        }
      `}
    >
      <span className={iconColors[toastItem.type]}>
        {icons[toastItem.type]}
      </span>

      <p className="flex-1 text-sm text-light-text">
        {toastItem.message}
      </p>

      <button
        onClick={handleRemove}
        className="p-1 hover:bg-dark-tertiary rounded transition-colors"
      >
        <X className="w-4 h-4 text-light-muted" />
      </button>
    </div>
  );
}

export default ToastProvider;
