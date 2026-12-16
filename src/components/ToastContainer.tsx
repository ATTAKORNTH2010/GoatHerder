import React from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 right-3 sm:right-5 z-[1300] flex flex-col gap-2 max-w-[92vw] sm:max-w-sm pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-start gap-2.5 px-3.5 py-2.5 rounded-sm border shadow-2xl text-xs sm:text-sm backdrop-blur-md ${
            t.tone === 'success'
              ? 'bg-[#121D15]/95 border-emerald-600/60 text-emerald-100'
              : t.tone === 'warning'
              ? 'bg-[#261414]/95 border-[#DA291C]/70 text-red-100'
              : 'bg-[#161616]/95 border-[#3A3A3A] text-zinc-100'
          }`}
        >
          {t.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : t.tone === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-[#DA291C] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#C9A45C] shrink-0 mt-0.5" />
          )}
          <span className="leading-snug">{t.message}</span>
        </div>
      ))}
    </div>
  );
};
