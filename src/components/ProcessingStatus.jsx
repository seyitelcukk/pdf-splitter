import { useEffect, useState } from 'react';

export default function ProcessingStatus({ progress, statusText }) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-md mx-auto p-6 md:p-8 rounded-3xl border transition-all duration-500 backdrop-blur-xl bg-white/80 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-[0_0_50px_rgba(0,0,0,0.3)] text-center space-y-6">
      
      <div className="relative flex items-center justify-center w-16 h-16 mx-auto rounded-2xl bg-violet-600/10 dark:bg-violet-600/20 text-violet-600 dark:text-violet-400 select-none">
        <span className="absolute inline-flex h-full w-full rounded-2xl bg-violet-500/30 opacity-75 animate-ping" />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-8 h-8 animate-spin"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
          />
        </svg>
      </div>

      <div className="space-y-1 select-none">
        <h3 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight transition-all duration-300">
          {Math.round(progress)}%
        </h3>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 min-h-[20px]">
          {statusText}{dots}
        </p>
      </div>

      <div className="relative w-full h-3 bg-slate-100 dark:bg-slate-950/60 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-800/80">
        <div
          style={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-violet-600 via-indigo-500 to-violet-600 rounded-full transition-all duration-300 ease-out shadow-[0_0_12px_rgba(139,92,246,0.5)]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.15)_50%,transparent_100%)] animate-[shimmer_2s_infinite] pointer-events-none" />
      </div>

      <div className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider text-violet-600 dark:text-violet-400 bg-violet-600/5 dark:bg-violet-600/10 border border-violet-600/10 dark:border-violet-600/20 select-none">
        Arka Plan İşlemi Sürüyor
      </div>
      
    </div>
  );
}
