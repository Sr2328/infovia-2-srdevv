import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ChevronDown, Lock, Unlock, Eye, Clock, User, Star, Play, ExternalLink, Bookmark, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProducts, useBlogs, useVideos, useTools, useCategories, useContentAccess, useBookmarks } from '../hooks/useSupabaseData';
import { formatDistance } from 'date-fns';

const ContentHubPage: React.FC = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedAccess, setSelectedAccess] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const { categories } = useCategories();
  const { products } = useProducts();
  const { blogs } = useBlogs();
  const { videos } = useVideos();
  const { tools } = useTools();
  const { hasAccess } = useContentAccess(user?.id);
  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks(user?.id);

  // Combine all content types
  const allContent = [
    ...products.map(item => ({ ...item, type: 'product', url: `/products/${item.id}` })),
    ...blogs.map(item => ({ ...item, type: 'blog', url: `/blogs/${item.slug}`, price: 0, is_premium: item.is_premium || false })),
    ...videos.map(item => ({ ...item, type: 'video', url: `/videos/${item.id}`, price: 0, is_premium: item.is_premium || false })),
    ...tools.map(item => ({ ...item, type: 'tool', url: `/tools/${item.id}`, price: 0, is_premium: item.is_premium || false })),
  ];

  // Filter content
  const filteredContent = allContent.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = !selectedCategory || item.category_id === selectedCategory;
    
    const matchesType = selectedType === 'all' || item.type === selectedType;
    
    const matchesAccess = selectedAccess === 'all' || 
                         (selectedAccess === 'free' && !item.is_premium) ||
                         (selectedAccess === 'premium' && item.is_premium) ||
                         (selectedAccess === 'unlocked' && user && hasAccess(item.id, item.type)) ||
                         (selectedAccess === 'locked' && (!user || !hasAccess(item.id, item.type)));

    return matchesSearch && matchesCategory && matchesType && matchesAccess;
  });

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'product': return '📦';
      case 'blog': return '📝';
      case 'video': return '🎬';
      case 'tool': return '🛠️';
      default: return '📄';
    }
  };

  const isContentLocked = (item: any) => {
    if (!item.is_premium) return false;
    if (!user) return true;
    return !hasAccess(item.id, item.type);
  };

  const handleBookmarkToggle = async (item: any) => {
    if (!user) {
      alert('Please sign in to bookmark content');
      return;
    }

    const bookmarked = isBookmarked(item.id, item.type);
    
    if (bookmarked) {
      const { error } = await removeBookmark(item.id, item.type);
      if (error) {
        alert('Failed to remove bookmark');
      }
    } else {
      const { error } = await addBookmark(item.id, item.type);
      if (error && !error.includes('already bookmarked')) {
        alert('Failed to add bookmark');
      }
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          Content Hub
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Discover all our content in one place - blogs, videos, tools, and premium courses.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="search"
              placeholder="Search all content..."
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

        <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${showFilters ? 'block' : 'hidden md:grid'}`}>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Content Type
            </label>
            <select
              className="input"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="blog">Blogs</option>
              <option value="video">Videos</option>
              <option value="product">Products</option>
              <option value="tool">Tools</option>
            </select>
          </div>
          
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
              Access Level
            </label>
            <select
              className="input"
              value={selectedAccess}
              onChange={(e) => setSelectedAccess(e.target.value)}
            >
              <option value="all">All Content</option>
              <option value="free">Free Content</option>
              <option value="premium">Premium Content</option>
              {user && (
                <>
                  <option value="unlocked">My Unlocked</option>
                  <option value="locked">Locked Content</option>
                </>
              )}
            </select>
          </div>
          
          <div className="flex items-end">
            <button 
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('');
                setSelectedType('all');
                setSelectedAccess('all');
              }}
              className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 w-full"
            >
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        Showing {filteredContent.length} {filteredContent.length === 1 ? 'item' : 'items'}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredContent.map(item => {
          const locked = isContentLocked(item);
          const displayName = item.name || item.title;
          
          return (
            <div key={`${item.type}-${item.id}`} className="card overflow-hidden hover:shadow-lg transition-all duration-300 group relative">
              {/* Lock overlay */}
              {locked && (
                <div className="absolute inset-0 bg-black/60 z-10 flex items-center justify-center rounded-xl">
                  <div className="text-center text-white">
                    <Lock size={32} className="mx-auto mb-2" />
                    <p className="text-sm font-medium">Premium Content</p>
                    <p className="text-xs opacity-80">Purchase to unlock</p>
                  </div>
                </div>
              )}
              
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={item.image_url || item.featured_image_url || item.thumbnail_url || 'https://images.pexels.com/photos/577585/pexels-photo-577585.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'} 
                  alt={displayName}
                  className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${locked ? 'blur-sm' : ''}`}
                />
                
                {/* Content type badge */}
                <div className="absolute top-4 left-4">
                  <span className="text-xs font-medium px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full flex items-center gap-1">
                    <span>{getContentIcon(item.type)}</span>
                    {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                  </span>
                </div>
                
                {/* Premium badge */}
                {item.is_premium && (
                  <div className="absolute top-4 right-4">
                    <span className="text-xs font-medium px-2 py-1 bg-accent-500 text-white rounded-full flex items-center gap-1">
                      {locked ? <Lock size={12} /> : <Unlock size={12} />}
                      {locked ? 'Locked' : 'Unlocked'}
                    </span>
                  </div>
                )}
                
                {/* Price for products */}
                {item.price > 0 && (
                  <div className="absolute bottom-4 right-4">
                    <span className="text-sm font-bold text-white bg-black bg-opacity-70 px-2 py-1 rounded">
                      ${item.price}
                    </span>
                  </div>
                )}
                
                {/* Video duration */}
                {item.type === 'video' && item.duration && (
                  <div className="absolute bottom-4 left-4">
                    <span className="text-xs text-white bg-black bg-opacity-70 px-2 py-1 rounded flex items-center gap-1">
                      <Play size={12} />
                      {item.duration}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="p-6">
                <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2 line-clamp-2">
                  {displayName}
                </h2>
                
                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3 text-sm">
                  {item.description || item.short_description || item.content?.replace(/<[^>]*>/g, '').substring(0, 150) + '...'}
                </p>
                
                {/* Category */}
                {item.category && (
                  <div className="mb-3">
                    <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
                      {item.category.name}
                    </span>
                  </div>
                )}
                
                {/* Tags */}
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {item.tags.slice(0, 3).map((tag: string) => (
                      <span 
                        key={tag}
                        className="text-xs px-2 py-1 bg-secondary-100 dark:bg-secondary-900 text-secondary-700 dark:text-secondary-300 rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                    {item.tags.length > 3 && (
                      <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
                        +{item.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
                
                {/* Meta info */}
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                  <div className="flex items-center gap-2">
                    <User size={12} />
                    <span>{item.author_name || item.author || 'ContentHub'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={12} />
                    <span>
                      {formatDistance(
                        new Date(item.created_at || item.publish_date || item.published_at), 
                        new Date(), 
                        { addSuffix: true }
                      )}
                    </span>
                  </div>
                </div>
                
                {/* Stats */}
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                  {item.view_count !== undefined && (
                    <div className="flex items-center gap-1">
                      <Eye size={12} />
                      <span>{item.view_count} views</span>
                    </div>
                  )}
                  {item.views !== undefined && (
                    <div className="flex items-center gap-1">
                      <Eye size={12} />
                      <span>{item.views} views</span>
                    </div>
                  )}
                  {item.rating && (
                    <div className="flex items-center gap-1">
                      <Star size={12} className="text-yellow-500" />
                      <span>{item.rating} ({item.review_count || 0})</span>
                    </div>
                  )}
                </div>
                
                {/* Action button */}
                <div className="flex gap-2">
                  {locked ? (
                    <Link 
                      to={item.type === 'product' ? `/products` : `/products`}
                      className="btn bg-accent-500 text-white hover:bg-accent-600 flex-1 text-center flex items-center justify-center gap-2"
                    >
                      <Lock size={16} />
                      <span>Unlock ${item.price || 'Premium'}</span>
                    </Link>
                  ) : (
                    <Link 
                      to={item.url} 
                      className="btn btn-primary flex-1 text-center flex items-center justify-center gap-2"
                    >
                      {item.type === 'video' && <Play size={16} />}
                      {item.type === 'tool' && <ExternalLink size={16} />}
                      <span>
                        {item.type === 'video' ? 'Watch' : 
                         item.type === 'tool' ? 'Explore' : 
                         item.type === 'blog' ? 'Read' : 'View'}
                      </span>
                    </Link>
                  )}
                  
                  {/* Bookmark button */}
                  <button 
                    onClick={() => handleBookmarkToggle(item)}
                    className={`btn p-2 ${
                      isBookmarked(item.id, item.type)
                        ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-200 dark:hover:bg-yellow-800'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                    title={isBookmarked(item.id, item.type) ? 'Remove bookmark' : 'Add bookmark'}
                  >
                    {isBookmarked(item.id, item.type) ? (
                      <BookmarkCheck size={16} />
                    ) : (
                      <Bookmark size={16} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {filteredContent.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-medium text-gray-800 dark:text-gray-200 mb-2">
            No content found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Try adjusting your filters or search query to find what you're looking for.
          </p>
          <button 
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('');
              setSelectedType('all');
              setSelectedAccess('all');
            }}
            className="btn btn-primary"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default ContentHubPage;