import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import * as React from 'react';

type LabelProps = React.ComponentProps<typeof Text>;

function Label({ className, ...props }: LabelProps) {
  return <Text variant="small" className={cn('text-muted-foreground', className)} {...props} />;
}

export { Label };
