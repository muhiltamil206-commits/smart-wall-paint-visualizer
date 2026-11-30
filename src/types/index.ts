export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  favoriteColors: string[];
  createdAt: string;
}

export interface WallSelection {
  id: string;
  name: string;
  colorHex: string;
  finish: 'matte' | 'eggshell' | 'satin' | 'semi-gloss' | 'high-gloss';
  opacity: number;
  patternId?: string;
  patternScale?: number;
  patternOpacity?: number;
  polygonPoints?: { x: number; y: number }[];
  brushStrokes?: { x: number; y: number; radius: number }[];
  maskDataUrl?: string;
}

export interface ProjectSettings {
  brightness: number;
  contrast: number;
  feather: number;
  blendMode: 'multiply' | 'soft-light' | 'color' | 'overlay';
}

export interface Project {
  id: string;
  userId: string;
  projectName: string;
  roomType: string;
  originalImageUrl: string;
  previewImageUrl: string;
  wallSelections: WallSelection[];
  appliedColors: string[];
  appliedPatterns: string[];
  settings: ProjectSettings;
  createdAt: string;
  updatedAt: string;
}

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  rgb: string;
  category:
    | 'Warm Neutrals'
    | 'Cool Neutrals'
    | 'Whites & Creams'
    | 'Earthy Tones'
    | 'Blues'
    | 'Greens'
    | 'Pastels'
    | 'Bold Accents'
    | 'Modern Luxury';
  recommendedRooms: string[];
  availableFinishes: ('matte' | 'eggshell' | 'satin' | 'semi-gloss' | 'high-gloss')[];
  pairingHexes: string[];
  description: string;
  isActive: boolean;
}

export interface PatternPreset {
  id: string;
  name: string;
  category: 'Geometric' | 'Textures' | 'Floral' | 'Contemporary' | 'Luxury Paneling';
  description: string;
  svgPatternType: 'stripes' | 'dots' | 'herringbone' | 'chevron' | 'woodSlat' | 'limewash' | 'archArtDeco';
  scaleSettings: { min: number; max: number; default: number };
  isActive: boolean;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  projectId?: string;
  details?: string;
  timestamp: string;
}

export interface AnalyticsData {
  totalUsers: number;
  totalProjects: number;
  totalColors: number;
  totalPatterns: number;
  popularColors: { hex: string; name: string; count: number }[];
  roomDistribution: Record<string, number>;
  dailyProjectTrend: { day: string; count: number }[];
}

export interface RoomPreset {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  description: string;
  defaultMaskPoints: { x: number; y: number }[];
  secondaryMaskPoints?: { x: number; y: number }[];
}

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: 'preset-living',
    name: 'Modern Contemporary Living',
    category: 'Living Room',
    imageUrl: '/src/assets/images/room_living_modern_1792047952890.jpg',
    description: 'Generous blank feature drywall with warm oak flooring and soft window illumination.',
    defaultMaskPoints: [
      { x: 0.15, y: 0.12 },
      { x: 0.79, y: 0.12 },
      { x: 0.79, y: 0.68 },
      { x: 0.15, y: 0.68 },
    ],
    secondaryMaskPoints: [
      { x: 0.0, y: 0.08 },
      { x: 0.15, y: 0.12 },
      { x: 0.15, y: 0.68 },
      { x: 0.0, y: 0.65 },
    ],
  },
  {
    id: 'preset-bedroom',
    name: 'Minimalist Master Suite',
    category: 'Bedroom',
    imageUrl: '/src/assets/images/room_bedroom_minimal_1792047953302.jpg',
    description: 'Architectural plaster accent partition behind low-profile wooden bed.',
    defaultMaskPoints: [
      { x: 0.03, y: 0.03 },
      { x: 0.54, y: 0.15 },
      { x: 0.54, y: 0.83 },
      { x: 0.03, y: 0.83 },
    ],
  },
  {
    id: 'preset-kitchen',
    name: 'Nordic Dining & Kitchen',
    category: 'Kitchen',
    imageUrl: '/src/assets/images/room_kitchen_chic_1792047954742.jpg',
    description: 'Clean high ceiling perimeter walls framing marble and natural ash cabinetry.',
    defaultMaskPoints: [
      { x: 0.38, y: 0.02 },
      { x: 0.98, y: 0.08 },
      { x: 0.98, y: 0.62 },
      { x: 0.38, y: 0.56 },
    ],
  },
  {
    id: 'preset-studio',
    name: 'Japandi Studio Loft',
    category: 'Studio',
    imageUrl: '/src/assets/images/room_studio_loft_1792047955179.jpg',
    description: 'Double-height gallery wall bathed in serene diffused daylight.',
    defaultMaskPoints: [
      { x: 0.33, y: 0.04 },
      { x: 0.84, y: 0.08 },
      { x: 0.84, y: 0.68 },
      { x: 0.33, y: 0.68 },
    ],
  },
];
