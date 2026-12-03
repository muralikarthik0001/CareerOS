import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X, XCircle } from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useCareerOS();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const iconMap = {
          success: <CheckCircle2 className="w-4 h-4 text-[#153D36] shrink-0" />,
          info: <Info className="w-4 h-4 text-[#153D36] shrink-0" />,
          warning: <AlertTriangle className="w-4 h-4 text-[#C78368] shrink-0" />,
          error: <XCircle className="w-4 h-4 text-red-700 shrink-0" />,
        };
        return (
          <div
            key={t.id}
            className="pointer-events-auto animate-fade-in-up flex items-start gap-3 bg-[#F8F6EF] border border-[#D9CFC0] shadow-lg rounded-xl px-4 py-3 text-sm text-[#252824]"
          >
            <div className="mt-0.5">{iconMap[t.type]}</div>
            <p className="flex-1 leading-snug">{t.text}</p>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-[#5C615A] hover:text-[#252824] p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

