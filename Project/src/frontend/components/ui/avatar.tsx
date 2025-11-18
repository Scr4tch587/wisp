import { cn } from '@/lib/utils';
import * as React from 'react';
import { Text, View, type ViewProps } from 'react-native';

type AvatarProps = ViewProps & {
  label?: string;
  size?: number;
};

function Avatar({ className, label = 'W', size = 44, ...props }: AvatarProps) {
  return (
    <View
      style={{ height: size, width: size, borderRadius: size / 2 }}
      className={cn('items-center justify-center border border-border/70 bg-primary/10', className)}
      {...props}>
      <Text className="text-base font-semibold uppercase text-primary">{label.slice(0, 2)}</Text>
    </View>
  );
}

export { Avatar };
