import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckIcon, CrownIcon, SparklesIcon } from 'lucide-react-native';

const PLANS = [
  {
    id: 'free',
    title: 'Free',
    price: '$0',
    cadence: 'forever',
    highlight: 'Perfect for getting started',
    perks: ['5 wisps / month', 'Basic integrations', 'Standard transcription'],
    accent: '#E5E7EB',
  },
  {
    id: 'plus',
    title: 'Plus',
    price: '$19',
    cadence: '/month',
    highlight: 'For power individual contributors',
    perks: ['Unlimited wisps', 'Live highlights', 'Priority transcription'],
    icon: SparklesIcon,
    accent: '#C7D2FE',
  },
  {
    id: 'pro',
    title: 'Pro',
    price: '$39',
    cadence: '/month',
    highlight: 'Best for teams with heavy workflows',
    perks: ['Premium integrations', 'Workspace templates', 'VIP support'],
    icon: CrownIcon,
    accent: '#DDD6FE',
  },
];

export default function UpgradeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1" style={{ backgroundColor: '#FFFFFF' }}>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView edges={['top']} style={{ backgroundColor: '#FFFFFF' }}>
        <View className="flex-row items-center justify-between border-b border-border px-4 py-3">
          <Text className="text-lg font-semibold" style={{ fontFamily: 'Manrope_600SemiBold' }}>
            Upgrade
          </Text>
          <Button variant="ghost" onPress={() => router.back()}>
            <Text style={{ color: '#4B4ACF', fontFamily: 'Manrope_600SemiBold' }}>Close</Text>
          </Button>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingTop: 24, paddingBottom: 32, gap: 16 }}>
        {PLANS.map((plan) => (
          <View
            key={plan.id}
            className="rounded-3xl border border-border bg-card p-6"
            style={{ shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12 }}>
            <View className="flex-row items-center justify-between gap-4">
              <View className="flex-1">
                <Text className="text-lg font-bold" style={{ fontFamily: 'Manrope_700Bold', color: '#111827' }}>
                  {plan.title}
                </Text>
                <Text className="text-xs" style={{ fontFamily: 'Manrope_400Regular', color: '#6B7280' }}>
                  {plan.highlight}
                </Text>
              </View>
              <View className="items-end justify-end gap-2">
                {plan.icon ? (
                  <View className="rounded-full p-2" style={{ backgroundColor: plan.accent }}>
                    <plan.icon size={18} color="#4B4ACF" />
                  </View>
                ) : null}
                <View className="rounded-full px-3 py-1" style={{ backgroundColor: plan.accent }}>
                  <Text className="text-xs font-semibold" style={{ fontFamily: 'Manrope_600SemiBold', color: '#111827' }}>
                    {plan.price} {plan.cadence}
                  </Text>
                </View>
              </View>
            </View>

            <View className="mt-4 gap-3">
              {plan.perks.map((perk) => (
                <View key={perk} className="flex-row items-center gap-3">
                  <View className="rounded-full bg-[#EEF2FF] p-1.5">
                    <CheckIcon size={14} color="#4B4ACF" />
                  </View>
                  <Text className="text-sm" style={{ fontFamily: 'Manrope_500Medium', color: '#111827' }}>
                    {perk}
                  </Text>
                </View>
              ))}
            </View>

            <Button
              className={`mt-6 h-11 rounded-xl ${plan.id === 'free' ? 'bg-[#E5E7EB]' : ''}`}
              style={plan.id === 'free' ? { shadowColor: 'transparent' } : undefined}>
              <Text
                className="text-sm font-semibold"
                style={{ fontFamily: 'Manrope_600SemiBold', color: plan.id === 'free' ? '#4B5563' : '#FFFFFF' }}>
                {plan.id === 'free' ? 'Stay on Free' : plan.id === 'plus' ? 'Upgrade to Plus' : 'Upgrade to Pro'}
              </Text>
            </Button>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
