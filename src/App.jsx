import { useState, useEffect } from 'react';
import PDFDropzone from './components/PDFDropzone';
import PageSelector from './components/PageSelector';
import ProcessingStatus from './components/ProcessingStatus';
import { getPDFPageCount, processPDFSplits } from './utils/pdfHelper';

export default function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return systemPrefersDark ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [splitGroups, setSplitGroups] = useState([]);
  const [configError, setConfigError] = useState(null);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');

  const handleFileSelect = async (selectedFile) => {
    try {
      setIsProcessing(true);
      setStatusText('PDF analiz ediliyor');
      setProgress(20);
      
      const count = await getPDFPageCount(selectedFile);
      
      setFile(selectedFile);
      setPageCount(count);
      setProgress(100);
      
      setTimeout(() => {
        setIsProcessing(false);
        setProgress(0);
      }, 400);

    } catch (err) {
      console.error(err);
      alert('PDF okunamadı veya bozuk. Lütfen başka bir dosya deneyin.');
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const handleConfigChange = (groups, error) => {
    setSplitGroups(groups);
    setConfigError(error);
  };

  const handleSplitAndDownload = async () => {
    if (splitGroups.length === 0 || configError) return;

    try {
      setIsProcessing(true);
      setProgress(0);
      setStatusText('Sayfalar ayrıştırılıyor');

      const result = await processPDFSplits(file, splitGroups, (current, total) => {
        const percent = (current / total) * 100;
        
        if (current === total && total > 1) {
          setStatusText('ZIP dosyası sıkıştırılıyor');
        } else {
          setStatusText(`${total} parçadan ${current}. sayfa ayrılıyor`);
        }
        
        setProgress(percent);
      });

      const downloadUrl = URL.createObjectURL(result.blob);
      const downloadLink = document.createElement('a');
      downloadLink.href = downloadUrl;
      downloadLink.download = result.fileName;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(downloadUrl);

      setStatusText('Tamamlandı!');
      setProgress(100);
      
      setTimeout(() => {
        setIsProcessing(false);
        setProgress(0);
      }, 800);

    } catch (err) {
      console.error(err);
      alert('Bölme işlemi sırasında hata oluştu.');
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPageCount(0);
    setSplitGroups([]);
    setConfigError(null);
  };

  return (
    <div className="min-h-screen transition-colors duration-500 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col justify-between relative overflow-hidden">
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div 
          className="absolute -top-72 -left-72 w-[600px] h-[600px] rounded-full bg-violet-600/20 dark:bg-violet-500/15 blur-[120px] animate-pulse" 
          style={{ animationDuration: '7s' }} 
        />
        <div 
          className="absolute -bottom-72 -right-72 w-[600px] h-[600px] rounded-full bg-indigo-500/20 dark:bg-indigo-400/15 blur-[120px] animate-pulse" 
          style={{ animationDuration: '10s' }} 
        />
      </div>

      <header className="fixed top-0 left-0 right-0 w-full z-50 backdrop-blur-md bg-white/40 dark:bg-slate-950/40 border-b border-slate-200/50 dark:border-slate-800/50 transition-colors duration-500">
        <div className="w-full max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          
          <div className="flex items-center gap-4 select-none">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center text-white font-black text-lg shadow-[0_0_20px_rgba(139,92,246,0.3)]">
              P
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-500 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent">
                  PDF Splitter
                </h1>
                
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] font-black tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                  </span>
                  %100 SUNUCUSUZ
                </div>
              </div>
              <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold mt-0.5">
                Tarayıcıda Binary Parçalama
              </p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            aria-label="Temayı Değiştir"
            className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md text-slate-600 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
          >
            {theme === 'dark' ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5 transition-transform duration-500 rotate-90 hover:rotate-180"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v2.25m0 13.5v2.25M5.147 5.147l1.591 1.591M15.672 15.672l1.591 1.591M3 12h2.25m13.5 0H21M5.147 18.853l1.591-1.591M15.672 8.328l1.591-1.591M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5 transition-transform duration-500 hover:-rotate-12"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
                />
              </svg>
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 pt-28 md:pt-32 pb-12 flex flex-col items-center justify-center z-10 relative">
        
        {isProcessing ? (
          <ProcessingStatus progress={progress} statusText={statusText} />
        ) : (
          <>
            {!file ? (
              <div className="w-full text-center space-y-8 animate-fadeIn">
                <div className="space-y-4">
                  <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight select-none">
                    PDF Dosyalarını{' '}
                    <span className="bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">
                      Tarayıcında
                    </span>{' '}
                    Parçala
                  </h2>
                  <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-md mx-auto select-none font-medium">
                    Dosyalarınız bilgisayarınızdan çıkmaz. Hiçbir sunucu maliyeti, API çağrısı veya veri kaybı riski olmadan çalışır.
                  </p>
                </div>
                <PDFDropzone onFileSelect={handleFileSelect} />
              </div>
            ) : (
              <div className="w-full space-y-8 animate-fadeIn">
                
                <div className="w-full max-w-4xl mx-auto flex items-center justify-between px-4 select-none">
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    Dosya Yüklendi
                  </span>
                  <button
                    onClick={handleReset}
                    className="text-xs font-bold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 hover:underline flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    🗑️ Dosyayı Kaldır
                  </button>
                </div>

                <PageSelector
                  pageCount={pageCount}
                  file={file}
                  onConfigChange={handleConfigChange}
                />

                <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center gap-4">
                  <button
                    onClick={handleSplitAndDownload}
                    disabled={splitGroups.length === 0 || !!configError}
                    className={`
                      px-8 py-4 rounded-2xl text-sm font-bold tracking-wide text-white select-none cursor-pointer
                      transition-all duration-300 active:scale-95 shadow-lg
                      ${
                        splitGroups.length === 0 || !!configError
                          ? 'bg-slate-300 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none'
                          : 'bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-[0_0_35px_rgba(139,92,246,0.45)] shadow-violet-500/20'
                      }
                    `}
                  >
                    PDF'i Böl ve İndir ({splitGroups.length} Dosya)
                  </button>
                  
                  {splitGroups.length > 0 && !configError && (
                    <p className="text-xs text-slate-400 dark:text-slate-500 select-none animate-fadeIn font-semibold">
                      {splitGroups.length === 1 
                        ? '1 dosya doğrudan PDF olarak indirilecek.' 
                        : `${splitGroups.length} parça zip dosyası içinde paketlenip indirilecek.`}
                    </p>
                  )}
                </div>

              </div>
            )}
          </>
        )}

      </main>

      <footer className="w-full max-w-5xl mx-auto px-6 py-6 border-t border-slate-200/50 dark:border-slate-800/50 text-center select-none z-20">
        <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
          © {new Date().getFullYear()} PDF Splitter • Sıfır Sunucu • %100 Gizlilik • Client-Side PDF ve JSZip İşleme
        </p>
      </footer>
      
    </div>
  );
}
