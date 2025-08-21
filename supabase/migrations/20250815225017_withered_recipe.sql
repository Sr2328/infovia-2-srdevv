/*
  # Insert Sample Data for Blog CRM

  1. Sample Categories
  2. Sample Blog Posts
  3. Sample Notifications
*/

-- Insert sample categories if they don't exist
INSERT INTO categories (name, slug, description) VALUES
  ('Web Development', 'web-development', 'Articles about web development, frameworks, and best practices'),
  ('Mobile Development', 'mobile-development', 'Mobile app development tutorials and guides'),
  ('UI/UX Design', 'ui-ux-design', 'User interface and user experience design articles'),
  ('DevOps', 'devops', 'DevOps practices, tools, and automation'),
  ('Data Science', 'data-science', 'Data science, machine learning, and analytics'),
  ('Productivity', 'productivity', 'Tools and tips for better productivity')
ON CONFLICT (slug) DO NOTHING;

-- Insert sample blog posts (these will need actual user IDs in production)
INSERT INTO blogs (
  title, 
  slug, 
  short_description, 
  content, 
  featured_image_url,
  category_id,
  tags,
  author_name,
  status,
  seo_title,
  seo_description,
  seo_keywords
) VALUES
(
  'Getting Started with React Hooks',
  'getting-started-react-hooks',
  'Learn the fundamentals of React Hooks and how they can simplify your component logic.',
  '<h2>Introduction to React Hooks</h2><p>React Hooks revolutionized how we write React components by allowing us to use state and other React features in functional components.</p><h3>useState Hook</h3><p>The useState hook is the most commonly used hook for managing component state...</p>',
  'https://images.pexels.com/photos/11035380/pexels-photo-11035380.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
  (SELECT id FROM categories WHERE slug = 'web-development' LIMIT 1),
  ARRAY['React', 'JavaScript', 'Hooks', 'Frontend'],
  'John Developer',
  'published',
  'React Hooks Tutorial - Complete Guide for Beginners',
  'Master React Hooks with this comprehensive tutorial. Learn useState, useEffect, and custom hooks.',
  ARRAY['react hooks', 'react tutorial', 'javascript', 'frontend development']
),
(
  'Building Responsive Mobile Apps with Flutter',
  'building-responsive-mobile-apps-flutter',
  'Discover how to create beautiful, responsive mobile applications using Flutter framework.',
  '<h2>Why Choose Flutter?</h2><p>Flutter offers a unique approach to mobile development with its widget-based architecture...</p><h3>Setting Up Your Environment</h3><p>Before we start building, lets set up the Flutter development environment...</p>',
  'https://images.pexels.com/photos/1092644/pexels-photo-1092644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
  (SELECT id FROM categories WHERE slug = 'mobile-development' LIMIT 1),
  ARRAY['Flutter', 'Mobile', 'Dart', 'Cross-platform'],
  'Sarah Mobile',
  'published',
  'Flutter Mobile App Development - Complete Guide',
  'Learn to build responsive mobile apps with Flutter. Step-by-step tutorial for beginners.',
  ARRAY['flutter', 'mobile development', 'dart', 'cross-platform']
),
(
  'Modern UI Design Principles for 2025',
  'modern-ui-design-principles-2025',
  'Explore the latest UI design trends and principles that will dominate in 2025.',
  '<h2>The Evolution of UI Design</h2><p>User interface design continues to evolve with new technologies and user expectations...</p><h3>Minimalism and Clarity</h3><p>Clean, minimal designs with clear hierarchy remain essential...</p>',
  'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
  (SELECT id FROM categories WHERE slug = 'ui-ux-design' LIMIT 1),
  ARRAY['UI Design', 'UX', 'Design Trends', 'User Interface'],
  'Alex Designer',
  'published',
  'UI Design Trends 2025 - Modern Design Principles',
  'Discover the latest UI design trends and principles for 2025. Create stunning user interfaces.',
  ARRAY['ui design', 'design trends', 'user interface', 'ux design']
),
(
  'Docker and Kubernetes: A Complete DevOps Guide',
  'docker-kubernetes-complete-devops-guide',
  'Master containerization and orchestration with Docker and Kubernetes.',
  '<h2>Introduction to Containerization</h2><p>Containers have revolutionized how we deploy and manage applications...</p><h3>Getting Started with Docker</h3><p>Docker provides a platform for developing, shipping, and running applications...</p>',
  'https://images.pexels.com/photos/4393683/pexels-photo-4393683.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
  (SELECT id FROM categories WHERE slug = 'devops' LIMIT 1),
  ARRAY['Docker', 'Kubernetes', 'DevOps', 'Containers'],
  'Mike DevOps',
  'draft',
  'Docker and Kubernetes Tutorial - Complete DevOps Guide',
  'Learn Docker and Kubernetes for modern DevOps practices. Complete tutorial with examples.',
  ARRAY['docker', 'kubernetes', 'devops', 'containers', 'orchestration']
);