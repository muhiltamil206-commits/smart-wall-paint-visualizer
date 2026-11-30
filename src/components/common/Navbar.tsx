import React from 'react';
import { Palette, Box, User, LogOut, ShieldAlert, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenAuth }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-8 px-6 lg:px-10 py-3.5 bg-stone-950/90 border-b border-stone-800/80 backdrop-blur-md">
      {/* Zone 1: Single text element wordmark */}
      <button
        onClick={() => onNavigate('landing')}
        className="flex items-center gap-2.5 text-left text-lg font-bold tracking-tight text-stone-100 whitespace-nowrap shrink-0 hover:text-amber-400 transition-colors cursor-pointer"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
        <span className="font-display">Smart Wall Paint Visualizer</span>
      </button>

      {/* Zone 2: 4–5 clean single-line text navigation links */}
      <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-400">
        <button
          onClick={() => onNavigate('studio3d')}
          className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            currentView === 'studio3d' ? 'text-amber-400 font-semibold' : 'hover:text-stone-100'
          }`}
        >
          3D Studio
        </button>
        <button
          onClick={() => onNavigate('upload')}
          className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            currentView === 'upload' || currentView === 'editor'
              ? 'text-amber-400 font-semibold'
              : 'hover:text-stone-100'
          }`}
        >
          Photo Visualizer
        </button>
        <button
          onClick={() => onNavigate('colors')}
          className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            currentView === 'colors' ? 'text-amber-400 font-semibold' : 'hover:text-stone-100'
          }`}
        >
          Paint Library
        </button>
        <button
          onClick={() => onNavigate('projects')}
          className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            currentView === 'projects' ? 'text-amber-400 font-semibold' : 'hover:text-stone-100'
          }`}
        >
          Saved Projects
        </button>
        <button
          onClick={() => onNavigate('gallery')}
          className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            currentView === 'gallery' ? 'text-amber-400 font-semibold' : 'hover:text-stone-100'
          }`}
        >
          Inspirations
        </button>
        {isAdmin && (
          <button
            onClick={() => onNavigate('admin')}
            className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 text-amber-400/90 hover:text-amber-300 font-medium cursor-pointer ${
              currentView === 'admin' ? 'underline decoration-amber-400 underline-offset-4' : ''
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        )}
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-stone-200 bg-stone-900 border border-stone-800 rounded-lg hover:bg-stone-800 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
            </button>
            <button
              onClick={logout}
              className="p-1.5 text-stone-400 hover:text-stone-100 rounded-lg transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="px-4 py-2 text-xs font-semibold text-stone-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
