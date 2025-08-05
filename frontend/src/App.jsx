import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import NewsPage from './pages/NewsPage';
import EdukasiPage from './pages/EdukasiPage';
import TentangPage from './pages/TentangPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import RegisterPage from './pages/RegisterPage'; // <-- Impor ini
import LoginPage from './pages/LoginPage';       // <-- Impor ini
import DashboardPage from './pages/DashboardPage';       // <-- Impor ini
import ProtectedRoute from './components/ProtectedRoute'; // <-- Impor ini
import CreateArticlePage from './pages/CreateArticlePage';
import EditArticlePage from './pages/EditArticlePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminRoute from './components/AdminRoute';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="berita" element={<NewsPage />} />
        <Route path="edukasi" element={<EdukasiPage />} />
        <Route path="tentang-kami" element={<TentangPage />} />
        <Route path="artikel/:slug" element={<ArticleDetailPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
         <Route
          path="tulis-artikel"  // <-- Rute baru
          element={<ProtectedRoute><CreateArticlePage /></ProtectedRoute>}
        />
         <Route path="edit-artikel/:slug" element={<ProtectedRoute><EditArticlePage /></ProtectedRoute>} />
         <Route path="admin/dashboard" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
      </Route>
    </Routes>
  );
}

export default App;