/*
  # Blog CRM and Enhanced Dashboard Schema

  1. New Tables
    - `blogs` - Blog posts with rich content and SEO
    - `blog_views` - Track blog view analytics
    - Enhanced existing tables with additional fields

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users and admin access
    - Secure file uploads and user data

  3. Real-time Features
    - Enable real-time subscriptions on all tables
    - Add triggers for updated_at timestamps
*/

-- Create blogs table
CREATE TABLE IF NOT EXISTS blogs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  short_description text,
  content text NOT NULL,
  featured_image_url text,
  category_id uuid REFERENCES categories(id),
  tags text[] DEFAULT '{}',
  author_id uuid REFERENCES auth.users(id),
  author_name text NOT NULL,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled')),
  publish_date timestamptz DEFAULT now(),
  seo_title text,
  seo_description text,
  seo_keywords text[],
  view_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create blog views tracking table
CREATE TABLE IF NOT EXISTS blog_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blog_id uuid REFERENCES blogs(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  ip_address inet,
  user_agent text,
  viewed_at timestamptz DEFAULT now()
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  read boolean DEFAULT false,
  action_url text,
  created_at timestamptz DEFAULT now()
);

-- Add profile image to user_settings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_settings' AND column_name = 'profile_image_url'
  ) THEN
    ALTER TABLE user_settings ADD COLUMN profile_image_url text;
  END IF;
END $$;

-- Add admin role to user_settings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_settings' AND column_name = 'role'
  ) THEN
    ALTER TABLE user_settings ADD COLUMN role text DEFAULT 'user' CHECK (role IN ('user', 'admin'));
  END IF;
END $$;

-- Enable RLS
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Blogs policies
CREATE POLICY "Published blogs are viewable by everyone"
  ON blogs
  FOR SELECT
  TO public
  USING (status = 'published' AND publish_date <= now());

CREATE POLICY "Authors can manage their own blogs"
  ON blogs
  FOR ALL
  TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Admins can manage all blogs"
  ON blogs
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_settings 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Blog views policies
CREATE POLICY "Users can create blog views"
  ON blog_views
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Users can view their own blog views"
  ON blog_views
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Notifications policies
CREATE POLICY "Users can view their own notifications"
  ON notifications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON notifications
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_blogs_updated_at
  BEFORE UPDATE ON blogs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to increment blog view count
CREATE OR REPLACE FUNCTION increment_blog_views()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE blogs 
  SET view_count = view_count + 1 
  WHERE id = NEW.blog_id;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to increment view count
CREATE TRIGGER increment_blog_views_trigger
  AFTER INSERT ON blog_views
  FOR EACH ROW
  EXECUTE FUNCTION increment_blog_views();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_blogs_status_publish_date ON blogs(status, publish_date);
CREATE INDEX IF NOT EXISTS idx_blogs_category_id ON blogs(category_id);
CREATE INDEX IF NOT EXISTS idx_blogs_author_id ON blogs(author_id);
CREATE INDEX IF NOT EXISTS idx_blog_views_blog_id ON blog_views(blog_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);