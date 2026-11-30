import React from 'react';
import { User, Palette, FolderOpen, Box, Upload, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ColorSwatch, Project } from '../../types';

interface UserDashboardProps {
  colors: ColorSwatch[];
  projects: Project[];
  onNavigate: (view: string) => void;
  onOpenProject: (project: Project) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  colors,
  projects,
  onNavigate,
  onOpenProject,
}) => {
  const { user } = useAuth();
  const favoriteColors = colors.filter((c) => user?.favoriteColors.includes(c.id));

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 w-full space-y-10">
      {/* Profile Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 rounded-2xl border border-stone-800 bg-stone-900/60 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 font-display font-bold text-xl">
            {user?.name.charAt(0) || 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-display font-bold text-stone-100">{user?.name}</h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-stone-800 text-stone-300 border border-stone-700">
                {user?.role}
              </span>
            </div>
            <p className="text-xs text-stone-400 font-mono mt-0.5">{user?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <div className="text-xl font-bold font-display text-stone-100 tabular-nums">
              {projects.length}
            </div>
            <div className="text-xs text-stone-400">Saved Rooms</div>
          </div>
          <div className="h-8 w-px bg-stone-800" />
          <div>
            <div className="text-xl font-bold font-display text-stone-100 tabular-nums">
              {user?.favoriteColors.length || 0}
            </div>
            <div className="text-xs text-stone-400">Favorites</div>
          </div>
        </div>
      </div>

      {/* Quick Launch Actions */}
      <div>
        <h2 className="text-sm font-semibold text-stone-200 mb-4">Quick Studio Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => onNavigate('upload')}
            className="flex items-center gap-4 p-5 rounded-2xl border border-stone-800 bg-stone-900/40 hover:border-amber-400/60 hover:bg-stone-900/80 transition-all text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
                Upload Real Room Photo
              </div>
              <div className="text-[11px] text-stone-400 mt-0.5 truncate">
                Mask walls and simulate architectural paints
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-500 group-hover:translate-x-1 group-hover:text-amber-400 transition-all" />
          </button>

          <button
            onClick={() => onNavigate('studio3d')}
            className="flex items-center gap-4 p-5 rounded-2xl border border-stone-800 bg-stone-900/40 hover:border-amber-400/60 hover:bg-stone-900/80 transition-all text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0">
              <Box className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
                Interactive 3D Studio
              </div>
              <div className="text-[11px] text-stone-400 mt-0.5 truncate">
                Orbit 3D rooms with dynamic lighting
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-500 group-hover:translate-x-1 group-hover:text-amber-400 transition-all" />
          </button>

          <button
            onClick={() => onNavigate('colors')}
            className="flex items-center gap-4 p-5 rounded-2xl border border-stone-800 bg-stone-900/40 hover:border-amber-400/60 hover:bg-stone-900/80 transition-all text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
                Browse 42 Pigments
              </div>
              <div className="text-[11px] text-stone-400 mt-0.5 truncate">
                Curated tones across 9 architectural families
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-500 group-hover:translate-x-1 group-hover:text-amber-400 transition-all" />
          </button>
        </div>
      </div>

      {/* Favorite Colors Section */}
      {favoriteColors.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-stone-200">Your Favorite Colors</h2>
            <button
              onClick={() => onNavigate('colors')}
              className="text-xs text-amber-400 hover:text-amber-300 cursor-pointer"
            >
              Browse all library
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {favoriteColors.map((col) => (
              <div
                key={col.id}
                onClick={() => onNavigate('colors')}
                className="p-2.5 rounded-xl border border-stone-800 bg-stone-900/50 hover:border-amber-400/60 transition-all cursor-pointer"
              >
                <div
                  className="w-full aspect-16/10 rounded-lg border border-black/20 shadow-inner mb-2"
                  style={{ backgroundColor: col.hex }}
                />
                <div className="text-xs font-semibold text-stone-200 truncate">{col.name}</div>
                <div className="text-[10px] text-stone-400 font-mono">{col.hex}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Projects Preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-stone-200">Recent Projects</h2>
          <button
            onClick={() => onNavigate('projects')}
            className="text-xs text-amber-400 hover:text-amber-300 cursor-pointer"
          >
            View all ({projects.length})
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-stone-800 rounded-xl text-xs text-stone-500">
            No saved projects yet. Launch the visualizer to paint your first room.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.slice(0, 3).map((proj) => (
              <div
                key={proj.id}
                onClick={() => onOpenProject(proj)}
                className="group rounded-2xl border border-stone-800 bg-stone-900/60 hover:border-amber-400/60 transition-all cursor-pointer overflow-hidden"
              >
                <div className="relative aspect-16/10 bg-stone-950 overflow-hidden">
                  <img
                    src={proj.previewImageUrl || proj.originalImageUrl}
                    alt={proj.projectName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-stone-950/80 text-[10px] text-stone-300">
                    {proj.roomType}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs font-semibold text-stone-200 group-hover:text-amber-300 transition-colors truncate">
                    {proj.projectName}
                  </div>
                  <div className="text-[11px] text-stone-400 mt-1">
                    Updated {new Date(proj.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
