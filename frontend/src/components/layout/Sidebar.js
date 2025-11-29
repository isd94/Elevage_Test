import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Tag,
  Truck,
  FileText,
  BarChart3,
  ClipboardList,
  Search,
  Scissors,
  Award,
  LogOut,
  Globe,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const adminLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'dashboard' },
    { to: '/users', icon: Users, label: 'users' },
    { to: '/agents', icon: UserCheck, label: 'agents' },
    { to: '/boucles', icon: Tag, label: 'boucles' },
    { to: '/animals', icon: FileText, label: 'animals' },
    { to: '/movements', icon: Truck, label: 'movements' },
    { to: '/declarations', icon: ClipboardList, label: 'declarations' },
    { to: '/statistics', icon: BarChart3, label: 'statistics' },
    { to: '/audit-logs', icon: ClipboardList, label: 'auditLogs' },
  ];

  const agentLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'dashboard' },
    { to: '/animals/new', icon: FileText, label: 'newAnimal' },
    { to: '/animals', icon: FileText, label: 'animals' },
    { to: '/boucles', icon: Tag, label: 'boucles' },
  ];

  const eleveurLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'dashboard' },
    { to: '/animals', icon: FileText, label: 'animals' },
    { to: '/declarations', icon: ClipboardList, label: 'declarations' },
    { to: '/profile', icon: Users, label: 'profile' },
  ];

  const collecteurLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'dashboard' },
    { to: '/verify', icon: Search, label: 'verification' },
  ];

  const abattoirLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'dashboard' },
    { to: '/slaughter', icon: Scissors, label: 'slaughter' },
    { to: '/certificates', icon: Award, label: 'certificates' },
    { to: '/verify', icon: Search, label: 'verification' },
  ];

  const getLinks = () => {
    switch (user?.role) {
      case 'admin': return adminLinks;
      case 'agent': return agentLinks;
      case 'eleveur': return eleveurLinks;
      case 'collecteur': return collecteurLinks;
      case 'abattoir': return abattoirLinks;
      default: return eleveurLinks;
    }
  };

  const links = getLinks();

  return (
    <aside className={cn(
      "bg-[#1E4620] text-white flex flex-col transition-all duration-300 h-screen sticky top-0",
      collapsed ? "w-20" : "w-64"
    )}>
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div>
              <h1 className="font-poppins font-bold text-lg">DIREL</h1>
              <p className="text-xs text-white/70">Identification Bétail</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="text-white hover:bg-white/10"
          >
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-3 rounded-lg transition-all",
              isActive 
                ? "bg-[#EDBB05] text-black font-medium" 
                : "text-white/80 hover:bg-white/10",
              collapsed && "justify-center"
            )}
            data-testid={`nav-${link.label}`}
          >
            <link.icon size={20} />
            {!collapsed && <span>{t(link.label)}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 space-y-2">
        {/* Language Toggle */}
        <Button
          variant="ghost"
          onClick={toggleLanguage}
          className={cn(
            "w-full text-white hover:bg-white/10",
            collapsed ? "justify-center" : "justify-start gap-3"
          )}
          data-testid="language-toggle"
        >
          <Globe size={20} />
          {!collapsed && <span>{language === 'fr' ? 'English' : 'Français'}</span>}
        </Button>

        {/* User Info */}
        {!collapsed && user && (
          <div className="px-3 py-2 bg-white/5 rounded-lg">
            <p className="font-medium text-sm truncate">{user.name}</p>
            <p className="text-xs text-white/60">{t(user.role)}</p>
          </div>
        )}

        {/* Logout */}
        <Button
          variant="ghost"
          onClick={handleLogout}
          className={cn(
            "w-full text-white hover:bg-red-500/20",
            collapsed ? "justify-center" : "justify-start gap-3"
          )}
          data-testid="logout-btn"
        >
          <LogOut size={20} />
          {!collapsed && <span>{t('logout')}</span>}
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;
