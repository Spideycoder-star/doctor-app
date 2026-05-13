'use client';

import * as React from 'react';

const TOAST_LIMIT = 3;
const TOAST_REMOVE_DELAY = 3000;

type ToasterToast = {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  variant?: 'default' | 'destructive' | 'success';
};

let count = 0;
const genId = () => (count++).toString();

const listeners: Array<(toasts: ToasterToast[]) => void> = [];
let toastQueue: ToasterToast[] = [];
const timeouts = new Map<string, ReturnType<typeof setTimeout>>();

function subscribe(listener: (toasts: ToasterToast[]) => void) {
  listeners.push(listener);
  return () => {
    const idx = listeners.indexOf(listener);
    if (idx > -1) listeners.splice(idx, 1);
  };
}

function notify() {
  listeners.forEach(l => l(toastQueue));
}

function addToast(props: Omit<ToasterToast, 'id'>) {
  const id = genId();
  const toast: ToasterToast = { ...props, id };
  toastQueue = [...toastQueue.slice(-(TOAST_LIMIT - 1)), toast];
  notify();
  const timeout = setTimeout(() => removeToast(id), TOAST_REMOVE_DELAY);
  timeouts.set(id, timeout);
  return id;
}

function removeToast(id: string) {
  toastQueue = toastQueue.filter(t => t.id !== id);
  notify();
  const timeout = timeouts.get(id);
  if (timeout) clearTimeout(timeout);
  timeouts.delete(id);
}

function useToast() {
  return {
    toast: (props: Omit<ToasterToast, 'id'>) => addToast(props),
    dismiss: (id?: string) => { if (id) removeToast(id); else toastQueue.forEach(t => removeToast(t.id)); },
  };
}

export { useToast };
export type { ToasterToast };

function ToastItem({ toast, onClose }: { toast: ToasterToast; onClose: () => void }) {
  const bg = {
    default: 'bg-white border-slate-200',
    destructive: 'bg-red-600 text-white border-red-600',
    success: 'bg-green-600 text-white border-green-600',
  }[toast.variant || 'default'];
  return (
    <div className={`${bg} border rounded-xl p-4 shadow-lg animate-in slide-in-from-right-4 flex gap-3 items-center min-w-[300px] max-w-sm`}>
      <div className="flex-1 text-sm">
        {toast.title && <p className="font-semibold">{toast.title}</p>}
        {toast.description && <p className="opacity-90 mt-0.5">{toast.description}</p>}
      </div>
      <button onClick={onClose} className="opacity-60 hover:opacity-100">
        ✕
      </button>
    </div>
  );
}

export function Toaster() {
  const [toasts, setToasts] = React.useState<ToasterToast[]>([]);
  React.useEffect(() => subscribe(setToasts), []);
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col-reverse gap-2 pointer-events-none">
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onClose={() => removeToast(t.id)} />
      ))}
    </div>
  );
}