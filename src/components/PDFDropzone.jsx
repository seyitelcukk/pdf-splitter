import { useState, useRef } from 'react';

export default function PDFDropzone({ onFileSelect }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleContainerClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndPassFile(files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndPassFile(files[0]);
    }
  };

  const validateAndPassFile = (file) => {
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      onFileSelect(file);
    } else {
      alert('Lütfen geçerli bir PDF dosyası yükleyin.');
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleContainerClick}
      className={`
        relative overflow-hidden cursor-pointer
        flex flex-col items-center justify-center
        w-full max-w-2xl min-h-[300px] mx-auto p-8
        rounded-3xl border-2 border-dashed
        transition-all duration-500 ease-out
        ${
          isDragActive
            ? 'border-violet-500 bg-violet-950/20 scale-[1.03] shadow-[0_0_40px_rgba(139,92,246,0.25)]'
            : 'border-slate-700/60 bg-slate-900/40 hover:border-violet-500/50 hover:bg-slate-900/60 hover:scale-[1.01] hover:shadow-[0_0_30px_rgba(99,102,241,0.1)]'
        }
        backdrop-blur-xl
      `}
    >
      <div className={`
        absolute -top-24 -left-24 w-48 h-48 rounded-full blur-[80px] transition-all duration-700
        ${isDragActive ? 'bg-violet-500/30 scale-150' : 'bg-indigo-500/10'}
      `} />
      <div className={`
        absolute -bottom-24 -right-24 w-48 h-48 rounded-full blur-[80px] transition-all duration-700
        ${isDragActive ? 'bg-indigo-500/30 scale-150' : 'bg-violet-500/10'}
      `} />

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="application/pdf"
        className="hidden"
      />

      <div className="flex flex-col items-center gap-6 z-10 select-none">
        
        <div className={`
          relative flex items-center justify-center w-20 h-20 rounded-2xl 
          transition-all duration-500
          ${
            isDragActive 
              ? 'bg-violet-500 text-white scale-110 rotate-3 shadow-[0_0_25px_rgba(139,92,246,0.5)]' 
              : 'bg-slate-800/80 text-slate-400 border border-slate-700 group-hover:text-violet-400 group-hover:scale-105'
          }
        `}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-10 h-10 transition-transform duration-500"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
            />
          </svg>
          
          <span className={`
            absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-900
            flex items-center justify-center text-[10px] text-white font-bold transition-all duration-300
            ${isDragActive ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}
          `}>
            +
          </span>
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-xl font-semibold text-slate-200 tracking-wide">
            {isDragActive ? 'Dosyayı Buraya Bırakın' : 'PDF Dosyasını Sürükleyip Bırakın'}
          </h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            {isDragActive 
              ? 'Sihirli dönüşüm için dosya serbest kalmayı bekliyor.' 
              : 'Veya bilgisayarınızdan seçmek için bu alana tıklayın'}
          </p>
        </div>

        <div className={`
          px-3 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase
          border backdrop-blur-md transition-all duration-500
          ${
            isDragActive
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
              : 'bg-slate-950/40 text-slate-500 border-slate-800/80'
          }
        `}>
          Maks. 100 MB • Sadece .PDF
        </div>

      </div>

      {isDragActive && (
        <div className="absolute inset-0 rounded-3xl pointer-events-none border border-violet-500/40 animate-pulse" />
      )}
    </div>
  );
}
