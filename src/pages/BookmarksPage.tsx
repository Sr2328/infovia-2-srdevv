import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2, ExternalLink, Lock, Unlock, Eye, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useBookmarks, useContentAccess } from '../hooks/useSupabaseData';

const BookmarksPage: React.FC = () => {
  const { user } = useAuth();
  const { bookmarks, loading, removeBookmark } = useBookmarks(user?.id);
  const { hasAccess } = useContentAccess(user?.id);
  const [selectedType, setSelectedType] = useState<string>('all');

  const filteredBookmarks = selectedType === 'all' 
    ? bookmarks 
    : bookmarks.filter(bookmark => bookmark.item_type === selectedType);

  const handleRemoveBookmark = async (itemId: string, itemType: string) => {
    const { error } = await removeBookmark(itemId, itemType);
    if (error) {
      alert('Failed to remove bookmark');
    }
  };

  const getItemUrl = (bookmark: any) => {
    switch (bookmark.item_type) {
      case 'blog': return `/blogs/${bookmark.item_id}`;
      case 'video': return `/videos/${bookmark.item_id}`;
      case 'tool': return `/tools/${bookmark.item_id}`;
      case 'product':
      case 'course': return `/products/${bookmark.item_id}`;
      default: return `/content-hub`;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'blog': return '📝';
      case 'video': return '🎬';
      case 'tool': return '🛠️';
      case 'product': return '📦';
      case 'course': return '🎓';
      default: return '📄';
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">
          Please Sign In
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          You need to be signed in to view your bookmarks.
        </p>
        <Link to="/login" className="btn btn-primary">
          Sign In
        </Link>
      </div>
    );
  }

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
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          My Bookmarks
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Your saved items for quick access and future reference.
        </p>
      </div>

      {/* Filter tabs */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {['all', 'product', 'course', 'blog', 'video', 'tool'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                selectedType === type
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <span className="mr-1">{getTypeIcon(type)}</span>
              {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
              {type !== 'all' && (
                <span className="ml-2 px-2 py-0.5 bg-white/20 rounded-full text-xs">
                  {bookmarks.filter(b => b.item_type === type).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        {filteredBookmarks.length} {filteredBookmarks.length === 1 ? 'bookmark' : 'bookmarks'}
      </div>

      {/* Bookmarks grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBookmarks.map(bookmark => {
          const isLocked = !hasAccess(bookmark.item_id, bookmark.item_type);
          
          return (
            <div key={bookmark.id} className="card overflow-hidden hover:shadow-lg transition-all duration-300 group">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-xl flex items-center justify-center">
                      <span className="text-white text-lg">
                        {getTypeIcon(bookmark.item_type)}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full">
                          {bookmark.item_type}
                        </span>
                        {isLocked ? (
                          <Lock className="text-red-500" size={14} />
                        ) : (
                          <Unlock className="text-green-500" size={14} />
                        )}
                      </div>
                      <h3 className="font-medium text-gray-800 dark:text-gray-200">
                        Bookmarked {bookmark.item_type}
                      </h3>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleRemoveBookmark(bookmark.item_id, bookmark.item_type)}
                    className="btn bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Saved on {new Date(bookmark.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                
                <div className="flex gap-2">
                  <Link
                    to={getItemUrl(bookmark)}
                    className={`btn flex-1 text-center flex items-center justify-center gap-2 ${
                      isLocked 
                        ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800'
                        : 'btn-primary'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock size={16} />
                        <span>Locked</span>
                      </>
                    ) : (
                      <>
                        <ExternalLink size={16} />
                        <span>View</span>
                      </>
                    )}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {filteredBookmarks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔖</div>
          <h3 className="text-xl font-medium text-gray-800 dark:text-gray-200 mb-2">
            No bookmarks found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {selectedType === 'all' 
              ? 'Start bookmarking items you want to save for later.'
              : `No ${selectedType} bookmarks found. Try a different filter.`
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              onClick={() => setSelectedType('all')}
              className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              Show All Bookmarks
            </button>
            <Link to="/content-hub" className="btn btn-primary">
              Browse Content
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookmarksPage;