import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const roomCode = import.meta.env.VITE_ROOM_CODE;
export const isConfigured = Boolean(url && key && roomCode);
export const supabase = isConfigured ? createClient(url, key, { auth: { persistSession: true } }) : null;
