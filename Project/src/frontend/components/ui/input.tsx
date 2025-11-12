import { cn } from '@/lib/utils';
import * as React from 'react';
import { Platform, TextInput, type TextInputProps } from 'react-native';

const Input = React.forwardRef<TextInput, TextInputProps>(({ className, style, ...props }, ref) => {
  const isIOS = Platform.OS === 'ios';
  const padding = isIOS
    ? { paddingTop: 8, paddingBottom: 12 }
    : { paddingTop: 4, paddingBottom: 4 };

  return (
    <TextInput
      ref={ref}
      placeholderTextColor="#A3A3A3"
      className={cn(
        'h-12 rounded-2xl border border-input bg-background px-4 text-base text-foreground',
        'focus:border-primary focus:ring-2 focus:ring-primary/20',
        Platform.select({ web: 'outline-none transition-all' }),
        className
      )}
      style={[
        {
          color: '#000000',
          textAlignVertical: 'center',
          paddingTop: padding.paddingTop,
          paddingBottom: padding.paddingBottom,
        },
        style
      ]}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
