import { useState, useEffect } from 'react';
import { supabase, subscribeToTable } from '../lib/supabase';
import type { Product, NewsArticle, Video, Tool, Category, Purchase, Bookmark, Blog, Notification, ContentAccess } from '../lib/supabase';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('name');

        if (error) throw error;
        setCategories(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading, error };
};

export const useProducts = (categoryId?: string, type?: 'product' | 'course') => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let query = supabase
          .from('products')
          .select(`
            *,
            category:categories(*)
          `)
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (categoryId) {
          query = query.eq('category_id', categoryId);
        }

        if (type) {
          query = query.eq('type', type);
        }

        const { data, error } = await query;

        if (error) throw error;
        setProducts(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categoryId, type]);

  return { products, loading, error };
};

export const useNewsArticles = (categoryId?: string) => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        let query = supabase
          .from('news_articles')
          .select(`
            *,
            category:categories(*)
          `)
          .order('published_at', { ascending: false });

        if (categoryId) {
          query = query.eq('category_id', categoryId);
        }

        const { data, error } = await query;

        if (error) throw error;
        setArticles(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [categoryId]);

  return { articles, loading, error };
};

export const useVideos = (categoryId?: string) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        let query = supabase
          .from('videos')
          .select(`
            *,
            category:categories(*)
          `)
          .order('created_at', { ascending: false });

        if (categoryId) {
          query = query.eq('category_id', categoryId);
        }

        const { data, error } = await query;

        if (error) throw error;
        setVideos(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [categoryId]);

  return { videos, loading, error };
};

export const useTools = (categoryId?: string) => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTools = async () => {
      try {
        let query = supabase
          .from('tools')
          .select(`
            *,
            category:categories(*)
          `)
          .order('rating', { ascending: false });

        if (categoryId) {
          query = query.eq('category_id', categoryId);
        }

        const { data, error } = await query;

        if (error) throw error;
        setTools(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchTools();
  }, [categoryId]);

  return { tools, loading, error };
};

export const usePurchases = (userId?: string) => {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchPurchases = async () => {
      try {
        const { data, error } = await supabase
          .from('purchases')
          .select(`
            *,
            product:products(*)
          `)
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setPurchases(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchPurchases();
  }, [userId]);

  return { purchases, loading, error };
};

export const useBookmarks = (userId?: string) => {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchBookmarks = async () => {
      try {
        const { data, error } = await supabase
          .from('bookmarks')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setBookmarks(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchBookmarks();
  }, [userId]);

  const addBookmark = async (itemId: string, itemType: string) => {
    if (!userId) return { error: 'User not authenticated' };

    try {
      // Check if bookmark already exists
      const { data: existing } = await supabase
        .from('bookmarks')
        .select('id')
        .eq('user_id', userId)
        .eq('item_id', itemId)
        .eq('item_type', itemType)
        .single();

      if (existing) {
        return { error: 'Item already bookmarked' };
      }

      const { error } = await supabase
        .from('bookmarks')
        .insert({
          user_id: userId,
          item_id: itemId,
          item_type: itemType,
        });

      if (error) throw error;

      // Refresh bookmarks
      const { data, error: fetchError } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setBookmarks(data || []);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const removeBookmark = async (itemId: string, itemType: string) => {
    if (!userId) return { error: 'User not authenticated' };

    try {
      const { error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('user_id', userId)
        .eq('item_id', itemId)
        .eq('item_type', itemType);

      if (error) throw error;

      // Refresh bookmarks
      const { data, error: fetchError } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setBookmarks(data || []);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  const isBookmarked = (itemId: string, itemType: string) => {
    return bookmarks.some(bookmark => 
      bookmark.item_id === itemId && bookmark.item_type === itemType
    );
  };

  return { bookmarks, loading, error, addBookmark, removeBookmark, isBookmarked };
};

export const useBlogs = (categoryId?: string, status?: string) => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        let query = supabase
          .from('blogs')
          .select(`
            *,
            category:categories(*)
          `)
          .order('created_at', { ascending: false });

        if (categoryId) {
          query = query.eq('category_id', categoryId);
        }

        if (status) {
          query = query.eq('status', status);
        } else {
          // Default to published blogs for public view
          query = query.eq('status', 'published');
        }

        const { data, error } = await query;

        if (error) throw error;
        setBlogs(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();

    // Set up real-time subscription
    const subscription = subscribeToTable('blogs', (payload) => {
      fetchBlogs(); // Refetch data when changes occur
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [categoryId, status]);

  // Auto-refresh blogs when data changes
  React.useEffect(() => {
    const interval = setInterval(() => {
      // Silently refetch data every 30 seconds for auto-updates
      fetchBlogs();
    }, 30000);

    return () => clearInterval(interval);
  }, []);
  return { blogs, loading, error };
};

export const useNotifications = (userId?: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchNotifications = async () => {
      try {
        const { data, error } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(10);

        if (error) throw error;
        setNotifications(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();

    // Set up real-time subscription
    const subscription = subscribeToTable('notifications', (payload) => {
      fetchNotifications();
    }, `user_id=eq.${userId}`);

    return () => {
      subscription.unsubscribe();
    };
  }, [userId]);

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  return { notifications, loading, error, markAsRead };
};

export const useUserProfile = (userId?: string) => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        setProfile(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  const updateProfile = async (updates: any) => {
    if (!userId) return { error: 'User not authenticated' };

    try {
      // Update user_settings table
      const { error } = await supabase
        .from('user_settings')
        .upsert({
          user_id: userId,
          ...updates,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      // Update auth metadata if avatar_url is being updated
      if (updates.avatar_url) {
        const { error: authError } = await supabase.auth.updateUser({
          data: { avatar_url: updates.avatar_url }
        });
        if (authError) console.warn('Auth metadata update failed:', authError);
      }
      setProfile(prev => ({ ...prev, ...updates }));
      
      // Force a re-fetch to ensure UI is in sync
      setTimeout(() => {
        fetchProfile();
      }, 100);
      
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'An error occurred' };
    }
  };

  return { profile, loading, error, updateProfile };
};

export const useContentAccess = (userId?: string) => {
  const [contentAccess, setContentAccess] = useState<ContentAccess[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchContentAccess = async () => {
      try {
        const { data, error } = await supabase
          .from('content_access')
          .select('*')
          .eq('user_id', userId);

        if (error) throw error;
        setContentAccess(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchContentAccess();

    // Set up real-time subscription
    const subscription = subscribeToTable('content_access', (payload) => {
      fetchContentAccess();
    }, `user_id=eq.${userId}`);

    return () => {
      subscription.unsubscribe();
    };
  }, [userId]);

  const hasAccess = (contentId: string, contentType: string) => {
    return contentAccess.some(access => 
      access.content_id === contentId && 
      access.content_type === contentType &&
      (!access.expires_at || new Date(access.expires_at) > new Date())
    );
  };

  return { contentAccess, hasAccess, loading, error };
};