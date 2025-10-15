import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import {
  FiHome,
  FiBriefcase,
  FiFileText,
  FiBookmark,
  FiUser,
  FiBell,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiPlus,
  FiUsers,
  FiCreditCard,
  FiSearch,
  FiUserPlus,
  FiMessageSquare,
  FiEdit,
  FiBarChart,
  FiDollarSign,
  FiActivity,
} from 'react-icons/fi';

interface MenuItem {
  label: string;
  href: string;
  icon: any;
  badge?: number;
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount
  useState(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  });

  // Menu items based on user role
  const getMenuItems = (): MenuItem[] => {
    if (!user) return [];

    switch (user.role) {
      case 'CANDIDATE':
        return [
          { label: 'Dashboard', href: '/candidate/dashboard-unified?tab=overview', icon: FiHome },
          { label: 'Browse Jobs', href: '/jobs', icon: FiSearch },
          { label: 'My Applications', href: '/candidate/dashboard-unified?tab=applications', icon: FiFileText },
          { label: 'Saved Jobs', href: '/candidate/dashboard-unified?tab=saved', icon: FiBookmark },
          { label: 'Messages', href: '/candidate/dashboard-unified?tab=messages', icon: FiMessageSquare },
          { label: 'My Profile', href: '/candidate/dashboard-unified?tab=profile', icon: FiUser },
          { label: 'Settings', href: '/candidate/dashboard-unified?tab=settings', icon: FiSettings },
          { label: 'Notifications', href: '/notifications', icon: FiBell, badge: 0 },
        ];

      case 'COMPANY_ADMIN':
        return [
          { label: 'Dashboard', href: '/company/dashboard-unified?tab=overview', icon: FiHome },
          { label: 'Post Job', href: '/company/dashboard-unified?tab=post-job', icon: FiPlus },
          { label: 'Manage Jobs', href: '/company/dashboard-unified?tab=jobs', icon: FiBriefcase },
          { label: 'Applications', href: '/company/dashboard-unified?tab=applications', icon: FiFileText },
          { label: 'Search Candidates', href: '/company/dashboard-unified?tab=candidates', icon: FiSearch },
          { label: 'Messages', href: '/company/dashboard-unified?tab=messages', icon: FiMessageSquare },
          { label: 'HR Team', href: '/company/dashboard-unified?tab=team', icon: FiUsers },
          { label: 'Subscription', href: '/company/dashboard-unified?tab=subscription', icon: FiCreditCard },
          { label: 'Usage Logs', href: '/company/dashboard-unified?tab=usage-logs', icon: FiActivity },
          { label: 'Company Profile', href: '/company/dashboard-unified?tab=profile', icon: FiEdit },
          { label: 'Notifications', href: '/notifications', icon: FiBell, badge: 0 },
        ];

      case 'HR':
        return [
          { label: 'Dashboard', href: '/hr/dashboard-unified?tab=overview', icon: FiHome },
          { label: 'Post Job', href: '/hr/dashboard-unified?tab=post-job', icon: FiPlus },
          { label: 'Manage Jobs', href: '/hr/dashboard-unified?tab=jobs', icon: FiBriefcase },
          { label: 'Applications', href: '/hr/dashboard-unified?tab=applications', icon: FiFileText },
          { label: 'Search Candidates', href: '/hr/dashboard-unified?tab=candidates', icon: FiSearch },
          { label: 'Messages', href: '/hr/dashboard-unified?tab=messages', icon: FiMessageSquare },
          { label: 'My Profile', href: '/hr/dashboard-unified?tab=profile', icon: FiUser },
          { label: 'Notifications', href: '/notifications', icon: FiBell, badge: 0 },
        ];

      case 'SUPER_ADMIN':
        return [
          { label: 'Dashboard', href: '/admin/dashboard-unified?tab=overview', icon: FiHome },
          { label: 'Companies', href: '/admin/dashboard-unified?tab=companies', icon: FiUsers },
          { label: 'Users', href: '/admin/dashboard-unified?tab=users', icon: FiUser },
          { label: 'Jobs', href: '/admin/dashboard-unified?tab=jobs', icon: FiBriefcase },
          { label: 'Analytics', href: '/admin/dashboard-unified?tab=analytics', icon: FiBarChart },
          { label: 'Subscriptions', href: '/admin/dashboard-unified?tab=subscriptions', icon: FiDollarSign },
        ];

      case 'CAREER_ADVISOR':
        return [
          { label: 'Dashboard', href: '/advisor/dashboard-unified?tab=overview', icon: FiHome },
          { label: 'My Companies', href: '/advisor/dashboard-unified?tab=companies', icon: FiUsers },
          { label: 'Post Job', href: '/advisor/dashboard-unified?tab=post-job', icon: FiPlus },
          { label: 'Manage Jobs', href: '/advisor/dashboard-unified?tab=jobs', icon: FiBriefcase },
          { label: 'Activities', href: '/advisor/dashboard-unified?tab=activities', icon: FiBarChart },
        ];

      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  const isActive = (href: string) => {
    // Parse the href to get pathname and query
    const [hrefPath, hrefQuery] = href.split('?');
    const currentPath = router.pathname;
    const currentQuery = router.asPath.split('?')[1] || '';
    
    // Check if pathname matches
    const pathMatches = currentPath === hrefPath || currentPath.startsWith(hrefPath + '/');
    
    // If href has query params, check if they match too
    if (hrefQuery && pathMatches) {
      const hrefParams = new URLSearchParams(hrefQuery);
      const currentParams = new URLSearchParams(currentQuery);
      
      // Check if all href query params match current query params
      let queryMatches = true;
      hrefParams.forEach((value, key) => {
        if (currentParams.get(key) !== value) {
          queryMatches = false;
        }
      });
      
      return queryMatches;
    }
    
    // If no query params in href, just check path
    return pathMatches;
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  // Get profile image URL
  const getProfileImage = () => {
    if (user?.avatar && user.avatar.trim() !== '') {
      return user.avatar.startsWith('/') ? `http://localhost:4000${user.avatar}` : user.avatar;
    }
    return null;
  };

  // Get user display name and role
  const getUserInfo = () => {
    const roleLabels = {
      CANDIDATE: 'Candidate',
      COMPANY_ADMIN: 'Company Admin',
      HR: 'HR Manager',
      SUPER_ADMIN: 'Super Admin',
      CAREER_ADVISOR: 'Career Advisor',
    };

    return {
      name: user?.name || 'User',
      role: roleLabels[user?.role as keyof typeof roleLabels] || user?.role,
    };
  };

  const userInfo = getUserInfo();
  const profileImage = getProfileImage();

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-white rounded-lg shadow-lg hover:bg-slate-800 transition-colors"
      >
        {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen bg-slate-900 text-white z-40 transition-transform duration-300 ease-in-out
          ${isOpen || !isMobile ? 'translate-x-0' : '-translate-x-full'}
          w-72 flex flex-col shadow-2xl
        `}
      >
        {/* Logo/Brand */}
        <div className="p-6 border-b border-slate-800">
          <Link href="/" className="flex items-center space-x-3 cursor-pointer group">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="text-white font-bold text-xl">J</span>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Joblomo
            </span>
          </Link>
        </div>

        {/* User Profile Section */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center space-x-4">
            {/* Profile Image */}
            <div className="relative">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={userInfo.name}
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-teal-400"
                  onError={(e) => {
                    // Hide broken image and show fallback
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.nextElementSibling;
                    if (fallback) {
                      (fallback as HTMLElement).style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              <div 
                className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 items-center justify-center ring-2 ring-teal-400"
                style={{ display: profileImage ? 'none' : 'flex' }}
              >
                <span className="text-white font-bold text-xl">
                  {userInfo.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-900"></div>
            </div>

            {/* User Info */}
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold truncate">{userInfo.name}</p>
              <p className="text-teal-400 text-sm truncate">{userInfo.role}</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`
                      flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                      ${active
                        ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg'
                        : 'text-gray-300 hover:bg-slate-800 hover:text-white'
                      }
                    `}
                    onClick={() => isMobile && setIsOpen(false)}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-gray-300 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-all duration-200"
          >
            <FiLogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Spacer for content (only on desktop) */}
      <div className="hidden lg:block w-72" />
    </>
  );
}
