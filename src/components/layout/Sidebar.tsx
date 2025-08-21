import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, FileText, Video, PenTool as Tool, ShoppingBag, Newspaper, Tag, Bookmark, Settings, X, Edit, Grid3X3, User, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { user, signOut } = useAuth();
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  
  const navItems = [
    { name: 'Home', path: '/', icon: <Home size={20} /> },
    { name: 'Content Hub', path: '/content-hub', icon: <Grid3X3 size={20} /> },
    { name: 'Blogs', path: '/blogs', icon: <FileText size={20} /> },
    { name: 'Videos', path: '/videos', icon: <Video size={20} /> },
    { name: 'Tools', path: '/tools', icon: <Tool size={20} /> },
    { name: 'Products', path: '/products', icon: <ShoppingBag size={20} /> },
    { name: 'News', path: '/news', icon: <Newspaper size={20} /> },
    { name: 'Categories', path: '/categories', icon: <Tag size={20} /> },
  ];
  
  // Add Blog CRM for authenticated users
  if (user) {
    navItems.push({ name: 'Blog CRM', path: '/blog-crm', icon: <Edit size={20} /> });
    navItems.push({ name: 'Bookmarks', path: '/bookmarks', icon: <Bookmark size={20} /> });
  }

  return (
    <aside className="w-64 h-full bg-white dark:bg-gray-800 shadow-lg">
      <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 md:hidden">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Menu</h2>
        <button 
          onClick={onClose} 
          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          aria-label="Close sidebar"
        >
          <X size={24} />
        </button>
      </div>
      
      <nav className="p-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm
                  ${isActive ? 
                    'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300' : 
                    'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}
                `}
                onClick={onClose}
              >
                {item.icon}
                <span>{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* User Profile Section */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        {user ? (
          <div>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center overflow-hidden">
                {user.user_metadata?.avatar_url ? (
                  <img 
                    src={user.user_metadata.avatar_url} 
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white text-sm">
                    {user.user_metadata?.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </span>
                )}
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-gray-800 dark:text-gray-200 text-sm">
                  {user.user_metadata?.full_name || 'User'}
                </p>
                <p className="text-gray-600 dark:text-gray-400 text-xs">
                  {user.email}
                </p>
              </div>
              <ChevronDown size={16} className={`text-gray-500 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>
            
            {showUserMenu && (
              <div className="mt-2 space-y-1">
                <NavLink
                  to="/profile"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={onClose}
                >
                  <User size={16} />
                  <span>Profile</span>
                </NavLink>
                <NavLink
                  to="/settings"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={onClose}
                >
                  <Settings size={16} />
                  <span>Settings</span>
                </NavLink>
                <button
                  onClick={() => {
                    signOut();
                    onClose();
                  }}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-full text-left"
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <NavLink
              to="/login"
              className="btn btn-primary w-full text-center"
              onClick={onClose}
            >
              Sign In
            </NavLink>
            <NavLink
              to="/register"
              className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 w-full text-center"
              onClick={onClose}
            >
              Sign Up
            </NavLink>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;