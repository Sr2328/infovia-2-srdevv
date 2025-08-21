import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import BlogsPage from './pages/BlogsPage';
import VideosPage from './pages/VideosPage';
import ToolsPage from './pages/ToolsPage';
import ProductsPage from './pages/ProductsPage';
import NewsPage from './pages/NewsPage';
import BookmarksPage from './pages/BookmarksPage';
import SettingsPage from './pages/SettingsPage';
import CategoriesPage from './pages/CategoriesPage';
import ContentHubPage from './pages/ContentHubPage';
import BlogCRMPage from './pages/BlogCRMPage';
import SingleBlogPage from './pages/SingleBlogPage';
import SingleVideoPage from './pages/SingleVideoPage';
import SingleToolPage from './pages/SingleToolPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="blogs" element={<BlogsPage />} />
              <Route path="blogs/:id" element={<SingleBlogPage />} />
              <Route path="videos" element={<VideosPage />} />
              <Route path="videos/:id" element={<SingleVideoPage />} />
              <Route path="tools" element={<ToolsPage />} />
              <Route path="tools/:id" element={<SingleToolPage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="news" element={<NewsPage />} />
              <Route path="bookmarks" element={<BookmarksPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="content-hub" element={<ContentHubPage />} />
              <Route path="blog-crm" element={<BlogCRMPage />} />
              <Route path="blog-crm/edit/:slug" element={<BlogCRMPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;