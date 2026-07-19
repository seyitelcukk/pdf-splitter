import { useState, useEffect } from 'react';

export default function PageSelector({ pageCount, file, onConfigChange }) {
  const [splitMode, setSplitMode] = useState('all');
  const [rangeInput, setRangeInput] = useState('');
  const [customFileName, setCustomFileName] = useState('');
  const [rangeError, setRangeError] = useState('');

  const parseRange = (input) => {
    if (!input.trim()) return [];
    
    const pages = new Set();
    const parts = input.split(',');
    
    for (let part of parts) {
      part = part.trim();
      if (!part) continue;
      
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-');
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        
        if (isNaN(start) || isNaN(end) || start < 1 || end > pageCount || start > end) {
          throw new Error(`Geçersiz aralık: ${part}. Sayfalar 1 ile ${pageCount} arasında olmalı.`);
        }
        
        for (let i = start; i <= end; i++) {
          pages.add(i - 1);
        }
      } else {
        const pageNum = parseInt(part, 10);
        if (isNaN(pageNum) || pageNum < 1 || pageNum > pageCount) {
          throw new Error(`Geçersiz sayfa numarası: ${part}. 1 ile ${pageCount} arasında olmalı.`);
        }
        pages.add(pageNum - 1);
      }
    }
    
    return Array.from(pages).sort((a, b) => a - b);
  };

  useEffect(() => {
    let splitGroups = [];
    const baseName = customFileName.trim();

    try {
      if (splitMode === 'all') {
        setRangeError('');
        for (let i = 0; i < pageCount; i++) {
          const fileName = baseName === '' ? `${i + 1}.pdf` : `${baseName}_${i + 1}.pdf`;
          splitGroups.push({
            fileName,
            pageIndices: [i]
          });
        }
      } else if (splitMode === 'range') {
        const trimmedInput = rangeInput.trim();
        
        if (trimmedInput) {
          const step = parseInt(trimmedInput, 10);
          
          if (isNaN(step) || step < 1) {
            throw new Error('Lütfen 1 veya daha büyük geçerli bir tam sayı girin.');
          }
          
          setRangeError('');
          
          let groupIndex = 1;
          for (let i = 0; i < pageCount; i += step) {
            const indices = [];
            for (let j = i; j < i + step && j < pageCount; j++) {
              indices.push(j);
            }
            const fileName = baseName === '' ? `${groupIndex}.pdf` : `${baseName}_${groupIndex}.pdf`;
            splitGroups.push({
              fileName,
              pageIndices: indices
            });
            groupIndex++;
          }
        }
      }
      onConfigChange(splitGroups, null);
    } catch (err) {
      setRangeError(err.message);
      onConfigChange([], err.message);
    }
  }, [splitMode, rangeInput, customFileName, pageCount]);

  return (
    <div className="w-full max-w-4xl mx-auto p-6 md:p-8 rounded-3xl border transition-all duration-500 backdrop-blur-xl bg-white/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-[0_0_50px_rgba(0,0,0,0.3)] space-y-8 animate-fadeIn">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-wide select-none">
            Bölme Yapılandırması
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate max-w-md select-none">
            {file.name} ({pageCount} Sayfa)
          </p>
        </div>
        
        <div className="flex bg-slate-100 dark:bg-slate-950/60 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/80">
          {[
            { id: 'all', label: 'Hepsini Ayır' },
            { id: 'range', label: 'Aralık Belirt' }
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setSplitMode(mode.id)}
              className={`
                px-5 py-2.5 text-xs font-semibold rounded-xl transition-all duration-300 select-none cursor-pointer
                ${
                  splitMode === mode.id
                    ? 'bg-violet-600 dark:bg-violet-600 text-white shadow-md'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }
              `}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none">
          Özel Dosya Adı (Opsiyonel)
        </label>
        <input
          type="text"
          placeholder="Örn: rapor (Boş bırakılırsa 1.pdf, 2.pdf... şeklinde isimlendirilir)"
          value={customFileName}
          onChange={(e) => setCustomFileName(e.target.value)}
          className="w-full px-5 py-3.5 rounded-2xl text-sm border outline-none transition-all duration-300 border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 text-slate-800 dark:text-slate-100 focus:border-violet-500 dark:focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
        />
      </div>

      {splitMode === 'all' && (
        <div className="bg-slate-50 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800/40 p-6 rounded-2xl text-center space-y-2 select-none animate-fadeIn">
          <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
            Bu modda PDF içerisindeki her bir sayfa bağımsız birer PDF dosyası haline getirilecektir.
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Toplam {pageCount} adet ayrı PDF üretilerek otomatik olarak bir ZIP dosyası içinde teslim edilir.
          </p>
        </div>
      )}

      {splitMode === 'range' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none">
              Her Kaç Sayfada Bir Bölünsün? (Sayfa Adım Miktarı)
            </label>
            <input
              type="number"
              min="1"
              max={pageCount}
              placeholder="Örn: 3 (Her 3 sayfayı birleştirip ayrı dosya yapar)"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              className={`
                w-full px-5 py-3.5 rounded-2xl text-sm font-mono tracking-wider outline-none border transition-all duration-300
                ${
                  rangeError
                    ? 'border-rose-500 bg-rose-50/20 dark:bg-rose-950/10 focus:ring-2 focus:ring-rose-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 text-slate-800 dark:text-slate-100 focus:border-violet-500 dark:focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10'
                }
              `}
            />
          </div>

          {rangeError ? (
            <p className="text-xs text-rose-500 font-medium flex items-center gap-1.5 select-none">
              ⚠️ {rangeError}
            </p>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 select-none">
              Girdiğiniz değere göre sayfalar gruplanır. Örn: 10 sayfalık dosyada 3 girilirse 3'er sayfalık 3 adet ve son 1 sayfalık 1 adet dosya üretilir.
            </p>
          )}
        </div>
      )}

    </div>
  );
}
