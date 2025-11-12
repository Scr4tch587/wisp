import { cn } from '@/lib/utils';
import * as React from 'react';
import { Platform, TextInput, type TextInputProps } from 'react-native';

const Input = React.forwardRef<TextInput, TextInputProps>(({ className, ...props }, ref) => (
  <TextInput
    ref={ref}
    placeholderTextColor="#A3A3A3"
    className={cn(
      'h-12 rounded-2xl border border-input bg-background px-4 text-base text-foreground',
      'focus:border-primary focus:ring-2 focus:ring-primary/20',
      Platform.select({ web: 'outline-none transition-all' }),
      className
    )}
    style={{ color: '#000000' }}
    {...props}
  />
));
Input.displayName = 'Input';

export { Input };
