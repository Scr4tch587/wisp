import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { Portal } from '@rn-primitives/portal';
import { LogOutIcon, SettingsIcon, UserRoundIcon, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut, FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';

type MenuItem = {
  id: string;
  icon: LucideIcon;
  label: string;
  hint?: string;
};

const MENU_ITEMS: MenuItem[] = [
  { id: 'profile', icon: UserRoundIcon, label: 'Profile', hint: 'Edit avatar + bio' },
  { id: 'settings', icon: SettingsIcon, label: 'Settings', hint: 'Integrations, Language' },
  { id: 'logout', icon: LogOutIcon, label: 'Log out', hint: 'Safely disconnect' },
];

type UserMenuProps = {
  className?: string;
};

export function UserMenu({ className }: UserMenuProps) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  return (
    <>
      <Pressable
        className={cn('rounded-full', className)}
        onPress={() => setOpen((prev) => !prev)}>
        <Avatar label="WY" size={36} />
      </Pressable>

      {open ? (
        <Portal name="user-menu">
          {/* Dark backdrop overlay - fades in/out */}
          <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
            <Pressable
              className="absolute inset-0 bg-black/40"
              onPress={() => setOpen(false)}
            />
          </Animated.View>
          {/* Menu card - slides down */}
          <Animated.View
            entering={FadeInDown.duration(220)}
            exiting={FadeOutUp.duration(180)}
            style={{ position: 'absolute', left: 16, right: 16, top: 80 }}>
            <View className="items-end">
              <Card className="w-full max-w-sm border-border/90 bg-card shadow-2xl">
              <CardHeader className="gap-3 pb-1 items-center">
                <Avatar label="wy" size={48} />
                <View className="items-center">
                  <Text className="text-base font-semibold text-foreground">William Yang</Text>
                  <Text className="text-xs text-muted-foreground">william@wisp.ai</Text>
                </View>
                <View className="rounded-full px-3 py-1" style={{ backgroundColor: '#F3E8FF' }}>
                  <Text className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: '#9333EA' }}>
                    Pro
                  </Text>
                </View>
              </CardHeader>
              <CardContent className="gap-1.5 pt-0 pb-2">
                {MENU_ITEMS.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setOpen(false);
                      if (item.id === 'profile') {
                        router.push('/profile');
                      } else if (item.id === 'settings') {
                        router.push('/settings');
                      } else if (item.id === 'logout') {
                        // TODO: Handle logout
                      }
                    }}
                    className="flex-row items-center gap-3 rounded-2xl px-2 py-2.5 active:bg-secondary">
                    <View className="rounded-full p-2" style={{ backgroundColor: '#F5F5F5' }}>
                      <Icon as={item.icon} className="text-foreground" size={18} />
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
              <CardFooter className="pt-2">
                <Button
                  className="h-11 flex-1 rounded-xl"
                  onPress={() => {
                    setOpen(false);
                    router.push('/upgrade');
                  }}>
                  <Text
                    className="text-sm font-semibold"
                    style={{ fontFamily: 'Manrope_600SemiBold', color: '#FFFFFF' }}>
                    Upgrade
                  </Text>
                </Button>
              </CardFooter>
            </Card>
            </View>
          </Animated.View>
        </Portal>
      ) : null}
    </>
  );
}
