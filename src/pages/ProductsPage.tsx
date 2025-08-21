import React, { useState } from 'react';
import { Search, Filter, ChevronDown, ShoppingCart, Star } from 'lucide-react';
import { useProducts, useCategories } from '../hooks/useSupabaseData';
import { useAuth } from '../contexts/AuthContext';
import ProductPurchaseModal from '../components/products/ProductPurchaseModal';

const ProductsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'product' | 'course'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  const { user } = useAuth();
  const { categories } = useCategories();
  const { products, loading } = useProducts(
    selectedCategory || undefined,
    selectedType === 'all' ? undefined : selectedType
  );

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBuyNow = (product: any) => {
    if (!user) {
      // Redirect to login
      window.location.href = '/login';
      return;
    }
    setSelectedProduct(product);
    setShowPurchaseModal(true);
  };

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
          Products & Courses
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Discover premium products and comprehensive courses to enhance your skills.
        </p>
      </div>

      <div className="mb-8 space-y-4">
        {/* Search and filter controls */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="search"
              placeholder="Search products and courses..."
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
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${showFilters ? 'block' : 'hidden md:grid'}`}>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Type
            </label>
            <select
              className="input"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
            >
              <option value="all">All Types</option>
              <option value="product">Products</option>
              <option value="course">Courses</option>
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
              Sort by
            </label>
            <select className="input">
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-6">
        Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
      </div>

      {/* Products grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map(product => (
          <div key={product.id} className="card overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative h-48">
              <img 
                src={product.image_url} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <span className="text-xs font-medium px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full">
                  {product.type === 'course' ? 'Course' : 'Product'}
                </span>
              </div>
              <div className="absolute top-4 right-4">
                <span className="text-lg font-bold text-white bg-black bg-opacity-70 px-2 py-1 rounded">
                  ${product.price}
                </span>
              </div>
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">
                {product.name}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm line-clamp-3">
                {product.description}
              </p>
              
              {product.category && (
                <div className="mb-4">
                  <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
                    {product.category.name}
                  </span>
                </div>
              )}

              <button 
                onClick={() => handleBuyNow(product)}
                className="btn btn-primary w-full flex items-center justify-center gap-2"
              >
                <ShoppingCart size={18} />
                <span>Buy Now - ${product.price}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🛍️</div>
          <h3 className="text-xl font-medium text-gray-800 dark:text-gray-200 mb-2">
            No products found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Try adjusting your filters or search query.
          </p>
          <button 
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('');
              setSelectedType('all');
            }}
            className="btn btn-primary"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Purchase Modal */}
      {showPurchaseModal && selectedProduct && (
        <ProductPurchaseModal
          product={selectedProduct}
          onClose={() => {
            setShowPurchaseModal(false);
            setSelectedProduct(null);
          }}
        />
      )}
    </div>
  );
};

export default ProductsPage;