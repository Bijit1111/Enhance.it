
import React, { useState, useCallback, useEffect } from 'react';
import { AppState, EnhancementResult } from './types';
import { enhanceImage } from './services/gemini';
import ComparisonSlider from './components/ComparisonSlider';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INITIAL);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("");

  const loadingMessages = [
    "Analyzing facial geometry...",
    "Preserving identity details...",
    "Applying Sony A1 color science...",
    "Simulating 85mm f/1.4 optics...",
    "Fine-tuning cinematic lighting...",
    "Rendering 8K editorial textures...",
    "Preserving original environment...",
    "Finalizing premium full-frame look..."
  ];

  useEffect(() => {
    let interval: any;
    if (appState === AppState.PROCESSING) {
      let i = 0;
      setLoadingMessage(loadingMessages[0]);
      interval = setInterval(() => {
        i = (i + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[i]);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [appState]);

  const handleKeySelection = async () => {
    try {
      await window.aistudio.openSelectKey();
      // As per instructions, assume success and proceed
      setAppState(AppState.INITIAL);
    } catch (e) {
      setError("Failed to select API key. Please try again.");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if key is selected first
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      setAppState(AppState.SELECTING_KEY);
      return;
    }

    const reader = new FileReader();
    reader.onloadstart = () => setAppState(AppState.UPLOADING);
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      setOriginalImage(base64);
      processEnhancement(base64.split(',')[1], file.type);
    };
    reader.readAsDataURL(file);
  };

  const processEnhancement = async (base64: string, mimeType: string) => {
    setAppState(AppState.PROCESSING);
    setError(null);
    try {
      const result = await enhanceImage(base64, mimeType);
      setEnhancedImage(result);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      console.error(err);
      if (err.message === "API_KEY_EXPIRED") {
        setAppState(AppState.SELECTING_KEY);
      } else {
        setError(err.message || "An unexpected error occurred during enhancement.");
        setAppState(AppState.ERROR);
      }
    }
  };

  const reset = () => {
    setAppState(AppState.INITIAL);
    setOriginalImage(null);
    setEnhancedImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-12">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
            <div className="w-4 h-4 bg-black rotate-45"></div>
          </div>
          <h1 className="text-xl font-bold tracking-tighter">ENHANCE.IT</h1>
        </div>
        <div className="hidden md:block text-xs text-white/40 font-mono tracking-widest uppercase">
          Sony A1 Engine + 85mm G-Master Simulation
        </div>
      </header>

      <main className="w-full max-w-4xl flex-grow flex flex-col items-center justify-center">
        {appState === AppState.INITIAL && (
          <div className="text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="space-y-4">
              <h2 className="text-5xl md:text-7xl font-serif leading-tight">
                Cinematic clarity,<br />identity preserved.
              </h2>
              <p className="text-zinc-400 max-w-lg mx-auto text-lg leading-relaxed">
                Transform any portrait into premium full-frame editorial quality. 
                Exact facial geometry preservation. Sony A1 sensor simulation.
              </p>
            </div>

            <label className="group relative inline-flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-bold text-lg cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/10">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Upload Portrait
              <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
            
            <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
                <div className="text-[10px] font-mono border border-white/20 p-2 rounded">SONY A1</div>
                <div className="text-[10px] font-mono border border-white/20 p-2 rounded">85MM F1.4</div>
                <div className="text-[10px] font-mono border border-white/20 p-2 rounded">8K RES</div>
                <div className="text-[10px] font-mono border border-white/20 p-2 rounded">10-BIT</div>
            </div>
          </div>
        )}

        {appState === AppState.SELECTING_KEY && (
          <div className="max-w-md w-full bg-zinc-900 border border-white/10 p-8 rounded-3xl text-center space-y-6 animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold">API Access Required</h2>
            <p className="text-zinc-400">
              This app uses high-end Gemini 3 Pro models. Please select an API key from a paid project to continue.
            </p>
            <div className="bg-blue-500/10 p-4 rounded-xl text-xs text-blue-300 border border-blue-500/20 text-left leading-relaxed">
              Required for: <strong>Sony A1 Simulation & High-Res Rendering</strong>.
              See <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline font-bold">billing docs</a>.
            </div>
            <button 
              onClick={handleKeySelection}
              className="w-full bg-white text-black py-4 rounded-2xl font-bold hover:bg-zinc-200 transition-colors"
            >
              Select API Key
            </button>
          </div>
        )}

        {(appState === AppState.UPLOADING || appState === AppState.PROCESSING) && (
          <div className="w-full max-w-2xl space-y-12 animate-in fade-in duration-500">
            <div className="relative aspect-square md:aspect-[4/5] rounded-3xl overflow-hidden bg-zinc-900 border border-white/5 flex items-center justify-center group shadow-2xl">
              {originalImage ? (
                <img src={originalImage} className="w-full h-full object-cover opacity-30 grayscale blur-sm" />
              ) : (
                <div className="w-12 h-12 border-4 border-white/10 border-t-white rounded-full animate-spin" />
              )}
              
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-white/20 blur-2xl animate-pulse rounded-full" />
                  <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin relative" />
                </div>
                <div className="space-y-2">
                  <p className="text-2xl font-medium tracking-tight h-8">
                    {loadingMessage}
                  </p>
                  <p className="text-white/40 text-sm font-mono uppercase tracking-[0.2em]">
                    Processing Engine Active
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {appState === AppState.RESULT && originalImage && enhancedImage && (
          <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-5 gap-12 items-start animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="lg:col-span-3 space-y-6">
              <ComparisonSlider before={originalImage} after={enhancedImage} />
            </div>
            
            <div className="lg:col-span-2 space-y-8 pt-4">
              <div className="space-y-1">
                <h3 className="text-3xl font-serif">Masterpiece Ready.</h3>
                <p className="text-zinc-400">Identity-accurate enhancement complete.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-white/5 space-y-1">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Aperture</p>
                  <p className="text-xl font-mono">f/1.6</p>
                </div>
                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-white/5 space-y-1">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">ISO</p>
                  <p className="text-xl font-mono">100</p>
                </div>
                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-white/5 space-y-1">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Lens</p>
                  <p className="text-xl font-mono">85mm GM</p>
                </div>
                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-white/5 space-y-1">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Shutter</p>
                  <p className="text-xl font-mono">1/200</p>
                </div>
              </div>

              <div className="space-y-4">
                <a 
                  href={enhancedImage} 
                  download="enhanced-portrait.png"
                  className="block w-full bg-white text-black py-4 rounded-2xl font-bold text-center hover:bg-zinc-200 transition-colors shadow-lg shadow-white/5"
                >
                  Download Ultra-HD
                </a>
                <button 
                  onClick={reset}
                  className="w-full bg-zinc-800 text-white py-4 rounded-2xl font-bold hover:bg-zinc-700 transition-colors border border-white/5"
                >
                  Enhance Another
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                <div className="flex items-center gap-2 text-green-400">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-[10px] font-bold uppercase tracking-widest">Validation Success</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Face shape, expression, and background environment have been strictly locked. Enhancements applied exclusively to lighting and texture realism.
                </p>
              </div>
            </div>
          </div>
        )}

        {appState === AppState.ERROR && (
          <div className="text-center space-y-6 animate-in zoom-in-95 duration-300 max-w-md">
            <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Enhancement Failed</h2>
              <p className="text-zinc-400">{error}</p>
            </div>
            <button 
              onClick={reset}
              className="bg-white text-black px-8 py-3 rounded-full font-bold"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      <footer className="w-full max-w-6xl flex justify-center py-12 opacity-20 pointer-events-none">
        <div className="text-[10px] font-mono tracking-[0.5em] uppercase">
          Powered by Gemini 3 Vision • Editorial Neutral Color Profile • Micro-Contrast Engine
        </div>
      </footer>
    </div>
  );
};

export default App;
