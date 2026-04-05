import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          location: string | null;
          role: 'admin' | 'client';
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          phone?: string | null;
          location?: string | null;
          role?: 'admin' | 'client';
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          phone?: string | null;
          location?: string | null;
          role?: 'admin' | 'client';
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          category: string;
          base_price: number;
          min_quantity: number;
          wholesale_min: number;
          wholesale_max: number;
          wholesale_price: number | null;
          biglots_min: number;
          biglots_price: number | null;
          stock_quantity: number;
          low_stock_threshold: number;
          is_active: boolean;
          discount_percentage: number;
          created_at: string;
          updated_at: string;
        };
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          image_url: string;
          display_order: number;
          created_at: string;
        };
      };
      cart: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          quantity: number;
          created_at: string;
          updated_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          order_number: string;
          customer_name: string;
          customer_phone: string;
          customer_email: string;
          customer_location: string;
          delivery_note: string | null;
          customize_instruction: string | null;
          short_note: string | null;
          subtotal: number;
          delivery_fee: number;
          vat: number;
          tax: number;
          discount: number;
          total_amount: number;
          payment_method: 'visa' | 'mtn_momo' | 'bank' | 'whatsapp';
          payment_status: 'pending' | 'completed' | 'failed';
          order_status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          created_at: string;
          updated_at: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
          total_price: number;
          created_at: string;
        };
      };
      site_settings: {
        Row: {
          id: string;
          key: string;
          value: string;
          updated_at: string;
        };
      };
    };
  };
};
