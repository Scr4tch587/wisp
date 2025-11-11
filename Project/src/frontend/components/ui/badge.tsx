import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Text, View, type ViewProps } from 'react-native';

const badgeVariants = cva(
  'rounded-full border px-3 py-1',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary/10 text-primary',
        success: 'border-transparent bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
        warning: 'border-transparent bg-amber-500/15 text-amber-600 dark:text-amber-300',
        outline: 'border-border text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

type BadgeProps = ViewProps & VariantProps<typeof badgeVariants> & { labelClassName?: string };

function Badge({ className, children, variant, labelClassName, ...props }: BadgeProps) {
  return (
    <View className={cn(badgeVariants({ variant }), className)} {...props}>
      <Text className={cn('text-xs font-semibold uppercase tracking-wide', labelClassName)}>{children}</Text>
    </View>
  );
}

export { Badge, badgeVariants };
