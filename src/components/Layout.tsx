import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Users, 
  BookOpen, 
  MapPin, 
  GraduationCap, 
  LogOut,
  Home,
  Menu,
  X,
  Coffee
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ThemeToggle from './ThemeToggle';

interface SidebarContentProps {
  onClose: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = [
    { name: 'Dashboard', href: '/app/dashboard', icon: Home },
    { name: 'Timetables', href: '/app/timetables', icon: Calendar },
    { name: 'Classrooms', href: '/app/classrooms', icon: MapPin },
    { name: 'Subjects', href: '/app/subjects', icon: BookOpen },
    { name: 'Faculty', href: '/app/faculty', icon: Users },
    { name: 'Batches', href: '/app/batches', icon: GraduationCap },
    { name: 'Breaks', href: '/app/breaks', icon: Coffee }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-full flex-col">
      {/* Logo / Title */}
      <div className="flex h-20 shrink-0 items-center justify-between px-4">
        <Link to="/" className="flex items-center">
          <Calendar className="h-8 w-8 text-blue-500" />
          <span className="ml-3 text-xl font-bold text-gray-900 dark:text-white">
            EduScheduler
          </span>
        </Link>
        <button
          onClick={onClose}
          className="lg:hidden rounded-md p-1 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Theme Toggle */}
      <div className="px-4 mb-4 shrink-0">
        <div className="flex items-center justify-between rounded-lg bg-gray-200 dark:bg-gray-900 p-2">
          <span className="pl-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Theme
          </span>
          <ThemeToggle />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 px-4 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onClose}
              className={`group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-black dark:hover:text-white'
              }`}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Info + Logout */}
      <div className="px-4 py-4 border-t border-gray-300 dark:border-gray-700 shrink-0">
        <div className="flex items-center space-x-3 mb-4">
          <div className="h-10 w-10 shrink-0 rounded-full bg-blue-200 flex items-center justify-center ring-2 ring-blue-400">
            <span className="text-lg font-bold text-blue-700">
              {user?.user_metadata.name
                ? user.user_metadata.name.charAt(0).toUpperCase()
                : user?.email?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {user?.user_metadata.name || user?.email}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate capitalize">
              {user?.user_metadata.role || 'Administrator'}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors text-gray-700 dark:text-gray-300 hover:bg-red-100 dark:hover:bg-red-500/20 hover:text-red-600 dark:hover:text-red-300"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Sign out
        </button>
      </div>
    </div>
  );
};

const Layout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isMobileMenuOpen]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Mobile Menu Button */}
      <AnimatePresence>
        {!isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed top-4 left-4 z-[60]"
          >
            <button
              onClick={toggleMobileMenu}
              className="p-2 rounded-lg bg-gray-300 dark:bg-gray-800 backdrop-blur-sm text-gray-900 dark:text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <Menu className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={toggleMobileMenu}
          />
        )}
      </AnimatePresence>

      {/* Sidebar Desktop */}
      <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:z-50 bg-white dark:bg-[#0d1526]">
        <SidebarContent onClose={() => {}} />
      </div>
      
      {/* Sidebar Mobile */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', ease: 'easeInOut', duration: 0.3 }}
            className="fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#0d1526] lg:hidden"
          >
            <SidebarContent onClose={toggleMobileMenu} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="lg:pl-64">
        <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
