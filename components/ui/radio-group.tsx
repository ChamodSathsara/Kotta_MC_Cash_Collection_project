'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';

interface RadioGroupContextType { value: string; name?: string; onValueChange?: (v: string) => void; }
const RadioGroupContext = React.createContext<RadioGroupContextType>({ value: '' });

interface RadioGroupProps { value?: string; defaultValue?: string; onValueChange?: (v: string) => void; name?: string; className?: string; children?: React.ReactNode; }
function RadioGroup({ value, defaultValue = '', onValueChange, name, className, children }: RadioGroupProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const set = (v: string) => { if (value === undefined) setInternal(v); onValueChange?.(v); };
  return <RadioGroupContext.Provider value={{ value: current, name, onValueChange: set }}><div role="radiogroup" className={cn('grid gap-2', className)}>{children}</div></RadioGroupContext.Provider>;
}

interface RadioGroupItemProps extends React.InputHTMLAttributes<HTMLInputElement> { value: string; }
const RadioGroupItem = React.forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ value, className, id, ...props }, ref) => {
    const { value: current, name, onValueChange } = React.useContext(RadioGroupContext);
    return (
      <div className="flex items-center">
        <button
          type="button"
          role="radio"
          aria-checked={current === value}
          onClick={() => onValueChange?.(value)}
          className={cn('aspect-square h-4 w-4 rounded-full border border-primary text-primary ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50', current === value ? 'bg-primary' : '', className)}
        >
          {current === value && <span className="flex items-center justify-center w-full h-full"><span className="h-2 w-2 rounded-full bg-white" /></span>}
        </button>
        <input ref={ref} type="radio" name={name} value={value} checked={current === value} onChange={() => onValueChange?.(value)} className="sr-only" {...props} />
      </div>
    );
  }
);
RadioGroupItem.displayName = 'RadioGroupItem';

export { RadioGroup, RadioGroupItem };
