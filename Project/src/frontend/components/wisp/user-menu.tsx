import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { Portal } from '@rn-primitives/portal';
import { ChevronDownIcon, LogOutIcon, SettingsIcon, UserRoundIcon, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

type MenuItem = {
  id: string;
  icon: LucideIcon;
  label: string;
  hint?: string;
};

const MENU_ITEMS: MenuItem[] = [
  { id: 'profile', icon: UserRoundIcon, label: 'Profile', hint: 'Edit voice + avatar' },
  { id: 'settings', icon: SettingsIcon, label: 'Preferences', hint: 'Integrations, MCP' },
  { id: 'logout', icon: LogOutIcon, label: 'Sign out', hint: 'Safely disconnect' },
];

type UserMenuProps = {
  className?: string;
};

export function UserMenu({ className }: UserMenuProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Pressable
        className={cn(
          'flex-row items-center gap-3 rounded-full border px-3 py-2',
          open
            ? 'border-primary/50 bg-primary/10'
            : 'border-border/70 bg-card/90',
          className
        )}
        onPress={() => setOpen((prev) => !prev)}>
        <Avatar label="wy" size={40} />
        <View className="mr-1 flex-1">
          <Text className="text-sm font-semibold text-foreground">William Yang</Text>
          <Text className="text-xs text-muted-foreground">Product, Wisp</Text>
        </View>
        <Icon
          as={ChevronDownIcon}
          className={cn('text-muted-foreground transition-transform', open && 'rotate-180')}
          size={18}
        />
      </Pressable>

      {open ? (
        <Portal name="user-menu">
          {/* Dark backdrop overlay */}
          <Pressable
            className="absolute inset-0 bg-black/40"
            onPress={() => setOpen(false)}
          />
          {/* Menu card - positioned with safe margins */}
          <View className="absolute inset-x-4 top-20 items-end">
            <Card className="w-full max-w-sm border-border/90 bg-card shadow-2xl">
              <CardHeader className="gap-3 pb-2">
                <View className="flex-row items-center gap-3">
                  <Avatar label="wy" size={48} />
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">William Yang</Text>
                    <Text className="text-xs text-muted-foreground">william@wisp.ai</Text>
                  </View>
                </View>
                <Badge variant="outline" className="w-max border-primary/30 bg-primary/5">
                  <Text className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                    Founder workspace
                  </Text>
                </Badge>
              </CardHeader>
              <CardContent className="gap-2 pb-2">
                {MENU_ITEMS.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setOpen(false);
                      // TODO: Handle menu item action
                    }}
                    className="flex-row items-center gap-3 rounded-2xl px-2 py-3 active:bg-accent/60">
                    <View className="rounded-2xl bg-secondary p-2">
                      <Icon as={item.icon} className="text-primary" size={18} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-foreground">{item.label}</Text>
                      {item.hint ? (
                        <Text className="text-xs text-muted-foreground">{item.hint}</Text>
                      ) : null}
                    </View>
                  </Pressable>
                ))}
              </CardContent>
              <Separator />
              <CardFooter className="flex gap-3">
                <Button variant="outline" className="flex-1 rounded-2xl border-dashed">
                  <Text className="text-sm font-semibold text-foreground">Invite teammate</Text>
                </Button>
                <Button className="rounded-2xl bg-primary px-5">
                  <Text className="text-sm font-semibold text-primary-foreground">Upgrade</Text>
                </Button>
              </CardFooter>
            </Card>
          </View>
        </Portal>
      ) : null}
    </>
  );
}
