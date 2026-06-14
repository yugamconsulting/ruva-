import { useState, useEffect } from 'react';
import { X, ChevronRight, Sparkles } from 'lucide-react';

interface OnboardingHintProps {
  storageKey: string;
  title: string;
  description: string;
  emoji?: string;
  onDismiss?: () => void;
}

const SEEN_KEY_PREFIX = 'ruva_hint_seen_';

export function OnboardingHint({ storageKey, title, description, emoji, onDismiss }: OnboardingHintProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEN_KEY_PREFIX + storageKey)) {
        setVisible(true);
      }
    } catch {}
  }, [storageKey]);

  const dismiss = () => {
    try { localStorage.setItem(SEEN_KEY_PREFIX + storageKey, '1'); } catch {}
    setVisible(false);
    onDismiss?.();
  };

  if (!visible) return null;

  return (
    <div className="bg-gradient-to-br from-violet-50 to-purple-50 border-2 border-violet-200 rounded-2xl p-3 relative anim-fade-in">
      <button onClick={dismiss} className="absolute top-1.5 right-1.5 p-1 text-slate-400 hover:text-slate-700">
        <X size={14}/>
      </button>
      <div className="flex items-start gap-2 pr-5">
        {emoji && <div className="text-2xl shrink-0">{emoji}</div>}
        <div className="flex-1 min-w-0">
          <div className="font-bold text-sm text-violet-900 flex items-center gap-1.5">
            <Sparkles size={12} className="text-violet-600"/>
            {title}
          </div>
          <div className="text-xs text-slate-700 mt-1">{description}</div>
          <button onClick={dismiss} className="mt-2 text-[10px] font-semibold text-violet-700 hover:underline flex items-center gap-1">
            Got it <ChevronRight size={10}/>
          </button>
        </div>
      </div>
    </div>
  );
}
