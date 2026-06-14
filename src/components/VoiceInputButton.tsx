import { useState, useEffect } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';

interface VoiceInputButtonProps {
  onResult: (text: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Map of language codes to BCP-47 for Web Speech API
const LANG_MAP: Record<string, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
};

export function VoiceInputButton({ onResult, className, size = 'md' }: VoiceInputButtonProps) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    const recog = new SR();
    recog.continuous = false;
    recog.interimResults = true;
    recog.maxAlternatives = 1;
    recog.onresult = (e: any) => {
      const last = e.results[e.results.length - 1];
      const text = last[0].transcript;
      setTranscript(text);
      if (last.isFinal) {
        onResult(text);
        setListening(false);
      }
    };
    recog.onerror = (e: any) => {
      setError(e.error || 'Voice input error');
      setListening(false);
    };
    recog.onend = () => {
      setListening(false);
    };
    setRecognition(recog);
    return () => { try { recog.abort(); } catch {} };
  }, [onResult]);

  const start = () => {
    if (!recognition) return;
    setError(null);
    setTranscript('');
    // Read language from current localStorage setting
    const lang = (typeof window !== 'undefined' && localStorage.getItem('ruva_settings'))
      ? JSON.parse(localStorage.getItem('ruva_settings') || '{}').language || 'en'
      : 'en';
    recognition.lang = LANG_MAP[lang] || 'en-IN';
    setListening(true);
    try { recognition.start(); }
    catch (e: any) {
      // Already started
      setError(e?.message || 'Could not start');
      setListening(false);
    }
  };

  const stop = () => {
    if (recognition) {
      try { recognition.stop(); } catch {}
    }
    setListening(false);
  };

  if (!supported) {
    return (
      <div className={cn("flex items-center gap-1 text-[10px] text-slate-400", className)} title="Voice not supported">
        <MicOff size={12}/> Voice not supported
      </div>
    );
  }

  const sizeClass = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 24 : 18;

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <button
        type="button"
        onClick={listening ? stop : start}
        className={cn(
          "rounded-full flex items-center justify-center transition-all",
          sizeClass,
          listening
            ? "bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/30"
            : "bg-[#0F172A] text-white hover:scale-105"
        )}
        title={listening ? "Stop listening" : "Voice input"}
      >
        {listening ? <Loader2 size={iconSize} className="animate-spin"/> : <Mic size={iconSize}/>}
      </button>
      {listening && transcript && (
        <div className="text-xs bg-slate-100 rounded-lg px-2 py-1 max-w-[200px] truncate anim-fade-in">
          🎤 {transcript}
        </div>
      )}
      {error && (
        <div className="text-[10px] text-rose-600">{error}</div>
      )}
    </div>
  );
}
