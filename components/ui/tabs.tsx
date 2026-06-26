'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';

interface TabsContextType { value: string; onValueChange: (v: string) => void; }
const TabsContext = React.createContext<TabsContextType>({ value: '', onValueChange: () => {} });

interface TabsProps { defaultValue?: string; value?: string; onValueChange?: (v: string) => void; className?: string; children?: React.ReactNode; }
function Tabs({ defaultValue = '', value, onValueChange, className, children }: TabsProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const set = (v: string) => { if (value === undefined) setInternal(v); onValueChange?.(v); };
  return <TabsContext.Provider value={{ value: current, onValueChange: set }}><div className={cn('flex flex-col gap-2', className)}>{children}</div></TabsContext.Provider>;
}

const TabsList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} role="tablist" className={cn('inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground', className)} {...props} />
);
TabsList.displayName = 'TabsList';

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { value: string; }
const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, value, ...props }, ref) => {
    const { value: current, onValueChange } = React.useContext(TabsContext);
    return <button ref={ref} role="tab" aria-selected={current === value} onClick={() => onValueChange(value)} className={cn('inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50', current === value ? 'bg-background text-foreground shadow' : '', className)} {...props} />;
  }
);
TabsTrigger.displayName = 'TabsTrigger';

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> { value: string; }
const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, ...props }, ref) => {
    const { value: current } = React.useContext(TabsContext);
    if (current !== value) return null;
    return <div ref={ref} role="tabpanel" className={cn('mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)} {...props} />;
  }
);
TabsContent.displayName = 'TabsContent';

export { Tabs, TabsList, TabsTrigger, TabsContent };
