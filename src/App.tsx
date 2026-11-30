import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { LandingPage } from './components/landing/LandingPage';
import { UploadStudio } from './components/upload/UploadStudio';
import { WallSelectionEditor } from './components/editor/WallSelectionEditor';
import { Interactive3DStudio } from './components/studio3d/Interactive3DStudio';
import { ColorLibrary } from './components/colors/ColorLibrary';
import { SavedProjects } from './components/projects/SavedProjects';
import { DesignGallery } from './components/gallery/DesignGallery';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AuthModal } from './components/auth/AuthModal';
import {
  ColorSwatch,
  PatternPreset,
  Project,
  RoomPreset,
  ROOM_PRESETS,
  WallSelection,
  ProjectSettings,
} from './types';
import { apiService } from './services/api';

function AppContent() {
  const { user, isAdmin } = useAuth();

  // Navigation State
  const [currentView, setCurrentView] = useState<
    'landing' | 'upload' | 'editor' | 'studio3d' | 'colors' | 'projects' | 'gallery' | 'dashboard' | 'admin'
  >('landing');

  // Color & Pattern Data
  const [colors, setColors] = useState<ColorSwatch[]>([]);
  const [patterns, setPatterns] = useState<PatternPreset[]>([]);
  const [selectedColor, setSelectedColor] = useState<ColorSwatch>({
    id: 'col-wn-01',
    name: 'Oatmeal Cashmere',
    hex: '#E3DAC9',
    rgb: 'rgb(227, 218, 201)',
    category: 'Warm Neutrals',
    recommendedRooms: ['Living Room', 'Bedroom'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#A08C75', '#3A322C', '#F4F1EA'],
    description: 'A cozy, tactile beige with warm undertones that brings quiet tranquility.',
    isActive: true,
  });

  // Editor State
  const [activeRoomImage, setActiveRoomImage] = useState<string>(ROOM_PRESETS[0].imageUrl);
  const [activeRoomName, setActiveRoomName] = useState<string>(ROOM_PRESETS[0].name);
  const [activeWallSelections, setActiveWallSelections] = useState<WallSelection[] | undefined>(undefined);
  const [activeSettings, setActiveSettings] = useState<ProjectSettings | undefined>(undefined);

  // Projects State
  const [projects, setProjects] = useState<Project[]>([]);

  // Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Initial Data Fetch
  const loadInitialData = async () => {
    try {
      const [colList, patList] = await Promise.all([
        apiService.getColors(),
        apiService.getPatterns(),
      ]);
      setColors(colList);
      setPatterns(patList);
      if (colList.length > 0) {
        setSelectedColor(colList[0]);
      }
    } catch (err) {
      console.warn('Failed to fetch initial colors/patterns:', err);
    }
  };

  const loadProjects = async () => {
    try {
      const pList = await apiService.getProjects();
      setProjects(pList);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user]);

  // Handler: Start Visualizer from Landing or Upload
  const handleStartVisualizer = (presetId?: string) => {
    const preset = ROOM_PRESETS.find((p) => p.id === presetId) || ROOM_PRESETS[0];
    setActiveRoomImage(preset.imageUrl);
    setActiveRoomName(preset.name);
    // Build default wall selections from preset points
    setActiveWallSelections([
      {
        id: 'wall-1',
        name: 'Main Wall Surface',
        colorHex: selectedColor.hex,
        finish: 'matte',
        opacity: 0.82,
        polygonPoints: preset.defaultMaskPoints,
      },
    ]);
    setCurrentView('editor');
  };

  // Handler: Select Room from UploadStudio
  const handleSelectRoom = (imageUrl: string, roomName: string, preset?: RoomPreset) => {
    setActiveRoomImage(imageUrl);
    setActiveRoomName(roomName);
    if (preset) {
      setActiveWallSelections([
        {
          id: 'wall-1',
          name: 'Main Wall Surface',
          colorHex: selectedColor.hex,
          finish: 'matte',
          opacity: 0.82,
          polygonPoints: preset.defaultMaskPoints,
        },
      ]);
    } else {
      setActiveWallSelections([
        {
          id: 'wall-1',
          name: 'Wall Layer 1',
          colorHex: selectedColor.hex,
          finish: 'matte',
          opacity: 0.82,
        },
      ]);
    }
    setCurrentView('editor');
  };

  // Handler: Apply Gallery Concept
  const handleApplyConcept = (imageUrl: string, roomName: string, colorHex: string) => {
    setActiveRoomImage(imageUrl);
    setActiveRoomName(roomName);
    const matchedColor = colors.find((c) => c.hex.toLowerCase() === colorHex.toLowerCase());
    if (matchedColor) {
      setSelectedColor(matchedColor);
    }
    const preset = ROOM_PRESETS.find((p) => p.imageUrl === imageUrl);
    setActiveWallSelections([
      {
        id: 'wall-1',
        name: 'Main Wall',
        colorHex,
        finish: 'matte',
        opacity: 0.82,
        polygonPoints: preset?.defaultMaskPoints,
      },
    ]);
    setCurrentView('editor');
  };

  // Handler: Open Saved Project
  const handleOpenProject = (project: Project) => {
    setActiveRoomImage(project.originalImageUrl);
    setActiveRoomName(project.projectName);
    setActiveWallSelections(project.wallSelections);
    setActiveSettings(project.settings);
    setCurrentView('editor');
  };

  // Handler: Save Project in Editor
  const handleSaveProject = async (data: {
    wallSelections: WallSelection[];
    appliedColors: string[];
    settings: ProjectSettings;
    previewImageUrl: string;
  }) => {
    const saved = await apiService.saveProject({
      projectName: activeRoomName,
      roomType: 'Custom Interior',
      originalImageUrl: activeRoomImage,
      previewImageUrl: data.previewImageUrl,
      wallSelections: data.wallSelections,
      appliedColors: data.appliedColors,
      settings: data.settings,
    });
    setProjects((prev) => [saved, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-950 text-stone-100 font-sans selection:bg-amber-500/20 selection:text-amber-300">
      {/* Top Bar Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={(view: any) => setCurrentView(view)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Main View Router */}
      <main className="flex-1 flex flex-col">
        {currentView === 'landing' && (
          <LandingPage
            colors={colors}
            onStartVisualizer={handleStartVisualizer}
            onOpenStudio3D={() => setCurrentView('studio3d')}
            onBrowseColors={() => setCurrentView('colors')}
          />
        )}

        {currentView === 'upload' && (
          <UploadStudio onSelectRoom={handleSelectRoom} />
        )}

        {currentView === 'editor' && (
          <WallSelectionEditor
            imageUrl={activeRoomImage}
            roomName={activeRoomName}
            selectedColor={selectedColor}
            availableColors={colors}
            availablePatterns={patterns}
            onSaveProject={handleSaveProject}
            initialWallSelections={activeWallSelections}
            initialSettings={activeSettings}
          />
        )}

        {currentView === 'studio3d' && (
          <div className="w-full h-[calc(100vh-65px)]">
            <Interactive3DStudio
              colors={colors}
              selectedColor={selectedColor}
              onSelectColor={(c) => setSelectedColor(c)}
            />
          </div>
        )}

        {currentView === 'colors' && (
          <ColorLibrary
            colors={colors}
            selectedColor={selectedColor}
            onSelectColor={(c) => setSelectedColor(c)}
            onOpenVisualizerWithColor={(c) => {
              setSelectedColor(c);
              handleStartVisualizer();
            }}
            onOpen3DWithColor={(c) => {
              setSelectedColor(c);
              setCurrentView('studio3d');
            }}
          />
        )}

        {currentView === 'projects' && (
          <SavedProjects
            onOpenProject={handleOpenProject}
            onNewProject={() => setCurrentView('upload')}
          />
        )}

        {currentView === 'gallery' && (
          <DesignGallery
            colors={colors}
            onApplyConcept={handleApplyConcept}
          />
        )}

        {currentView === 'dashboard' && (
          <UserDashboard
            colors={colors}
            projects={projects}
            onNavigate={(view: any) => setCurrentView(view)}
            onOpenProject={handleOpenProject}
          />
        )}

        {currentView === 'admin' && isAdmin && (
          <AdminDashboard onRefreshColors={loadInitialData} />
        )}
      </main>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Clean Footer */}
      {currentView !== 'editor' && currentView !== 'studio3d' && (
        <footer className="border-t border-stone-800/80 bg-stone-950 py-8 px-6 lg:px-10 text-xs text-stone-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-stone-300 font-semibold">Smart Wall Paint Visualizer</span>
              <span>· Unified Mentor Virtual Internship Project</span>
            </div>
            <div className="flex items-center gap-6">
              <span>Architectural 3D & Canvas Simulation</span>
              <span>·</span>
              <button
                onClick={() => setCurrentView('colors')}
                className="hover:text-stone-300 transition-colors cursor-pointer"
              >
                42 Designer Colors
              </button>
              <span>·</span>
              <button
                onClick={() => setCurrentView('studio3d')}
                className="hover:text-stone-300 transition-colors cursor-pointer"
              >
                Three.js Studio
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
