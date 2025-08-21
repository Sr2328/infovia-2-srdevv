import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ChevronDown, Clock, User, Eye, Plus } from 'lucide-react';
import { useBlogs, useCategories } from '../hooks/useSupabaseData';
import { useAuth } from '../contexts/AuthContext';
import { formatDistance } from 'date-fns';

const BlogsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const { user } = useAuth();
  const { categories } = useCategories();
  const { blogs, loading } = useBlogs(selectedCategory || undefined);

  const filteredBlogs = blogs.filter(blog =>
    blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    blog.short_description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    blog.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    blog.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
              Blog Articles
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Discover insightful articles, tutorials, and guides on various topics.
            </p>
          </div>
          
          {user && (
            <Link
              to="/blog-crm"
              className="btn btn-primary flex items-center gap-2"
            >
              <Plus size={18} />
              <span>Write Article</span>
            </Link>
          )}
        </div>
        
        <div className="space-y-4">
          {/* Search and filter controls */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <input
                type="search"
                placeholder="Search articles, tags, or content..."
                className="input pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center gap-2"
            >
              <Filter size={18} />
              <span>Filters</span>
              <ChevronDown size={16} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>
          
          {/* Filter options */}
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${showFilters ? 'block' : 'hidden md:grid'}`}>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                className="input"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sort by
              </label>
              <select className="input">
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="most-viewed">Most Viewed</option>
                <option value="alphabetical">Alphabetical</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      
      {/* Results count */}
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        Showing {filteredBlogs.length} {filteredBlogs.length === 1 ? 'article' : 'articles'}
      </div>
      
      {/* Blog posts grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBlogs.map(blog => (
          <article key={blog.id} className="card overflow-hidden hover:shadow-lg transition-all duration-300 group">
            <div className="relative h-48 overflow-hidden">
              <img 
                src={blog.featured_image_url || 'https://images.pexels.com/photos/577585/pexels-photo-577585.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'} 
                alt={blog.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-4 left-4">
                {blog.category && (
                  <span className="text-xs font-medium px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full">
                    {blog.category.name}
                  </span>
                )}
              </div>
              <div className="absolute bottom-4 right-4 flex items-center gap-2 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Eye size={16} />
                <span className="text-sm">{blog.view_count}</span>
              </div>
            </div>
            
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {blog.title}
              </h2>
              
              <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3 text-sm">
                {blog.short_description || blog.content.replace(/<[^>]*>/g, '').substring(0, 150) + '...'}
              </p>
              
              {/* Tags */}
              {blog.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {blog.tags.slice(0, 3).map(tag => (
                    <span 
                      key={tag}
                      className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                  {blog.tags.length > 3 && (
                    <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
                      +{blog.tags.length - 3} more
                    </span>
                  )}
                </div>
              )}
              
              <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                <div className="flex items-center gap-2">
                  <User size={16} />
                  <span>{blog.author_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>{formatDistance(new Date(blog.publish_date), new Date(), { addSuffix: true })}</span>
                </div>
              </div>
              
              <Link 
                to={`/blogs/${blog.slug}`} 
                className="btn btn-primary w-full text-center group-hover:bg-primary-700 transition-colors"
              >
                Read Article
              </Link>
            </div>
          </article>
        ))}
      </div>
      
      {/* Empty state */}
      {filteredBlogs.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-medium text-gray-800 dark:text-gray-200 mb-2">
            No articles found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Try adjusting your filters or search query.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('');
              }}
              className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              Reset filters
            </button>
            {user && (
              <Link to="/blog-crm" className="btn btn-primary">
                Write your first article
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogsPage;