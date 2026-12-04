import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Card } from './Card';

interface DashboardBoxProps {
  title: string;
  /** Right-aligned header control (the EduAdmin "box-controls" slot), e.g. a view-all link. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * EduAdmin-style dashboard widget: a titled box with an optional right-aligned
 * header control, laid out with the project's existing color tokens. Layout
 * only — every value inside is rendered from live API data by the caller.
 */
export function DashboardBox({ title, action, children, className }: DashboardBoxProps) {
  return (
    <Card padded={false} className={cn('overflow-hidden', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-slate-100 px-5 py-4">
        <h2 className="text-base font-semibold text-navy-950">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}
