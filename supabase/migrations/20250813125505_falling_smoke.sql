/*
  # Insert Sample Data

  1. Categories
  2. Products and Courses
  3. News Articles
  4. Videos
  5. Tools
*/

-- Insert categories
INSERT INTO categories (name, slug, description) VALUES
  ('Web Development', 'web-development', 'Frontend and backend web development'),
  ('Mobile Apps', 'mobile-apps', 'iOS and Android app development'),
  ('Design', 'design', 'UI/UX design and graphics'),
  ('AI & ML', 'ai-ml', 'Artificial Intelligence and Machine Learning'),
  ('Productivity', 'productivity', 'Tools and techniques for productivity'),
  ('DevOps', 'devops', 'Development operations and deployment'),
  ('Business', 'business', 'Business and entrepreneurship'),
  ('Marketing', 'marketing', 'Digital marketing and growth');

-- Insert products and courses
INSERT INTO products (name, description, price, image_url, category_id, type) VALUES
  (
    'Complete React Mastery Course',
    'Master React from basics to advanced concepts including hooks, context, and performance optimization.',
    99.99,
    'https://images.pexels.com/photos/11035380/pexels-photo-11035380.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'web-development'),
    'course'
  ),
  (
    'UI/UX Design Fundamentals',
    'Learn the principles of user interface and user experience design with hands-on projects.',
    79.99,
    'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'design'),
    'course'
  ),
  (
    'Premium Code Editor Theme Pack',
    'Beautiful and carefully crafted themes for VS Code, Sublime Text, and other editors.',
    19.99,
    'https://images.pexels.com/photos/577585/pexels-photo-577585.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'productivity'),
    'product'
  ),
  (
    'Mobile App Development Bootcamp',
    'Build iOS and Android apps using React Native and Flutter frameworks.',
    149.99,
    'https://images.pexels.com/photos/47261/pexels-photo-47261.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'mobile-apps'),
    'course'
  ),
  (
    'AI Chatbot Starter Kit',
    'Ready-to-use chatbot templates and components for integrating AI into your applications.',
    59.99,
    'https://images.pexels.com/photos/2599244/pexels-photo-2599244.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'ai-ml'),
    'product'
  ),
  (
    'Digital Marketing Mastery',
    'Complete guide to digital marketing including SEO, social media, and paid advertising.',
    89.99,
    'https://images.pexels.com/photos/3182834/pexels-photo-3182834.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'marketing'),
    'course'
  );

-- Insert news articles
INSERT INTO news_articles (title, content, excerpt, image_url, category_id, author) VALUES
  (
    'The Future of Web Development in 2025',
    'Web development continues to evolve rapidly with new frameworks, tools, and methodologies emerging constantly. In this comprehensive guide, we explore the trends that will shape web development in 2025 and beyond.',
    'Exploring the upcoming trends and technologies that will shape web development.',
    'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'web-development'),
    'Alex Johnson'
  ),
  (
    'Building AI-Powered Applications',
    'Artificial Intelligence is transforming how we build applications. This article covers the essential concepts and practical approaches to integrating AI into your web and mobile applications.',
    'Learn how to integrate machine learning models into your web and mobile apps.',
    'https://images.pexels.com/photos/2599244/pexels-photo-2599244.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'ai-ml'),
    'Sarah Chen'
  ),
  (
    'Essential Tools for Remote Development Teams',
    'Remote work has become the norm for many development teams. This comprehensive guide covers the essential tools and practices for maintaining productivity and collaboration in distributed teams.',
    'A curated list of the best tools to improve productivity in distributed teams.',
    'https://images.pexels.com/photos/3182834/pexels-photo-3182834.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'productivity'),
    'Mike Rodriguez'
  ),
  (
    'Mobile-First Design Principles',
    'With mobile traffic accounting for over 50% of web usage, designing for mobile-first has become crucial. Learn the key principles and best practices for creating mobile-optimized experiences.',
    'Master the art of designing for mobile devices first.',
    'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    (SELECT id FROM categories WHERE slug = 'design'),
    'Emma Wilson'
  );

-- Insert videos
INSERT INTO videos (title, description, thumbnail_url, video_url, duration, category_id, views) VALUES
  (
    'React Hooks Deep Dive',
    'A comprehensive tutorial on React Hooks, covering useState, useEffect, useContext, and custom hooks.',
    'https://images.pexels.com/photos/11035380/pexels-photo-11035380.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'https://example.com/video1',
    '28:45',
    (SELECT id FROM categories WHERE slug = 'web-development'),
    15420
  ),
  (
    'Figma to Code Workflow',
    'Learn how to efficiently convert Figma designs into production-ready code.',
    'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'https://example.com/video2',
    '22:18',
    (SELECT id FROM categories WHERE slug = 'design'),
    8930
  ),
  (
    'Docker for Developers',
    'Master Docker containers and learn how to containerize your applications for consistent deployment.',
    'https://images.pexels.com/photos/4393683/pexels-photo-4393683.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'https://example.com/video3',
    '35:12',
    (SELECT id FROM categories WHERE slug = 'devops'),
    12750
  );

-- Insert tools
INSERT INTO tools (name, description, image_url, website_url, category_id, rating, review_count, tags) VALUES
  (
    'CodeSandbox',
    'Online code editor and prototyping tool that helps you create and share web apps faster.',
    'https://images.pexels.com/photos/577585/pexels-photo-577585.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'https://codesandbox.io',
    (SELECT id FROM categories WHERE slug = 'web-development'),
    4.8,
    1243,
    ARRAY['coding', 'web-development', 'collaboration']
  ),
  (
    'Figma',
    'Collaborative interface design tool that lets you create, test, and ship better designs from start to finish.',
    'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'https://figma.com',
    (SELECT id FROM categories WHERE slug = 'design'),
    4.9,
    2156,
    ARRAY['ui-ux', 'design', 'prototyping']
  ),
  (
    'Notion',
    'All-in-one workspace for notes, tasks, wikis, and databases to help you organize your work and life.',
    'https://images.pexels.com/photos/4974920/pexels-photo-4974920.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'https://notion.so',
    (SELECT id FROM categories WHERE slug = 'productivity'),
    4.7,
    1876,
    ARRAY['notes', 'tasks', 'wiki', 'database']
  );