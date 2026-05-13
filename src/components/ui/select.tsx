import * as React from 'react';
import { cn } from '@/lib/utils';
import { CheckIcon, ChevronDown } from 'lucide-react';

export interface SelectProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  label?: string;
}

export function Select({ options, value, onChange, placeholder = 'Select...', error, label }: SelectProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none',
            'focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors',
            error && 'border-red-500 focus:ring-red-500/20 focus:border-red-500',
            !value && 'text-slate-400'
          )}
        >
          <span>{options.find(o => o.value === value)?.label || placeholder}</span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </button>
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        {open && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg py-1">
            {options.map(opt => (
              <button
                key={opt.value}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className="w-full px-3 py-2 text-sm text-left hover:bg-brand-50 hover:text-brand-700 transition-colors"
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}