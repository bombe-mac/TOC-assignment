import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../utils/cn'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border',
  {
    variants: {
      variant: {
        default: 'border-white/25 bg-white/12 text-slate-100',
        success: 'border-white/25 bg-white/12 text-slate-100',
        destructive: 'border-slate-300/30 bg-slate-300/15 text-slate-100',
        muted: 'border-white/20 bg-white/10 text-slate-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
