import { cn } from '@/lib/utils';
import * as React from 'react';
import { Platform, TextInput, type TextInputProps } from 'react-native';

const Input = React.forwardRef<TextInput, TextInputProps>(({ className, style, ...props }, ref) => {
  return (
    <TextInput
      ref={ref}
      placeholderTextColor="#A3A3A3"
      className={cn(
        'flex h-12 w-full flex-row items-center rounded-2xl border border-input bg-background px-4 text-base leading-5 text-foreground',
        props.editable === false && 'opacity-50',
        Platform.select({
          web: 'outline-none transition-all placeholder:text-muted-foreground',
          native: 'placeholder:text-muted-foreground/50'
        }),
        className
      )}
      style={[
        {
          color: '#000000',
        },
        style
      ]}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
