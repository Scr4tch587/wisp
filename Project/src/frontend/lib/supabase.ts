import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cpqmvdgvwytrtioqudya.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwcW12ZGd2d3l0cnRpb3F1ZHlhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNzEwNzQsImV4cCI6MjA3Nzg0NzA3NH0.HyuRMiHK_8c4bRMFBPhs3mbIns7ilGTfKUk70laRVgw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});