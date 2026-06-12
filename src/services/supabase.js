import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://mueqgkxdtxscosncrzrh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11ZXFna3hkdHhzY29zbmNyenJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyODQzMjgsImV4cCI6MjA5Njg2MDMyOH0.RoLR0iwPb18LXdo-W9mT_moFudg-ae2Ch4ol83KDDgM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});