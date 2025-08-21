import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useBlogs, useCategories, useUserProfile } from '../hooks/useSupabaseData';
import { supabase } from '../lib/supabase';
import { Save, Eye, Trash2, Plus, Edit, Calendar, Tag, Image, FileText, Search, Filter } from 'lucide-react';

const BlogCRMPage: React.FC = () => {
  const { user } = useAuth();
  const { slug } = useParams();
  const navigate = useNavigate();
  const { profile } = useUserProfile(user?.id);
  const { categories } = useCategories();
  const { blogs, loading: blogsLoading } = useBlogs(undefined, undefined); // Get all blogs for admin
  
  const [activeTab, setActiveTab] = useState<'list' | 'create' | 'edit'>('list');
  const [editingBlog, setEditingBlog] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    short_description: '',
    content: '',
    featured_image_url: '',
    category_id: '',
    tags: [] as string[],
    status: 'draft' as 'draft' | 'published' | 'scheduled',
    publish_date: new Date().toISOString().slice(0, 16),
    seo_title: '',
    seo_description: '',
    seo_keywords: [] as string[],
  });

  // Check if user has admin access
  const isAdmin = profile?.role === 'admin';

  useEffect(() => {
    if (slug && activeTab === 'edit') {
      fetchBlogForEdit(slug);
    }
  }, [slug, activeTab]);

  const fetchBlogForEdit = async (blogSlug: string) => {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('slug', blogSlug)
        .single();

      if (error) throw error;

      if (data) {
        setEditingBlog(data);
        setFormData({
          title: data.title,
          slug: data.slug,
          short_description: data.short_description || '',
          content: data.content,
          featured_image_url: data.featured_image_url || '',
          category_id: data.category_id || '',
          tags: data.tags || [],
          status: data.status,
          publish_date: new Date(data.publish_date).toISOString().slice(0, 16),
          seo_title: data.seo_title || '',
          seo_description: data.seo_description || '',
          seo_keywords: data.seo_keywords || [],
        });
      }
    } catch (err) {
      console.error('Error fetching blog:', err);
      alert('Failed to fetch blog for editing');
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-generate slug from title
    if (field === 'title' && !editingBlog) {
      setFormData(prev => ({
        ...prev,
        slug: generateSlug(value)
      }));
    }
  };

  const handleTagsChange = (tagsString: string) => {
    const tags = tagsString.split(',').map(tag => tag.trim()).filter(tag => tag);
    setFormData(prev => ({ ...prev, tags }));
  };

  const handleKeywordsChange = (keywordsString: string) => {
    const keywords = keywordsString.split(',').map(keyword => keyword.trim()).filter(keyword => keyword);
    setFormData(prev => ({ ...prev, seo_keywords: keywords }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const blogData = {
        ...formData,
        author_id: user.id,
        author_name: user.user_metadata?.full_name || user.email || 'Anonymous',
        publish_date: new Date(formData.publish_date).toISOString(),
      };

      if (editingBlog) {
        // Update existing blog
        const { error } = await supabase
          .from('blogs')
          .update(blogData)
          .eq('id', editingBlog.id);

        if (error) throw error;
        alert('Blog updated successfully!');
      } else {
        // Create new blog
        const { error } = await supabase
          .from('blogs')
          .insert([blogData]);

        if (error) throw error;
        alert('Blog created successfully!');
      }

      // Reset form and go back to list
      setFormData({
        title: '',
        slug: '',
        short_description: '',
        content: '',
        featured_image_url: '',
        category_id: '',
        tags: [],
        status: 'draft',
        publish_date: new Date().toISOString().slice(0, 16),
        seo_title: '',
        seo_description: '',
        seo_keywords: [],
      });
      setEditingBlog(null);
      setActiveTab('list');
      navigate('/blog-crm');
    } catch (err) {
      console.error('Error saving blog:', err);
      alert('Failed to save blog');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (blogId: string) => {
    if (!confirm('Are you sure you want to delete this blog?')) return;

    try {
      const { error } = await supabase
        .from('blogs')
        .delete()
        .eq('id', blogId);

      if (error) throw error;
      alert('Blog deleted successfully!');
    } catch (err) {
      console.error('Error deleting blog:', err);
      alert('Failed to delete blog');
    }
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Filter blogs for the list view
  const filteredBlogs = blogs.filter(blog => {
    const matchesSearch = blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         blog.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || blog.category_id === selectedCategory;
    const matchesStatus = !selectedStatus || blog.status === selectedStatus;
    
    // If not admin, only show user's own blogs
    if (!isAdmin) {
      return blog.author_id === user.id && matchesSearch && matchesCategory && matchesStatus;
    }
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          Blog CRM
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your blog articles and content.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
        <nav className="flex space-x-8">
          <button
            onClick={() => {
              setActiveTab('list');
              setEditingBlog(null);
              navigate('/blog-crm');
            }}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'list'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <FileText size={16} className="inline mr-2" />
            All Articles
          </button>
          <button
            onClick={() => {
              setActiveTab('create');
              setEditingBlog(null);
            }}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'create'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <Plus size={16} className="inline mr-2" />
            Create New
          </button>
        </nav>
      </div>

      {/* Blog List */}
      {activeTab === 'list' && (
        <div>
          {/* Filters */}
          <div className="mb-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <input
                  type="search"
                  placeholder="Search articles..."
                  className="input pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              </div>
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
              <select
                className="input"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
          </div>

          {/* Results count */}
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            Showing {filteredBlogs.length} {filteredBlogs.length === 1 ? 'article' : 'articles'}
          </div>

          {/* Blog List */}
          <div className="space-y-4">
            {filteredBlogs.map(blog => (
              <div key={blog.id} className="card p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">
                        {blog.title}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        blog.status === 'published' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : blog.status === 'scheduled'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                      }`}>
                        {blog.status}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {blog.short_description || blog.content.replace(/<[^>]*>/g, '').substring(0, 150) + '...'}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span>By {blog.author_name}</span>
                      <span>•</span>
                      <span>{new Date(blog.publish_date).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Eye size={14} />
                        {blog.view_count} views
                      </span>
                      {blog.category && (
                        <>
                          <span>•</span>
                          <span>{blog.category.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    {blog.status === 'published' && (
                      <a
                        href={`/blogs/${blog.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 p-2"
                        title="View"
                      >
                        <Eye size={16} />
                      </a>
                    )}
                    <button
                      onClick={() => {
                        setActiveTab('edit');
                        setEditingBlog(blog);
                        navigate(`/blog-crm/edit/${blog.slug}`);
                      }}
                      className="btn bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 hover:bg-primary-200 dark:hover:bg-primary-800 p-2"
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    {(isAdmin || blog.author_id === user.id) && (
                      <button
                        onClick={() => handleDelete(blog.id)}
                        className="btn bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 p-2"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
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
                {searchQuery || selectedCategory || selectedStatus 
                  ? 'Try adjusting your filters or search query.'
                  : 'Start by creating your first blog article.'
                }
              </p>
              <button 
                onClick={() => setActiveTab('create')}
                className="btn btn-primary"
              >
                Create New Article
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Form */}
      {(activeTab === 'create' || activeTab === 'edit') && (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter blog title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Slug *
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  value={formData.slug}
                  onChange={(e) => handleInputChange('slug', e.target.value)}
                  placeholder="url-friendly-slug"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Short Description
                </label>
                <textarea
                  className="input"
                  rows={3}
                  value={formData.short_description}
                  onChange={(e) => handleInputChange('short_description', e.target.value)}
                  placeholder="Brief description for previews and SEO"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Content *
                </label>
                <textarea
                  required
                  className="input"
                  rows={20}
                  value={formData.content}
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  placeholder="Write your blog content here. You can use HTML tags for formatting."
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  You can use HTML tags for formatting (h2, h3, p, strong, em, ul, ol, li, a, etc.)
                </p>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Publish Settings */}
              <div className="card p-4">
                <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                  <Calendar size={16} />
                  Publish Settings
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Status
                    </label>
                    <select
                      className="input"
                      value={formData.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="scheduled">Scheduled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Publish Date
                    </label>
                    <input
                      type="datetime-local"
                      className="input"
                      value={formData.publish_date}
                      onChange={(e) => handleInputChange('publish_date', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Category & Tags */}
              <div className="card p-4">
                <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                  <Tag size={16} />
                  Category & Tags
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Category
                    </label>
                    <select
                      className="input"
                      value={formData.category_id}
                      onChange={(e) => handleInputChange('category_id', e.target.value)}
                    >
                      <option value="">Select Category</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>{category.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Tags
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={formData.tags.join(', ')}
                      onChange={(e) => handleTagsChange(e.target.value)}
                      placeholder="React, JavaScript, Tutorial"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Separate tags with commas
                    </p>
                  </div>
                </div>
              </div>

              {/* Featured Image */}
              <div className="card p-4">
                <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                  <Image size={16} />
                  Featured Image
                </h3>
                
                <div>
                  <input
                    type="url"
                    className="input"
                    value={formData.featured_image_url}
                    onChange={(e) => handleInputChange('featured_image_url', e.target.value)}
                    placeholder="https://example.com/image.jpg"
                  />
                  {formData.featured_image_url && (
                    <div className="mt-2">
                      <img
                        src={formData.featured_image_url}
                        alt="Featured"
                        className="w-full h-32 object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* SEO Settings */}
              <div className="card p-4">
                <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-4">
                  SEO Settings
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      SEO Title
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={formData.seo_title}
                      onChange={(e) => handleInputChange('seo_title', e.target.value)}
                      placeholder="SEO optimized title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      SEO Description
                    </label>
                    <textarea
                      className="input"
                      rows={3}
                      value={formData.seo_description}
                      onChange={(e) => handleInputChange('seo_description', e.target.value)}
                      placeholder="Meta description for search engines"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      SEO Keywords
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={formData.seo_keywords.join(', ')}
                      onChange={(e) => handleKeywordsChange(e.target.value)}
                      placeholder="keyword1, keyword2, keyword3"
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="card p-4">
                <div className="flex flex-col gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary flex items-center justify-center gap-2"
                  >
                    <Save size={16} />
                    {loading ? 'Saving...' : editingBlog ? 'Update Article' : 'Create Article'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('list');
                      setEditingBlog(null);
                      navigate('/blog-crm');
                    }}
                    className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default BlogCRMPage;