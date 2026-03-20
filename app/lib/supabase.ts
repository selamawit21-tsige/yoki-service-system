


import { createClient } from '@supabase/supabase-js';

// PASTE YOUR ACTUAL STRINGS HERE FROM SUPABASE SETTINGS -> API
const supabaseUrl = 'https://kotkusrxvcksqzfugqzg.supabase.co'; 
const supabaseAnonKey = 'sb_publishable_WJPjIhkoJ3a9lAIZeqyx3w_3lZbhpl6';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);