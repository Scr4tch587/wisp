import React, { useState, useEffect, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  Animated,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

export default function WispScreen() {
  const [isRecording, setIsRecording] = useState(false);
  const [message, setMessage] = useState('');
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const iconOpacity = useRef(new Animated.Value(1)).current;

// Replace the useEffect with this:
useEffect(() => {
  console.log('Recording state changed:', isRecording);
  if (isRecording) {
    // Hide icon
    Animated.timing(iconOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Start pulsing animation - pulse between 1 and 0.85 instead of 0.7
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Scale up
    Animated.timing(scaleAnim, {
      toValue: 1.08,
      duration: 300,
      useNativeDriver: true,
    }).start();
  } else {
    // Show icon
    Animated.timing(iconOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Stop pulsing and reset
    pulseAnim.stopAnimation(() => {
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });

    // Scale back to normal
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }
}, [isRecording]);

const handleMicClick = () => {
  setIsRecording(prev => {
    console.log('Mic clicked! Current:', prev, '-> New:', !prev);
    return !prev;
  });
};

  const handleSuggestionClick = (text: string) => {
    setMessage(text);
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path fillRule="evenodd" clipRule="evenodd" d="M3.1 6C3.1 5.503 3.503 5.1 4 5.1H20C20.497 5.1 20.9 5.503 20.9 6C20.9 6.497 20.497 6.9 20 6.9H4C3.503 6.9 3.1 6.497 3.1 6Z" fill="black"/>
            <Path fillRule="evenodd" clipRule="evenodd" d="M3.1 12C3.1 11.503 3.417 11.1 3.807 11.1H16.392C16.783 11.1 17.1 11.503 17.1 12C17.1 12.497 16.783 12.9 16.392 12.9H3.807C3.417 12.9 3.1 12.497 3.1 12Z" fill="black"/>
            <Path fillRule="evenodd" clipRule="evenodd" d="M3.1 18C3.1 17.503 3.503 17.1 4 17.1H20C20.497 17.1 20.9 17.503 20.9 18C20.9 18.497 20.497 18.9 20 18.9H4C3.503 18.9 3.1 18.497 3.1 18Z" fill="black"/>
          </Svg>
        </TouchableOpacity>
        <Text style={styles.title}>Wisp</Text>
        <View style={styles.profileImage} />
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Microphone Button */}
        {/* Microphone Button */}
    {/* Microphone Button */}
{/* Microphone Button */}
<View style={styles.micContainer}>
  <TouchableOpacity 
    onPress={handleMicClick} 
    activeOpacity={0.8}
    style={styles.touchableArea}
  >
    {/* Visual layer with animations */}
    <Animated.View
      style={[
        styles.micButton,
        { transform: [{ scale: scaleAnim }] },
      ]}
      pointerEvents="none"
    >
      {isRecording ? (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: pulseAnim }]} pointerEvents="none">
          <LinearGradient
            colors={['#4b9f93', '#1e6f6a', '#0d4d47']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientButton}
          />
        </Animated.View>
      ) : (
        <View style={[styles.micBackgroundIdle, StyleSheet.absoluteFill]} pointerEvents="none" />
      )}
      
      <Animated.View style={{ opacity: iconOpacity }} pointerEvents="none">
        <Svg width={40} height={40} viewBox="0 0 40 40" fill="none">
          <Path d="M20 23.3333C18.6112 23.3333 17.4306 22.8472 16.4584 21.875C15.4862 20.9028 15 19.7222 15 18.3333V8.33334C15 6.94445 15.4862 5.7639 16.4584 4.79168C17.4306 3.81945 18.6112 3.33334 20 3.33334C21.3889 3.33334 22.5695 3.81945 23.5417 4.79168C24.5139 5.7639 25 6.94445 25 8.33334V18.3333C25 19.7222 24.5139 20.9028 23.5417 21.875C22.5695 22.8472 21.3889 23.3333 20 23.3333ZM18.3334 35V29.875C15.4445 29.4861 13.0556 28.1945 11.1667 26C9.27782 23.8056 8.33337 21.25 8.33337 18.3333H11.6667C11.6667 20.6389 12.4792 22.6042 14.1042 24.2292C15.7292 25.8542 17.6945 26.6667 20 26.6667C22.3056 26.6667 24.2709 25.8542 25.8959 24.2292C27.5209 22.6042 28.3334 20.6389 28.3334 18.3333H31.6667C31.6667 21.25 30.7223 23.8056 28.8334 26C26.9445 28.1945 24.5556 29.4861 21.6667 29.875V35H18.3334Z" fill="#1E6F6A"/>
        </Svg>
      </Animated.View>
    </Animated.View>
  </TouchableOpacity>

  {/* Pulsing rings when recording */}
  {isRecording && (
    <>
      <Animated.View 
        style={[
          styles.pulsingRing,
          {
            opacity: pulseAnim.interpolate({
              inputRange: [0.85, 1],
              outputRange: [0, 0.6]
            }),
            transform: [{
              scale: pulseAnim.interpolate({
                inputRange: [0.85, 1],
                outputRange: [1, 1.3]
              })
            }]
          }
        ]} 
        pointerEvents="none" 
      />
      <Animated.View 
        style={[
          styles.pulsingRing,
          {
            opacity: pulseAnim.interpolate({
              inputRange: [0.85, 1],
              outputRange: [0.3, 0]
            }),
            transform: [{
              scale: pulseAnim.interpolate({
                inputRange: [0.85, 1],
                outputRange: [1.15, 1.5]
              })
            }]
          }
        ]} 
        pointerEvents="none" 
      />
    </>
  )}
</View>
        <Text style={styles.suggestionText}>
          Try saying: "Schedule a meeting for tomorrow."
        </Text>

        <View style={styles.cardsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <TouchableOpacity onPress={() => handleSuggestionClick('Remind me to go buy milk')} style={styles.card}>
              <Text style={styles.cardTitle}>Remind me</Text>
              <Text style={styles.cardText}>To go buy milk</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleSuggestionClick('Schedule a meeting with Paul Ward')} style={styles.card}>
              <Text style={styles.cardTitle}>Schedule a meeting</Text>
              <Text style={styles.cardText}>With Paul Ward</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleSuggestionClick('Set a timer for 10 minutes')} style={styles.card}>
              <Text style={styles.cardTitle}>Set a timer</Text>
              <Text style={styles.cardText}>For 10 minutes</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>

      {/* Bottom Input Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.inputContainer}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            onSubmitEditing={handleSendMessage}
            placeholder="Send a message"
            placeholderTextColor="#49454f"
            style={[styles.textInput, { fontFamily: 'Manrope_400Regular' }]}
            returnKeyType="send"
          />
          <TouchableOpacity onPress={handleSendMessage} disabled={!message.trim()} style={[styles.sendButton, { opacity: message.trim() ? 1 : 0.4 }]}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
              <Path d="M3 20V4L22 12L3 20ZM5 17L16.85 12L5 7V10.5L11 12L5 13.5V17Z" fill="#1E6F6A"/>
            </Svg>
          </TouchableOpacity>
        </View>
        <View style={styles.homeIndicator} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { 
  height: 56, 
  flexDirection: 'row', 
  alignItems: 'center', 
  justifyContent: 'space-between', 
  paddingHorizontal: 16, 
  backgroundColor: '#FFFFFF', 
  marginTop: 28,
  paddingTop: 8,
},
  iconButton: { width: 24, height: 24 },
  title: { fontSize: 20, fontWeight: '600', color: '#4b9f93', fontFamily: 'Manrope_600SemiBold' },
  profileImage: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#D1D5DB' },
  mainContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 20, paddingTop: 150 },
  micContainer: { marginBottom: 40, position: 'relative' },
  micButton: { width: 136, height: 136, borderRadius: 68, justifyContent: 'center', alignItems: 'center' },
  micBackgroundIdle: { 
  backgroundColor: '#d0e5e0',
  width: 136,
  height: 136,
  borderRadius: 68,
},
gradientButton: {
  width: 136,
  height: 136,
  borderRadius: 68,
  shadowColor: '#1e6f6a',
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.3,
  shadowRadius: 25,
  elevation: 10,
},
pulsingRing: {
  position: 'absolute',
  width: 136,
  height: 136,
  borderRadius: 68,
  borderWidth: 3,
  borderColor: '#1e6f6a',
  backgroundColor: 'transparent',
},
  micBackgroundRecording: { backgroundColor: '#1e6f6a', shadowColor: '#1e6f6a', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 25, elevation: 10 },
  ring1: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 68, borderWidth: 2, borderColor: '#1e6f6a', opacity: 0.75 },
  ring2: { position: 'absolute', top: -8, left: -8, right: -8, bottom: -8, borderRadius: 76, borderWidth: 2, borderColor: '#4b9f93', opacity: 0.5 },
  suggestionText: { fontSize: 14, fontWeight: '500', color: '#1e6f6a', textAlign: 'center', marginBottom: 24, paddingHorizontal: 16, fontFamily: 'Manrope_600SemiBold' },
  cardsContainer: { height: 100, width: '100%' },
  scrollContent: { paddingHorizontal: 24, gap: 16, alignItems: 'center' },
  card: { width: 225, height: 80, borderRadius: 12, backgroundColor: '#fafcff', padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 3, justifyContent: 'center' },
  cardTitle: { fontSize: 14, color: '#1e6f6a', marginBottom: 4, fontFamily: 'Manrope_700Bold' },
  cardText: { fontSize: 14, color: '#1e6f6a', fontFamily: 'Manrope_400Regular' },
  bottomBar: { backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 48, shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', height: 50, borderRadius: 28, backgroundColor: '#d0e5e0', paddingHorizontal: 20 },
  textInput: { flex: 1, fontSize: 14, color: '#49454f', fontFamily: 'Manrope_400Regular' },
  sendButton: { width: 24, height: 24, marginLeft: 12 },
  homeIndicator: { width: 134, height: 5, borderRadius: 100, backgroundColor: '#000000', marginTop: 12, alignSelf: 'center' },
  touchableArea: {
  width: 136,
  height: 136,
  justifyContent: 'center',
  alignItems: 'center',},
});