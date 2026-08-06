import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.error(
    'Missing Supabase env vars. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
  );
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '');

/** Row shape of the public.profiles table. */
export interface ProfileRow {
  id: string;
  name: string;
  email: string;
  quiz_coins: number;
  created_at: string;
}

/** Row shape of the public.videos table (replaces videos.json). */
export interface VideoRow {
  id: number;
  title: string;
  youtube_id: string;
  coins: number;
  category: string;
  difficulty: string;
  thumbnail: string;
  estimated_time: number;
  description: string;
  quiz: { question: string; options: string[]; answer: number }[];
  created_at: string;
}

/** Row shape of the public.products table (redeem-with-coins catalog). */
export interface ProductRow {
  id: number;
  name: string;
  description: string;
  image_url: string;
  coin_cost: number;
  cash_value: string;
  stock: number | null;
  created_at: string;
}

/** Row shape of the public.redemptions table (order/payout tracking). */
export interface RedemptionRow {
  id: number;
  user_id: string;
  product_id: number | null;
  product_name: string;
  coin_cost: number;
  status: 'pending' | 'fulfilled' | 'rejected';
  created_at: string;
  updated_at: string;
}
