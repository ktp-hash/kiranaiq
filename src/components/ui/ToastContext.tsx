'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

export type ToastTone = 'success' | 'warning';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (title: string, description?: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, tone: ToastTone = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed top-20 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => {
          const isWarning = toast.tone === 'warning';
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto bg-[#FFFFFF] border border-[#E6DCD2] shadow-sm rounded-lg p-4 flex items-start gap-3 transition-all duration-150 ${
                isWarning ? 'border-l-4 border-l-[#B45309]' : 'border-l-4 border-l-[#65081B]'
              }`}
            >
              {isWarning ? (
                <AlertTriangle
                  className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
              ) : (
                <CheckCircle2
                  className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-base font-semibold text-[#1A1113] leading-snug">
                  {toast.title}
                </p>
                {toast.description ? (
                  <p className="text-[14px] text-[#574B4E] mt-0.5 leading-snug">
                    {toast.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-[#574B4E] hover:bg-[#FBF4ED] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B]"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
