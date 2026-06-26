'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

interface SelectContextType { value: string; onValueChange: (v: string) => void; open: boolean; setOpen: (v: boolean) => void; }
const SelectContext = React.createContext<SelectContextType>({ value: '', onValueChange: () => {}, open: false, setOpen: () => {} });

interface SelectProps { value?: string; defaultValue?: string; onValueChange?: (v: string) => void; children?: React.ReactNode; }
function Select({ value, defaultValue = '', onValueChange, children }: SelectProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const current = value !== undefined ? value : internal;
  const set = (v: string) => { if (value === undefined) setInternal(v); onValueChange?.(v); };
  return <SelectContext.Provider value={{ value: current, onValueChange: set, open, setOpen }}><div className="relative inline-block w-full">{children}</div></SelectContext.Provider>;
}

interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}
const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className, children, ...props }, ref) => {
    const { open, setOpen } = React.useContext(SelectContext);
    return <button ref={ref} type="button" onClick={() => setOpen(!open)} className={cn('flex h-9 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50', className)} {...props}>{children}<ChevronDown className="h-4 w-4 opacity-50" /></button>;
  }
);
SelectTrigger.displayName = 'SelectTrigger';

function SelectValue({ placeholder }: { placeholder?: string }) {
  const { value } = React.useContext(SelectContext);
  return <span className={cn(!value && 'text-muted-foreground')}>{value || placeholder}</span>;
}

const SelectContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const { open } = React.useContext(SelectContext);
    if (!open) return null;
    return <div ref={ref} className={cn('absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md', className)} {...props}>{children}</div>;
  }
);
SelectContent.displayName = 'SelectContent';

interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> { value: string; }
const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
  ({ className, value, children, ...props }, ref) => {
    const { onValueChange, setOpen } = React.useContext(SelectContext);
    return <div ref={ref} onClick={() => { onValueChange(value); setOpen(false); }} className={cn('relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground', className)} {...props}>{children}</div>;
  }
);
SelectItem.displayName = 'SelectItem';

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };
