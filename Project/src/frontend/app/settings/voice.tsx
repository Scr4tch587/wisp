import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView, Pressable, Switch, Text as RNText } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, ChevronDownIcon } from 'lucide-react-native';

const VOICE_VARIANTS = [
  { id: 'solstice', label: 'Solstice', accent: 'Warm · North American' },
  { id: 'aurora', label: 'Aurora', accent: 'Calm · Canadian' },
  { id: 'vela', label: 'Vela', accent: 'Crisp · British' },
  { id: 'lyra', label: 'Lyra', accent: 'Friendly · Australian' },
];

const TONE_PRESETS = [
  { id: 'balanced', label: 'Balanced', description: 'Blend of natural + assertive cues.' },
  { id: 'natural', label: 'Natural', description: 'Soft cadence for reflective capture.' },
  { id: 'assertive', label: 'Assertive', description: 'High clarity for action items.' },
];

const ENERGY_PRESETS = [
  { id: 'soft', label: 'Soft', description: 'Gentle nudges + low-energy prompts.' },
  { id: 'neutral', label: 'Neutral', description: 'Default pacing for most flows.' },
  { id: 'energetic', label: 'Energetic', description: 'Upbeat tone for quick brainstorms.' },
];

export default function VoiceSettingsScreen() {
  const router = useRouter();
  const [voiceVariant, setVoiceVariant] = React.useState(VOICE_VARIANTS[0].id);
  const [tonePreset, setTonePreset] = React.useState('balanced');
  const [energyPreset, setEnergyPreset] = React.useState('neutral');
  const [liveHighlights, setLiveHighlights] = React.useState(true);
  const [noiseSuppression, setNoiseSuppression] = React.useState(true);

  return (
    <View className="flex-1" style={{ backgroundColor: '#FFFFFF' }}>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView edges={['top']} style={{ backgroundColor: '#FFFFFF' }}>
        <View className="flex-row items-center border-b border-border px-4 py-3">
          <Pressable
            onPress={() => router.back()}
            className="rounded-lg p-1.5 active:bg-secondary">
            <ArrowLeftIcon size={22} color="#000000" />
          </Pressable>
          <Text
            className="flex-1 text-center text-lg font-semibold"
            style={{ fontFamily: 'Manrope_600SemiBold', marginRight: 40 }}>
            Voice & Recording
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}>
        <View className="mb-4">
          <Text
            className="mb-2 text-xs font-semibold uppercase tracking-wide"
            style={{ fontFamily: 'Manrope_600SemiBold', color: '#737373' }}>
            Voice Variant
          </Text>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Pressable className="flex-row items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 active:bg-secondary">
                <View>
                  <Text
                    className="text-base font-semibold"
                    style={{ fontFamily: 'Manrope_600SemiBold', color: '#111111' }}>
                    {VOICE_VARIANTS.find((variant) => variant.id === voiceVariant)?.label}
                  </Text>
                  <Text
                    className="text-xs"
                    style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                    {VOICE_VARIANTS.find((variant) => variant.id === voiceVariant)?.accent}
                  </Text>
                </View>
                <ChevronDownIcon size={18} color="#9CA3AF" />
              </Pressable>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64" sideOffset={8}>
              <DropdownMenuLabel>Choose a voice</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={voiceVariant} onValueChange={setVoiceVariant}>
                {VOICE_VARIANTS.map((variant) => (
                  <DropdownMenuRadioItem key={variant.id} value={variant.id} className="flex-row items-start gap-2">
                    <View>
                      <RNText style={{ fontFamily: 'Manrope_600SemiBold', fontSize: 14, color: '#111111' }}>
                        {variant.label}
                      </RNText>
                      <RNText style={{ fontFamily: 'Manrope_400Regular', fontSize: 12, color: '#6B7280' }}>
                        {variant.accent}
                      </RNText>
                    </View>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </View>

        <View className="mb-6">
          <Text
            className="mb-2 text-xs font-semibold uppercase tracking-wide"
            style={{ fontFamily: 'Manrope_600SemiBold', color: '#737373' }}>
            Tone & Delivery
          </Text>
          <View className="gap-4">
            <View>
              <Text
                className="mb-2 text-[13px] font-semibold"
                style={{ fontFamily: 'Manrope_600SemiBold', color: '#111111' }}>
                Personality
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {TONE_PRESETS.map((preset) => (
                  <Pressable
                    key={preset.id}
                    onPress={() => setTonePreset(preset.id)}
                    className={cn('rounded-2xl border px-3 py-2', tonePreset === preset.id ? 'border-[#4B4ACF] bg-[#F4F2FF]' : 'border-border bg-card')}
                    style={{ width: '48%' }}>
                    <Text
                      className="text-sm font-semibold"
                      style={{ fontFamily: 'Manrope_600SemiBold', color: '#111111' }}>
                      {preset.label}
                    </Text>
                    <Text
                      className="mt-1 text-[11px]"
                      style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                      {preset.description}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View>
              <Text
                className="mb-2 text-[13px] font-semibold"
                style={{ fontFamily: 'Manrope_600SemiBold', color: '#111111' }}>
                Energy
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {ENERGY_PRESETS.map((preset) => (
                  <Pressable
                    key={preset.id}
                    onPress={() => setEnergyPreset(preset.id)}
                    className={cn('rounded-2xl border px-3 py-2', energyPreset === preset.id ? 'border-[#4B4ACF] bg-[#F4F2FF]' : 'border-border bg-card')}
                    style={{ width: '48%' }}>
                    <Text
                      className="text-sm font-semibold"
                      style={{ fontFamily: 'Manrope_600SemiBold', color: '#111111' }}>
                      {preset.label}
                    </Text>
                    <Text
                      className="mt-1 text-[11px]"
                      style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                      {preset.description}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>

        <View>
          <Text
            className="mb-2 text-xs font-semibold uppercase tracking-wide"
            style={{ fontFamily: 'Manrope_600SemiBold', color: '#737373' }}>
            Recording Options
          </Text>
          <View className="rounded-2xl border border-border bg-card">
            <View className="flex-row items-center justify-between px-4 py-3">
              <View className="flex-1 pr-3">
                <Text
                  className="text-sm font-semibold"
                  style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                  Live Highlights
                </Text>
                <Text
                  className="text-xs"
                  style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                  Surface summaries while a capture is running.
                </Text>
              </View>
              <Switch value={liveHighlights} onValueChange={setLiveHighlights} />
            </View>
            <View className="h-px bg-[#F5F5F5]" />
            <View className="flex-row items-center justify-between px-4 py-3">
              <View className="flex-1 pr-3">
                <Text
                  className="text-sm font-semibold"
                  style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                  Noise Suppression
                </Text>
                <Text
                  className="text-xs"
                  style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                  Reduce background sounds while recording.
                </Text>
              </View>
              <Switch value={noiseSuppression} onValueChange={setNoiseSuppression} />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
