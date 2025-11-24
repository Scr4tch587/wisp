try {
  require('expo/metro-config');
  console.log('expo/metro-config loaded');
} catch (e) {
  console.error('Failed to load expo/metro-config:', e.message);
}

try {
  require('nativewind/metro');
  console.log('nativewind/metro loaded');
} catch (e) {
  console.error('Failed to load nativewind/metro:', e.message);
}
