import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from './ui/dropdown-menu';
import { Bell, User, LogOut, Settings, Menu, X } from 'lucide-react';
import { Badge } from './ui/badge';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass sticky top-0 z-50 border-b-0 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-3">
            <img src="/logo.png" alt="TICSPL" className="h-10 w-auto" />
            <span className="font-bold text-xl text-gray-900">TICSPL Hub</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/dashboard" className="text-gray-700 hover:text-blue-600 font-medium transition">
              Dashboard
            </Link>
            <Link to="/events" className="text-gray-700 hover:text-blue-600 font-medium transition">
              Events
            </Link>
            <Link to="/documents" className="text-gray-700 hover:text-blue-600 font-medium transition">
              Documents
            </Link>
            <Link to="/projects" className="text-gray-700 hover:text-blue-600 font-medium transition">
              Projects
            </Link>
            <Link to="/messages" className="text-gray-700 hover:text-blue-600 font-medium transition">
              Messages
            </Link>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="text-blue-600 hover:text-blue-700 font-semibold transition">
                Admin
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <NotificationBell />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm font-medium">{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-2">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                  <Badge variant="secondary" className="mt-1 text-xs">{user?.role}</Badge>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-2">
            <Link to="/dashboard" className="block py-2 text-gray-700 hover:text-blue-600">
              Dashboard
            </Link>
            <Link to="/events" className="block py-2 text-gray-700 hover:text-blue-600">
              Events
            </Link>
            <Link to="/documents" className="block py-2 text-gray-700 hover:text-blue-600">
              Documents
            </Link>
            <Link to="/projects" className="block py-2 text-gray-700 hover:text-blue-600">
              Projects
            </Link>
            <Link to="/messages" className="block py-2 text-gray-700 hover:text-blue-600">
              Messages
            </Link>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="block py-2 text-blue-600 font-semibold">
                Admin
              </Link>
            )}
            <div className="pt-2 border-t border-gray-200">
              <Button onClick={handleLogout} variant="ghost" className="w-full justify-start text-red-600">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;