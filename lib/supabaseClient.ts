import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://kitgdsgpxofljukynyou.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtpdGdkc2dweG9mbGp1a3lueW91Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5NzU3ODQsImV4cCI6MjA3NjU1MTc4NH0.vu-8ynRpk1KCbFhYxfICWZRArWtaNy5TwadMTaPko8M';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
