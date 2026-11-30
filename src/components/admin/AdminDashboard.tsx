import React, { useState, useEffect } from 'react';
import {
  Users,
  FolderOpen,
  Palette,
  Layers,
  Activity,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Loader2,
  BarChart3,
  TrendingUp,
} from 'lucide-react';
import { ColorSwatch, PatternPreset, ActivityLog, AnalyticsData } from '../../types';
import { apiService } from '../../services/api';

interface AdminDashboardProps {
  onRefreshColors: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onRefreshColors }) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'colors' | 'patterns' | 'users' | 'activity'>('analytics');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [colors, setColors] = useState<ColorSwatch[]>([]);
  const [patterns, setPatterns] = useState<PatternPreset[]>([]);
  const [loading, setLoading] = useState(true);

  // New Color Modal State
  const [isAddingColor, setIsAddingColor] = useState(false);
  const [newColor, setNewColor] = useState({
    name: '',
    hex: '#8D9B87',
    category: 'Modern Luxury',
    recommendedRooms: 'Living Room, Bedroom',
    description: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [anData, uData, actData, colData, patData] = await Promise.all([
        apiService.getAdminAnalytics(),
        apiService.getAdminUsers(),
        apiService.getAdminActivity(),
        apiService.getColors(),
        apiService.getPatterns(),
      ]);
      setAnalytics(anData);
      setUsersList(uData);
      setActivityLogs(actData);
      setColors(colData);
      setPatterns(patData);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateColor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColor.name || !newColor.hex) return;
    try {
      await apiService.addColor({
        name: newColor.name,
        hex: newColor.hex.toUpperCase(),
        category: newColor.category as any,
        recommendedRooms: newColor.recommendedRooms.split(',').map((s) => s.trim()),
        description: newColor.description || 'Curated designer paint swatch.',
        availableFinishes: ['matte', 'eggshell', 'satin'],
        pairingHexes: ['#F7F6F2', '#373A3C'],
      });
      setIsAddingColor(false);
      setNewColor({
        name: '',
        hex: '#8D9B87',
        category: 'Modern Luxury',
        recommendedRooms: 'Living Room, Bedroom',
        description: '',
      });
      fetchData();
      onRefreshColors();
    } catch (err: any) {
      alert(err.message || 'Failed to create color');
    }
  };

  const handleDeleteColor = async (id: string) => {
    if (!confirm('Are you sure you want to delete this paint color?')) return;
    try {
      await apiService.deleteColor(id);
      setColors((prev) => prev.filter((c) => c.id !== id));
      onRefreshColors();
    } catch (err: any) {
      alert(err.message || 'Failed to delete color');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1">
            System Administration
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-100">
            Platform Command Center
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Manage architectural paint pigments, user accounts, and review database analytics.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-stone-900 border border-stone-800 rounded-xl overflow-x-auto">
          {[
            { id: 'analytics', label: 'Analytics' },
            { id: 'colors', label: 'Colors' },
            { id: 'patterns', label: 'Patterns' },
            { id: 'users', label: 'Users' },
            { id: 'activity', label: 'Activity Feed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-amber-400 text-stone-950 font-semibold shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center text-stone-400">
          <Loader2 className="w-6 h-6 animate-spin text-amber-400 mb-3" />
          <span className="text-xs">Loading admin records...</span>
        </div>
      ) : (
        <>
          {/* Tab 1: Analytics & Metrics */}
          {activeTab === 'analytics' && analytics && (
            <div className="space-y-8">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl border border-stone-800 bg-stone-900/60">
                  <div className="flex items-center justify-between text-stone-400 mb-2">
                    <span className="text-xs">Registered Accounts</span>
                    <Users className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-display text-stone-100 tabular-nums">
                    {analytics.totalUsers}
                  </div>
                </div>

                <div className="p-5 rounded-2xl border border-stone-800 bg-stone-900/60">
                  <div className="flex items-center justify-between text-stone-400 mb-2">
                    <span className="text-xs">Saved Room Projects</span>
                    <FolderOpen className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-display text-stone-100 tabular-nums">
                    {analytics.totalProjects}
                  </div>
                </div>

                <div className="p-5 rounded-2xl border border-stone-800 bg-stone-900/60">
                  <div className="flex items-center justify-between text-stone-400 mb-2">
                    <span className="text-xs">Active Pigments</span>
                    <Palette className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-display text-stone-100 tabular-nums">
                    {analytics.totalColors}
                  </div>
                </div>

                <div className="p-5 rounded-2xl border border-stone-800 bg-stone-900/60">
                  <div className="flex items-center justify-between text-stone-400 mb-2">
                    <span className="text-xs">Texture Presets</span>
                    <Layers className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-display text-stone-100 tabular-nums">
                    {analytics.totalPatterns}
                  </div>
                </div>
              </div>

              {/* Chart Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Popular Colors Bar Chart */}
                <div className="p-6 rounded-2xl border border-stone-800 bg-stone-900/60">
                  <h3 className="text-sm font-semibold text-stone-200 mb-4 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-amber-400" />
                    <span>Most Applied Paint Colors in Projects</span>
                  </h3>
                  <div className="space-y-3">
                    {analytics.popularColors.map((pc, i) => (
                      <div key={i}>
                        <div className="flex items-center justify-between text-xs text-stone-300 mb-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-stone-700"
                              style={{ backgroundColor: pc.hex }}
                            />
                            <span>{pc.name}</span>
                            <span className="font-mono text-stone-500">({pc.hex})</span>
                          </div>
                          <span className="font-mono text-stone-400 tabular-nums">{pc.count} rooms</span>
                        </div>
                        <div className="w-full h-2 bg-stone-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-400 rounded-full"
                            style={{
                              width: `${Math.min(100, (pc.count / Math.max(1, analytics.totalProjects)) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Daily Project Activity Trend */}
                <div className="p-6 rounded-2xl border border-stone-800 bg-stone-900/60">
                  <h3 className="text-sm font-semibold text-stone-200 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <span>Weekly Design Creations Trend</span>
                  </h3>
                  <div className="flex items-end justify-between h-44 pt-6 px-2">
                    {analytics.dailyProjectTrend.map((d, i) => (
                      <div key={i} className="flex flex-col items-center gap-2 flex-1">
                        <span className="text-[10px] font-mono text-stone-400 tabular-nums">{d.count}</span>
                        <div className="w-8 bg-stone-800 hover:bg-amber-400/80 transition-colors rounded-t-md relative flex items-end">
                          <div
                            className="w-full bg-amber-400 rounded-t-md transition-all duration-500"
                            style={{ height: `${(d.count / 50) * 100}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-stone-500">{d.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Color Management */}
          {activeTab === 'colors' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-400">Total: {colors.length} active pigments</span>
                <button
                  onClick={() => setIsAddingColor(true)}
                  className="flex items-center gap-2 px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Color</span>
                </button>
              </div>

              {/* Add Color Form Modal */}
              {isAddingColor && (
                <form
                  onSubmit={handleCreateColor}
                  className="p-5 rounded-2xl border border-amber-500/50 bg-stone-900 space-y-4"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-stone-800">
                    <h3 className="text-sm font-semibold text-stone-200">Add New Architectural Swatch</h3>
                    <button
                      type="button"
                      onClick={() => setIsAddingColor(false)}
                      className="text-stone-400 hover:text-stone-200 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-stone-400 mb-1 block">Color Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Milanese Greige"
                        value={newColor.name}
                        onChange={(e) => setNewColor({ ...newColor, name: e.target.value })}
                        className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-stone-400 mb-1 block">HEX Code</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={newColor.hex}
                          onChange={(e) => setNewColor({ ...newColor, hex: e.target.value })}
                          className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                        />
                        <input
                          type="text"
                          required
                          value={newColor.hex}
                          onChange={(e) => setNewColor({ ...newColor, hex: e.target.value })}
                          className="flex-1 bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs font-mono text-stone-200 uppercase"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-stone-400 mb-1 block">Category</label>
                      <select
                        value={newColor.category}
                        onChange={(e) => setNewColor({ ...newColor, category: e.target.value })}
                        className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
                      >
                        {[
                          'Warm Neutrals',
                          'Cool Neutrals',
                          'Whites & Creams',
                          'Earthy Tones',
                          'Blues',
                          'Greens',
                          'Pastels',
                          'Bold Accents',
                          'Modern Luxury',
                        ].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-stone-400 mb-1 block">Recommended Rooms (comma separated)</label>
                    <input
                      type="text"
                      value={newColor.recommendedRooms}
                      onChange={(e) => setNewColor({ ...newColor, recommendedRooms: e.target.value })}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-2 text-xs text-stone-200"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingColor(false)}
                      className="px-3 py-1.5 text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      Save Color
                    </button>
                  </div>
                </form>
              )}

              {/* Colors Table */}
              <div className="border border-stone-800 rounded-2xl overflow-hidden bg-stone-900/60">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-950/80 border-b border-stone-800 text-stone-400">
                    <tr>
                      <th className="py-3 px-4 font-medium">Swatch</th>
                      <th className="py-3 px-4 font-medium">Name</th>
                      <th className="py-3 px-4 font-medium">HEX</th>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Rooms</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/80 text-stone-300">
                    {colors.map((c) => (
                      <tr key={c.id} className="hover:bg-stone-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <div
                            className="w-6 h-6 rounded-md border border-stone-700 shadow-sm"
                            style={{ backgroundColor: c.hex }}
                          />
                        </td>
                        <td className="py-3 px-4 font-semibold text-stone-200">{c.name}</td>
                        <td className="py-3 px-4 font-mono text-stone-400">{c.hex}</td>
                        <td className="py-3 px-4">{c.category}</td>
                        <td className="py-3 px-4 text-stone-400">{c.recommendedRooms.join(', ')}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeleteColor(c.id)}
                            className="p-1 text-stone-500 hover:text-rose-400 transition-colors cursor-pointer"
                            title="Delete Color"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Patterns */}
          {activeTab === 'patterns' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patterns.map((pat) => (
                  <div key={pat.id} className="p-4 rounded-xl border border-stone-800 bg-stone-900/60 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-stone-200">{pat.name}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">{pat.category} · {pat.description}</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-800 text-amber-400">
                      {pat.svgPatternType}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Users */}
          {activeTab === 'users' && (
            <div className="border border-stone-800 rounded-2xl overflow-hidden bg-stone-900/60">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-950/80 border-b border-stone-800 text-stone-400">
                  <tr>
                    <th className="py-3 px-4 font-medium">User Name</th>
                    <th className="py-3 px-4 font-medium">Email</th>
                    <th className="py-3 px-4 font-medium">Role</th>
                    <th className="py-3 px-4 font-medium">Projects</th>
                    <th className="py-3 px-4 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/80 text-stone-300">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-stone-800/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-stone-200">{u.name}</td>
                      <td className="py-3 px-4 text-stone-400 font-mono">{u.email}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider ${
                            u.role === 'admin'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-stone-800 text-stone-400'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums">{u.projectCount}</td>
                      <td className="py-3 px-4 text-stone-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 5: Activity Log Feed */}
          {activeTab === 'activity' && (
            <div className="border border-stone-800 rounded-2xl overflow-hidden bg-stone-900/60">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-950/80 border-b border-stone-800 text-stone-400">
                  <tr>
                    <th className="py-3 px-4 font-medium">Timestamp</th>
                    <th className="py-3 px-4 font-medium">User</th>
                    <th className="py-3 px-4 font-medium">Action</th>
                    <th className="py-3 px-4 font-medium">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/80 text-stone-300">
                  {activityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-stone-800/40 transition-colors">
                      <td className="py-3 px-4 text-stone-500 font-mono text-[11px]">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-300">{log.userName}</td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-amber-400/90">{log.action}</span>
                      </td>
                      <td className="py-3 px-4 text-stone-400 max-w-md truncate">{log.details || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};
