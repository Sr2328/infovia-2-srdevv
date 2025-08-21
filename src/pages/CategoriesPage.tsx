import React, { useState } from 'react';
import { Search, Grid, List, Plus } from 'lucide-react';
import { useCategories, useTools } from '../hooks/useSupabaseData';

const CategoriesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { categories, loading: categoriesLoading } = useCategories();
  const { tools, loading: toolsLoading } = useTools(selectedCategory || undefined);

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (categoriesLoading) {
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
              Categories
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Explore content organized by categories and discover related tools.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <Grid size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <input
            type="search"
            placeholder="Search categories..."
            className="input pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        </div>
      </div>

      {/* Categories */}
      <div className="mb-8">
        <div className={`${
          viewMode === 'grid' 
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
            : 'space-y-4'
        }`}>
          {filteredCategories.map(category => (
            <div
              key={category.id}
              className={`card cursor-pointer transition-all duration-200 hover:shadow-lg ${
                selectedCategory === category.id 
                  ? 'ring-2 ring-primary-500 border-primary-300 dark:border-primary-700' 
                  : 'hover:border-primary-300 dark:hover:border-primary-700'
              } ${viewMode === 'list' ? 'flex items-center p-4' : 'p-6'}`}
              onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
            >
              {viewMode === 'grid' ? (
                <>
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-xl flex items-center justify-center mb-4">
                    <span className="text-2xl text-white">
                      {getCategoryIcon(category.name)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    {category.description}
                  </p>
                  <div className="text-xs text-primary-600 dark:text-primary-400 font-medium">
                    Click to explore tools →
                  </div>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-lg flex items-center justify-center mr-4">
                    <span className="text-lg text-white">
                      {getCategoryIcon(category.name)}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-1">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      {category.description}
                    </p>
                  </div>
                  <div className="text-xs text-primary-600 dark:text-primary-400 font-medium">
                    Explore →
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Related Tools */}
      {selectedCategory && (
        <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              Tools in {categories.find(c => c.id === selectedCategory)?.name}
            </h2>
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Clear selection
            </button>
          </div>

          {toolsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : tools.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🔧</div>
              <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">
                No tools found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                No tools are available in this category yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tools.map(tool => (
                <div key={tool.id} className="card p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <span className="text-xl">🛠️</span>
                    </div>
                    <div className="flex items-center text-yellow-500">
                      <span className="text-sm font-medium">{tool.rating}</span>
                      <span className="ml-1">⭐</span>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                    {tool.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {tool.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {tool.tags.slice(0, 3).map(tag => (
                      <span 
                        key={tag}
                        className="text-xs px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {tool.review_count} reviews
                    </span>
                    <a
                      href={`/tools/${tool.id}`}
                      className="text-primary-600 dark:text-primary-400 hover:underline text-sm font-medium"
                    >
                      View Details →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {filteredCategories.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📂</div>
          <h3 className="text-xl font-medium text-gray-800 dark:text-gray-200 mb-2">
            No categories found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Try adjusting your search query.
          </p>
          <button 
            onClick={() => setSearchQuery('')}
            className="btn btn-primary"
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
};

// Helper function to get category icons
const getCategoryIcon = (categoryName: string): string => {
  const icons: Record<string, string> = {
    'Web Development': '💻',
    'Mobile Development': '📱',
    'UI/UX Design': '🎨',
    'DevOps': '🚀',
    'Data Science': '📊',
    'Productivity': '⚡',
    'Development': '💻',
    'Design': '🎨',
    'Marketing': '📈',
    'Analytics': '📊',
    'Communication': '💬',
  };
  
  return icons[categoryName] || '📁';
};

export default CategoriesPage;