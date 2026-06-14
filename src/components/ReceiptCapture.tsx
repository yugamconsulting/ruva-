import { useState, useRef } from 'react';
import { X, Camera, Upload, Trash2 } from 'lucide-react';
import type { Receipt } from '../types';
import { storage } from '../utils/storage';
import { cn } from '../utils/cn';

interface ReceiptCaptureProps {
  expenseId: string;
  existing?: Receipt;
  onClose: () => void;
  onSaved: () => void;
}

export function ReceiptCapture({ expenseId, existing, onClose, onSaved }: ReceiptCaptureProps) {
  const [preview, setPreview] = useState<string | undefined>(existing?.dataUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPreview(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!preview) return;
    const receipts = storage.getReceipts().filter(r => r.expenseId !== expenseId);
    if (existing) {
      const updated: Receipt = { ...existing, dataUrl: preview, timestamp: Date.now() };
      storage.saveReceipts([...receipts, updated]);
    } else {
      const newReceipt: Receipt = {
        id: Date.now().toString(),
        expenseId,
        dataUrl: preview,
        timestamp: Date.now(),
      };
      storage.saveReceipts([...receipts, newReceipt]);
    }
    onSaved();
    onClose();
  };

  const handleDelete = () => {
    if (!existing) return;
    if (!confirm('Delete this receipt?')) return;
    storage.saveReceipts(storage.getReceipts().filter(r => r.id !== existing.id));
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-lg font-extrabold">Receipt</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X size={20}/></button>
        </div>

        <div className="p-4 space-y-4">
          {preview ? (
            <div className="bg-slate-50 rounded-2xl p-3">
              <img src={preview} alt="Receipt" className="w-full rounded-xl max-h-96 object-contain"/>
            </div>
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center">
              <Camera className="mx-auto mb-3 text-slate-400" size={48}/>
              <p className="text-sm text-slate-500 mb-1">No receipt yet</p>
              <p className="text-xs text-slate-400">Capture or upload a photo</p>
            </div>
          )}

          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={e => e.target.files && handleFile(e.target.files[0])} />
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files && handleFile(e.target.files[0])} />

          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => cameraInputRef.current?.click()} className="py-3 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center gap-2">
              <Camera size={16}/> Camera
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="py-3 rounded-xl bg-slate-100 text-slate-900 font-bold flex items-center justify-center gap-2">
              <Upload size={16}/> Upload
            </button>
          </div>

          {existing && (
            <button onClick={handleDelete} className="w-full py-2.5 rounded-xl text-rose-600 font-bold border-2 border-rose-200 flex items-center justify-center gap-2">
              <Trash2 size={16}/> Delete receipt
            </button>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 grid grid-cols-2 gap-2">
          <button onClick={onClose} className="py-3 rounded-xl border-2 border-slate-200 font-bold">Cancel</button>
          <button onClick={handleSave} disabled={!preview} className={cn("py-3 rounded-xl bg-slate-900 text-white font-bold disabled:opacity-40")}>
            {existing ? 'Update' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
