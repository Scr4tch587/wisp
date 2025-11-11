import { SignUpForm } from '@/components/blocks/auth/sign-up-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Link, Stack, useRouter } from 'expo-router';
import { LayersIcon, UsersIcon } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const BENEFITS = [
  { icon: UsersIcon, title: 'Shared wisps', copy: 'Review transcripts as a team and refine tool calls before sending.' },
  { icon: LayersIcon, title: 'Stack automations', copy: 'Chain reminders, Notion docs, Jira issues, and emails in a single capture.' },
];

export default function SignUpScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}>
        <View className="gap-8 px-5 pt-10">
          <View className="gap-3">
            <Badge className="w-max border-primary/30 bg-primary/10">
              <Text className="text-xs font-semibold uppercase tracking-wider text-primary">
                Teams launchpad
              </Text>
            </Badge>
            <Text variant="h1" className="text-left text-foreground">
              Create your Wisp workspace
            </Text>
            <Text variant="lead" className="text-left text-muted-foreground">
              Bring your crew, connect tools, and keep every voice command auditable. Free for the
              first 100 wisps each month.
            </Text>
          </View>

          <SignUpForm onSubmit={() => router.push('/dashboard')} className="border-primary/10" />

          <Card className="border border-primary/20 bg-secondary/60">
            <CardContent className="gap-4">
              {BENEFITS.map((item) => (
                <View key={item.title} className="flex-row items-start gap-4">
                  <View className="rounded-2xl bg-primary/10 p-3">
                    <Icon as={item.icon} className="text-primary" size={20} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">{item.title}</Text>
                    <Text className="text-sm text-muted-foreground">{item.copy}</Text>
                  </View>
                </View>
              ))}
            </CardContent>
          </Card>

          <View className="items-center gap-3">
            <Text className="text-sm text-muted-foreground">
              Already have access?{' '}
              <Link href="/sign-in" asChild>
                <Text className="text-sm font-semibold text-primary">Sign in</Text>
              </Link>
            </Text>
            <Button variant="ghost" onPress={() => router.push('/dashboard')}>
              <Text className="text-base font-semibold text-primary">Preview the workspace</Text>
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
