import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Real-time subscription helper
export const subscribeToTable = (
  table: string,
  callback: (payload: any) => void,
  filter?: string
) => {
  let subscription = supabase
    .channel(`${table}_changes`)
    .on('postgres_changes', 
      { 
        event: '*', 
        schema: 'public', 
        table: table,
        filter: filter 
      }, 
      callback
    )
    .subscribe();

  return subscription;
};

// Types
export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category_id: string;
  category?: Category;
  type: 'product' | 'course';
  is_active: boolean;
  created_at: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  image_url: string;
  category_id: string;
  category?: Category;
  author: string;
  published_at: string;
  created_at: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  video_url: string;
  duration: string;
  category_id: string;
  category?: Category;
  views: number;
  created_at: string;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  image_url: string;
  website_url: string;
  category_id: string;
  category?: Category;
  rating: number;
  review_count: number;
  tags: string[];
  created_at: string;
}

export interface Purchase {
  id: string;
  user_id: string;
  product_id: string;
  product?: Product;
  amount: number;
  transaction_id: string;
  status: 'pending' | 'completed' | 'failed';
  payment_method: 'qr_code';
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  item_id: string;
  item_type: 'product' | 'course' | 'news' | 'video' | 'tool';
  created_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme: 'light' | 'dark' | 'system';
  email_notifications: boolean;
  marketing_emails: boolean;
  bio?: string;
  avatar_url?: string;
  role: 'user' | 'admin';
  updated_at: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  short_description?: string;
  content: string;
  featured_image_url?: string;
  category_id?: string;
  category?: Category;
  tags: string[];
  author_id?: string;
  author_name: string;
  status: 'draft' | 'published' | 'scheduled';
  publish_date: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string[];
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface ContentAccess {
  id: string;
  user_id: string;
  content_id: string;
  content_type: 'product' | 'course' | 'blog' | 'video' | 'tool';
  access_granted_at: string;
  expires_at?: string;
  created_at: string;
}

export interface BlogView {
  id: string;
  blog_id: string;
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  viewed_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  action_url?: string;
  created_at: string;
}