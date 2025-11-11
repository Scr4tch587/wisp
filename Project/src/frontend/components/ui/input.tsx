import { cn } from '@/lib/utils';
import * as React from 'react';
import { Platform, TextInput, type TextInputProps } from 'react-native';

const Input = React.forwardRef<TextInput, TextInputProps>(({ className, ...props }, ref) => (
  <TextInput
    ref={ref}
    placeholderTextColor="rgba(148, 163, 184, 0.9)"
    className={cn(
      'h-12 rounded-2xl border border-input/80 bg-background/95 px-4 text-base text-foreground',
      'focus:border-primary focus:ring-2 focus:ring-primary/20',
      Platform.select({ web: 'outline-none transition-all' }),
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export { Input };
