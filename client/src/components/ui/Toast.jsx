import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Info } from 'lucide-react';

// Minimal global toast system — no provider needed.
// Usage: import { toast } from './Toast';  toast.success('Saved');
let addToastFn = null;
let counter = 0;

export const toast = {
  success: (msg) => addToastFn?.({ id: ++counter, type: 'success', msg }),
  error: (msg) => addToastFn?.({ id: ++counter, type: 'error', msg }),
  info: (msg) => addToastFn?.({ id: ++counter, type: 'info', msg }),
};

const icons = { success: CheckCircle, error: XCircle, info: Info };
const styles = {
  success: 'border-green-200 text-green-700',
  error: 'border-red-200 text-red-700',
  info: 'border-blue-200 text-blue-700',
};

export default function ToastHost() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    addToastFn = (t) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), 3000);
    };
    return () => { addToastFn = null; };
  }, []);

  return (
    <div className="fixed top-4 right-4 z-[100] space-y-2">
      {items.map((t) => {
        const Icon = icons[t.type];
        return (
          <div key={t.id} className={`flex items-center gap-2 bg-white shadow-lg border rounded-lg px-4 py-3 text-sm font-medium min-w-[240px] ${styles[t.type]}`}>
            <Icon className="w-4 h-4 shrink-0" />
            <span>{t.msg}</span>
          </div>
        );
      })}
    </div>
  );
}
