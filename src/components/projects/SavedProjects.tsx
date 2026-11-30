import React, { useState, useEffect } from 'react';
import { FolderOpen, Plus, Trash2, Copy, Calendar, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { Project } from '../../types';
import { apiService } from '../../services/api';

interface SavedProjectsProps {
  onOpenProject: (project: Project) => void;
  onNewProject: () => void;
}

export const SavedProjects: React.FC<SavedProjectsProps> = ({ onOpenProject, onNewProject }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const list = await apiService.getProjects();
      setProjects(list);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this saved project?')) return;
    try {
      await apiService.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  const handleDuplicate = async (e: React.MouseEvent, project: Project) => {
    e.stopPropagation();
    try {
      const duplicated = await apiService.saveProject({
        ...project,
        projectName: `${project.projectName} (Copy)`,
      });
      setProjects((prev) => [duplicated, ...prev]);
    } catch (err: any) {
      alert(err.message || 'Failed to duplicate project');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1">
            Design Archive
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-100">
            Saved Projects
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Access your customized rooms, review masked partitions, and continue decorating.
          </p>
        </div>

        <button
          onClick={onNewProject}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-xs rounded-xl transition-all shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Room Project</span>
        </button>
      </div>

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center text-stone-400">
          <Loader2 className="w-6 h-6 animate-spin text-amber-400 mb-3" />
          <span className="text-xs">Loading saved designs...</span>
        </div>
      ) : errorMsg ? (
        <div className="p-8 text-center text-rose-400 bg-rose-950/20 border border-rose-900/60 rounded-2xl text-xs">
          {errorMsg}
        </div>
      ) : projects.length === 0 ? (
        <div className="p-16 text-center border border-dashed border-stone-800 rounded-2xl bg-stone-900/30">
          <FolderOpen className="w-10 h-10 text-stone-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-stone-200">No saved projects yet</h3>
          <p className="text-xs text-stone-400 max-w-sm mx-auto mt-1 mb-5">
            Upload a room photo, apply your favorite paints, and click "Save Design" in the editor.
          </p>
          <button
            onClick={onNewProject}
            className="px-4 py-2 bg-stone-100 hover:bg-white text-stone-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Create First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div
              key={proj.id}
              onClick={() => onOpenProject(proj)}
              className="group rounded-2xl border border-stone-800 bg-stone-900/60 hover:border-amber-400/60 hover:bg-stone-900/90 transition-all cursor-pointer overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Thumbnail */}
                <div className="relative aspect-16/10 bg-stone-950 overflow-hidden border-b border-stone-800/80">
                  <img
                    src={proj.previewImageUrl || proj.originalImageUrl}
                    alt={proj.projectName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-stone-950/80 text-[11px] font-medium text-stone-300">
                    {proj.roomType}
                  </div>
                </div>

                {/* Details */}
                <div className="p-5">
                  <h3 className="text-sm font-semibold text-stone-100 group-hover:text-amber-300 transition-colors truncate">
                    {proj.projectName}
                  </h3>

                  <div className="flex items-center gap-2 mt-2 text-xs text-stone-400">
                    <Calendar className="w-3.5 h-3.5 text-stone-500" />
                    <span>{new Date(proj.updatedAt).toLocaleDateString()}</span>
                    <span>·</span>
                    <span>{proj.wallSelections?.length || 1} Wall Layer(s)</span>
                  </div>

                  {/* Applied Colors Bar */}
                  {proj.appliedColors && proj.appliedColors.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-stone-800/80">
                      <span className="text-[11px] text-stone-500 mr-1">Tones:</span>
                      {proj.appliedColors.map((hex, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 rounded-full border border-stone-700 shadow-sm shrink-0"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="px-5 py-3 bg-stone-950/40 border-t border-stone-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleDuplicate(e, proj)}
                    className="p-1.5 text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                    title="Duplicate Project"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleDelete(e, proj.id)}
                    className="p-1.5 text-stone-400 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1 text-xs text-amber-400 font-medium group-hover:translate-x-1 transition-transform">
                  <span>Open Editor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
