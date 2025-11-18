import { cn } from '@/lib/utils';
import * as React from 'react';
import { View, type ViewProps } from 'react-native';

const Separator = React.forwardRef<View, ViewProps>(({ className, ...props }, ref) => (
  <View ref={ref} className={cn('h-px w-full bg-border/70', className)} {...props} />
));
Separator.displayName = 'Separator';

export { Separator };
