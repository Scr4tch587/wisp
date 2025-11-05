# Wisp Frontend - React Native + Expo

 **Setup Complete!**

## What's Ready

-  Expo with React Native
-  NativeWind (Tailwind CSS)
-  Expo Router (file-based navigation)
-  Zustand (state management)
-  Basic screens (Home, Capture, Review)
-  WebSocket service (skeleton)
-  API service (skeleton)
-  Voice capture hook (skeleton)

## Start Development

```bash
bun start -- --tunnel
# or
npm start -- --tunnel
```

Then:
- Press `i` for iOS simulator (Mac only)
- Press `a` for Android emulator
- Press `w` for web
- Scan QR with Expo Go app on phone

## Project Structure

```
frontend/
├── app/                  # Expo Router screens
│   ├── _layout.tsx      # Root layout
│   ├── index.tsx        # Home screen 
│   ├── capture.tsx      # Voice capture 
│   └── review.tsx       # Task review 
│
├── components/
│   └── ui/              # Add UI components here
│
├── services/
│   ├── api.ts          # HTTP API calls 
│   └── websocket.ts    # WebSocket connection 
│
├── hooks/
│   └── useVoiceCapture.ts  # Voice recording hook
│
├── stores/
│   └── wispStore.ts    # Zustand state 
│
├── lib/
│   └── utils.ts        # Utilities (cn helper) 
│
├── global.css          # Tailwind styles 
├── tailwind.config.js  # Tailwind config 
└── .env                # Environment vars 
```

## Using Tailwind (NativeWind)

```tsx
<View className="flex-1 bg-white p-4">
  <Text className="text-gray-900 text-2xl font-bold">
    Hello Wisp!
  </Text>
</View>
```

## Adding React Native Reusables Components

```bash
# Add components as needed
bunx @react-native-reusables/cli@latest add button
bunx @react-native-reusables/cli@latest add card
bunx @react-native-reusables/cli@latest add input
```

Components will be added to `components/ui/`

## Connecting to Backend

Make sure backend is running:

```bash
cd ../backend
python3 -m uvicorn app.main:app --reload
```

Backend should be at: `http://localhost:8000`

## Environment Variables

Update `.env` if needed:

```env
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
EXPO_PUBLIC_WS_URL=ws://localhost:8000/api/v1
```

For physical devices, use your computer's IP instead of localhost:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.X:8000/api/v1
EXPO_PUBLIC_WS_URL=ws://192.168.1.X:8000/api/v1
```

## Next Steps

1. **Implement WebSocket connection** in `services/websocket.ts`
2. **Implement voice recording** in `hooks/useVoiceCapture.ts`
3. **Connect capture screen** to WebSocket and voice hook
4. **Add UI components** from react-native-reusables
5. **Implement Zustand store actions** for API calls

## Resources

- [NativeWind Docs](https://www.nativewind.dev)
- [Expo Router Docs](https://docs.expo.dev/router)
- [React Native Reusables](https://reactnativereusables.com)
- [Zustand Docs](https://docs.pmnd.rs/zustand)

---
