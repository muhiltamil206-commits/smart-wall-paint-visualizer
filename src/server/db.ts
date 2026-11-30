/**
 * Persistent Database & Seed Data for Smart Wall Paint Visualizer
 * Provides full Mongoose-compatible schema definitions and in-memory persistence
 */

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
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
  // Canvas selection representation: points for polygon or mask layer data
  polygonPoints?: { x: number; y: number }[];
  brushStrokes?: { x: number; y: number; radius: number }[];
  maskDataUrl?: string;
}

export interface ProjectRecord {
  id: string;
  userId: string;
  projectName: string;
  roomType: string;
  originalImageUrl: string;
  previewImageUrl: string;
  wallSelections: WallSelection[];
  appliedColors: string[];
  appliedPatterns: string[];
  settings: {
    brightness: number;
    contrast: number;
    feather: number;
    blendMode: 'multiply' | 'soft-light' | 'color' | 'overlay';
  };
  createdAt: string;
  updatedAt: string;
}

export interface ColorRecord {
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

export interface PatternRecord {
  id: string;
  name: string;
  category: 'Geometric' | 'Textures' | 'Floral' | 'Contemporary' | 'Luxury Paneling';
  description: string;
  svgPatternType: 'stripes' | 'dots' | 'herringbone' | 'chevron' | 'woodSlat' | 'limewash' | 'archArtDeco';
  scaleSettings: { min: number; max: number; default: number };
  isActive: boolean;
}

export interface ActivityLogRecord {
  id: string;
  userId: string;
  userName: string;
  action: string;
  projectId?: string;
  details?: string;
  timestamp: string;
}

// 42 Curated High-End Architectural Paint Colors
export const INITIAL_COLORS: ColorRecord[] = [
  // Warm Neutrals
  {
    id: 'col-wn-01',
    name: 'Oatmeal Cashmere',
    hex: '#E3DAC9',
    rgb: 'rgb(227, 218, 201)',
    category: 'Warm Neutrals',
    recommendedRooms: ['Living Room', 'Bedroom', 'Hallway'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#A08C75', '#3A322C', '#F4F1EA'],
    description: 'A cozy, tactile beige with warm undertones that brings quiet tranquility.',
    isActive: true,
  },
  {
    id: 'col-wn-02',
    name: 'Toasted Almond',
    hex: '#D7C4B7',
    rgb: 'rgb(215, 196, 183)',
    category: 'Warm Neutrals',
    recommendedRooms: ['Bedroom', 'Dining Room'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#5E4A3F', '#FAF6F0', '#C3B091'],
    description: 'A gentle sandy taupe with velvety warmth that flatters ambient lighting.',
    isActive: true,
  },
  {
    id: 'col-wn-03',
    name: 'Travertine Dune',
    hex: '#CDBCA8',
    rgb: 'rgb(205, 188, 168)',
    category: 'Warm Neutrals',
    recommendedRooms: ['Living Room', 'Kitchen'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#4E4138', '#EAE3D2', '#8B7D70'],
    description: 'Architectural stone neutral with understated sophistication.',
    isActive: true,
  },
  {
    id: 'col-wn-04',
    name: 'Camel Suede',
    hex: '#B8977E',
    rgb: 'rgb(184, 151, 126)',
    category: 'Warm Neutrals',
    recommendedRooms: ['Living Room', 'Study'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#3A2F28', '#F5EEE6', '#7A6252'],
    description: 'Rich warm tan with depth and tactile luxury, reminiscent of bespoke tailoring.',
    isActive: true,
  },
  {
    id: 'col-wn-05',
    name: 'Pecan Glaze',
    hex: '#9C7A60',
    rgb: 'rgb(156, 122, 96)',
    category: 'Warm Neutrals',
    recommendedRooms: ['Dining Room', 'Den'],
    availableFinishes: ['matte', 'eggshell', 'satin', 'semi-gloss'],
    pairingHexes: ['#2F241E', '#DFD3C3', '#49392C'],
    description: 'Warm medium-brown with amber undertones for intimate, grounded spaces.',
    isActive: true,
  },

  // Cool Neutrals
  {
    id: 'col-cn-01',
    name: 'Limestone Fog',
    hex: '#D2D4D2',
    rgb: 'rgb(210, 212, 210)',
    category: 'Cool Neutrals',
    recommendedRooms: ['Kitchen', 'Bathroom', 'Studio'],
    availableFinishes: ['matte', 'eggshell', 'satin', 'semi-gloss'],
    pairingHexes: ['#2C302E', '#7F8782', '#FFFFFF'],
    description: 'A pale architectural grey with mineral clarity and clean light bounce.',
    isActive: true,
  },
  {
    id: 'col-cn-02',
    name: 'Concrete Loft',
    hex: '#A8ACAB',
    rgb: 'rgb(168, 172, 171)',
    category: 'Cool Neutrals',
    recommendedRooms: ['Living Room', 'Office'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#212529', '#E9ECEF', '#525856'],
    description: 'Industrial urban grey with balanced neutral undertones.',
    isActive: true,
  },
  {
    id: 'col-cn-03',
    name: 'Slate Whisper',
    hex: '#8C9294',
    rgb: 'rgb(140, 146, 148)',
    category: 'Cool Neutrals',
    recommendedRooms: ['Office', 'Studio', 'Hallway'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#2E3440', '#ECEFF4', '#5E676A'],
    description: 'Cool blue-grey reminiscent of Scandinavian autumn mornings.',
    isActive: true,
  },
  {
    id: 'col-cn-04',
    name: 'Cast Iron Grey',
    hex: '#51565B',
    rgb: 'rgb(81, 86, 91)',
    category: 'Cool Neutrals',
    recommendedRooms: ['Accent Wall', 'Powder Room', 'Study'],
    availableFinishes: ['matte', 'satin', 'semi-gloss'],
    pairingHexes: ['#E5E9F0', '#B48EAD', '#2E3440'],
    description: 'Deep mineral graphite with contemporary edge.',
    isActive: true,
  },
  {
    id: 'col-cn-05',
    name: 'Zinc Monolith',
    hex: '#373A3C',
    rgb: 'rgb(55, 58, 60)',
    category: 'Cool Neutrals',
    recommendedRooms: ['Theater', 'Modern Bedroom'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#FFFFFF', '#D8DEE9', '#88C0D0'],
    description: 'Moody charcoal that creates drama while highlighting lighter furnishings.',
    isActive: true,
  },

  // Whites & Creams
  {
    id: 'col-wc-01',
    name: 'Alabaster Studio',
    hex: '#F7F6F2',
    rgb: 'rgb(247, 246, 242)',
    category: 'Whites & Creams',
    recommendedRooms: ['All Rooms', 'Living Room', 'Kitchen'],
    availableFinishes: ['matte', 'eggshell', 'satin', 'semi-gloss', 'high-gloss'],
    pairingHexes: ['#2B2B2A', '#D5C7B6', '#697166'],
    description: 'The definitive gallery white with just enough warmth to avoid sterile glare.',
    isActive: true,
  },
  {
    id: 'col-wc-02',
    name: 'Chantilly Pearl',
    hex: '#FAF9F6',
    rgb: 'rgb(250, 249, 246)',
    category: 'Whites & Creams',
    recommendedRooms: ['Living Room', 'Ceiling', 'Trim'],
    availableFinishes: ['matte', 'eggshell', 'satin', 'semi-gloss', 'high-gloss'],
    pairingHexes: ['#333333', '#C5A880', '#556B2F'],
    description: 'Clean, luminous white that amplifies natural daylight.',
    isActive: true,
  },
  {
    id: 'col-wc-03',
    name: 'Warm Mascarpone',
    hex: '#F5EFEB',
    rgb: 'rgb(245, 239, 235)',
    category: 'Whites & Creams',
    recommendedRooms: ['Bedroom', 'Dining Room'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#4A3B32', '#C4B5A5', '#7D8C85'],
    description: 'Rich cream with subtle buttery undertones for welcoming living spaces.',
    isActive: true,
  },
  {
    id: 'col-wc-04',
    name: 'Linen Parchment',
    hex: '#EFE8DE',
    rgb: 'rgb(239, 232, 222)',
    category: 'Whites & Creams',
    recommendedRooms: ['Hallway', 'Living Room', 'Study'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#3D352E', '#9E8B76', '#59685B'],
    description: 'Organic unbleached linen neutral with timeless texture.',
    isActive: true,
  },
  {
    id: 'col-wc-05',
    name: 'Calacatta Vein',
    hex: '#EAE6E1',
    rgb: 'rgb(234, 230, 225)',
    category: 'Whites & Creams',
    recommendedRooms: ['Kitchen', 'Bathroom'],
    availableFinishes: ['matte', 'eggshell', 'satin', 'semi-gloss'],
    pairingHexes: ['#1C1D1F', '#A3998F', '#B38B59'],
    description: 'Fine marble undertones engineered to pair seamlessly with natural stone.',
    isActive: true,
  },

  // Earthy Tones
  {
    id: 'col-et-01',
    name: 'Terracotta Hearth',
    hex: '#B85D43',
    rgb: 'rgb(184, 93, 67)',
    category: 'Earthy Tones',
    recommendedRooms: ['Dining Room', 'Accent Wall', 'Kitchen'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#F7F3EE', '#4E5340', '#D6B48B'],
    description: 'Sun-baked Mediterranean terracotta that infuses lively warmth.',
    isActive: true,
  },
  {
    id: 'col-et-02',
    name: 'Sienna Clay',
    hex: '#A05C44',
    rgb: 'rgb(160, 92, 68)',
    category: 'Earthy Tones',
    recommendedRooms: ['Living Room', 'Accent Wall'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#F4ECE1', '#3B3A36', '#8C9B86'],
    description: 'Deep Tuscan clay bringing organic drama and grounding warmth.',
    isActive: true,
  },
  {
    id: 'col-et-03',
    name: 'Umber Ochre',
    hex: '#A2703F',
    rgb: 'rgb(162, 112, 63)',
    category: 'Earthy Tones',
    recommendedRooms: ['Library', 'Dining Room'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#282420', '#ECE2D0', '#566658'],
    description: 'Rich historic pigment with golden-brown honey depth.',
    isActive: true,
  },
  {
    id: 'col-et-04',
    name: 'Canyon Adobe',
    hex: '#C47B5A',
    rgb: 'rgb(196, 123, 90)',
    category: 'Earthy Tones',
    recommendedRooms: ['Bedroom', 'Living Room'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#FAF5F0', '#3E423A', '#8F9990'],
    description: 'Southwestern desert earth tone with soft pinkish terracotta undertones.',
    isActive: true,
  },
  {
    id: 'col-et-05',
    name: 'Smoked Truffle',
    hex: '#6B5448',
    rgb: 'rgb(107, 84, 72)',
    category: 'Earthy Tones',
    recommendedRooms: ['Study', 'Bedroom', 'Dining Room'],
    availableFinishes: ['matte', 'satin'],
    pairingHexes: ['#EADBC8', '#FAF6F0', '#B9936C'],
    description: 'Earthy espresso-cocoa that creates intimate cocoon-like sanctuaries.',
    isActive: true,
  },

  // Blues
  {
    id: 'col-bl-01',
    name: 'Midnight Regatta',
    hex: '#1B2A38',
    rgb: 'rgb(27, 42, 56)',
    category: 'Blues',
    recommendedRooms: ['Bedroom', 'Office', 'Accent Wall'],
    availableFinishes: ['matte', 'satin', 'high-gloss'],
    pairingHexes: ['#C5A880', '#FAF9F6', '#8797AF'],
    description: 'Authoritative deep nautical navy with subtle slate undertones.',
    isActive: true,
  },
  {
    id: 'col-bl-02',
    name: 'Nordic Fjord',
    hex: '#3D5A6C',
    rgb: 'rgb(61, 90, 108)',
    category: 'Blues',
    recommendedRooms: ['Living Room', 'Bathroom', 'Bedroom'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#EAEBED', '#C9A66B', '#1E2D38'],
    description: 'A muted oceanic blue-grey capturing the still waters of deep fjords.',
    isActive: true,
  },
  {
    id: 'col-bl-03',
    name: 'Aegean Dusk',
    hex: '#2B4C5F',
    rgb: 'rgb(43, 76, 95)',
    category: 'Blues',
    recommendedRooms: ['Bathroom', 'Kitchen Accent'],
    availableFinishes: ['matte', 'satin', 'semi-gloss'],
    pairingHexes: ['#FFFFFF', '#D1C2A5', '#7F9BB0'],
    description: 'Rich Mediterranean sea blue balanced with calm grey notes.',
    isActive: true,
  },
  {
    id: 'col-bl-04',
    name: 'Morning Mist Blue',
    hex: '#A4B5BF',
    rgb: 'rgb(164, 181, 191)',
    category: 'Blues',
    recommendedRooms: ['Nursery', 'Bedroom', 'Bathroom'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#2F3E46', '#F8F9FA', '#C4B59D'],
    description: 'Serene, airy coastal blue that expands smaller rooms with light.',
    isActive: true,
  },
  {
    id: 'col-bl-05',
    name: 'Indigo Velvet',
    hex: '#181E2F',
    rgb: 'rgb(24, 30, 47)',
    category: 'Blues',
    recommendedRooms: ['Dining Room', 'Powder Room', 'Study'],
    availableFinishes: ['matte', 'high-gloss'],
    pairingHexes: ['#D4AF37', '#F5F5F7', '#607274'],
    description: 'Bespoke deep indigo with celestial depth and royal pedigree.',
    isActive: true,
  },

  // Greens
  {
    id: 'col-gr-01',
    name: 'Eucalyptus Sage',
    hex: '#8D9B87',
    rgb: 'rgb(141, 155, 135)',
    category: 'Greens',
    recommendedRooms: ['Living Room', 'Bedroom', 'Kitchen'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#F5F4EE', '#4A3B32', '#C6BAAB'],
    description: 'Calming botanical green with silvered undertones inspired by dry Australian leaves.',
    isActive: true,
  },
  {
    id: 'col-gr-02',
    name: 'Olive Grove',
    hex: '#5A6349',
    rgb: 'rgb(90, 99, 73)',
    category: 'Greens',
    recommendedRooms: ['Dining Room', 'Kitchen', 'Accent Wall'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#EFE7DA', '#23251E', '#C29B38'],
    description: 'Sophisticated olive with rustic Italian character.',
    isActive: true,
  },
  {
    id: 'col-gr-03',
    name: 'Forest Canopy',
    hex: '#2B3D2F',
    rgb: 'rgb(43, 61, 47)',
    category: 'Greens',
    recommendedRooms: ['Study', 'Bedroom', 'Entryway'],
    availableFinishes: ['matte', 'satin', 'high-gloss'],
    pairingHexes: ['#E7DEC8', '#B37D4E', '#161F18'],
    description: 'Deep woodland pine that anchors traditional and modern interiors alike.',
    isActive: true,
  },
  {
    id: 'col-gr-04',
    name: 'Celadon Glaze',
    hex: '#B2BEB5',
    rgb: 'rgb(178, 190, 181)',
    category: 'Greens',
    recommendedRooms: ['Bathroom', 'Bedroom', 'Sunroom'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#3A403B', '#FAF9F6', '#D6C0B3'],
    description: 'Whisper-soft antique ceramic green with pale jade luminescence.',
    isActive: true,
  },
  {
    id: 'col-gr-05',
    name: 'Moss Stucco',
    hex: '#6F7762',
    rgb: 'rgb(111, 119, 98)',
    category: 'Greens',
    recommendedRooms: ['Living Room', 'Office'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#FAF6F0', '#34382D', '#D9A74A'],
    description: 'Velvety herb green that harmonizes effortlessly with raw wood and linen.',
    isActive: true,
  },

  // Pastels
  {
    id: 'col-pa-01',
    name: 'Rose Quartz Dust',
    hex: '#E6D3CE',
    rgb: 'rgb(230, 211, 206)',
    category: 'Pastels',
    recommendedRooms: ['Bedroom', 'Nursery', 'Powder Room'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#594D48', '#FAF6F4', '#B39282'],
    description: 'Subtle blush with warm grey grounding; never sugary or overly pink.',
    isActive: true,
  },
  {
    id: 'col-pa-02',
    name: 'Lavender Dusk',
    hex: '#D1CAD8',
    rgb: 'rgb(209, 202, 216)',
    category: 'Pastels',
    recommendedRooms: ['Bedroom', 'Dressing Room'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#443E4E', '#F7F6F9', '#9C8EB9'],
    description: 'Muted French lilac with smoky undertones for meditative comfort.',
    isActive: true,
  },
  {
    id: 'col-pa-03',
    name: 'Buttercup Cream',
    hex: '#F4E8C1',
    rgb: 'rgb(244, 232, 193)',
    category: 'Pastels',
    recommendedRooms: ['Kitchen', 'Breakfast Nook'],
    availableFinishes: ['matte', 'eggshell', 'satin'],
    pairingHexes: ['#4A4232', '#6B7A6A', '#FFFDF8'],
    description: 'Gentle morning yellow reminiscent of fresh countryside churned butter.',
    isActive: true,
  },
  {
    id: 'col-pa-04',
    name: 'Seafoam Chiffon',
    hex: '#C9DDD5',
    rgb: 'rgb(201, 221, 213)',
    category: 'Pastels',
    recommendedRooms: ['Bathroom', 'Children Room'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#3B4E45', '#FAFDFB', '#B89B72'],
    description: 'Ultra-light aqua with breezy coastal radiance.',
    isActive: true,
  },

  // Bold Accents
  {
    id: 'col-ba-01',
    name: 'Burgundy Grandeur',
    hex: '#641C2B',
    rgb: 'rgb(100, 28, 43)',
    category: 'Bold Accents',
    recommendedRooms: ['Dining Room', 'Library', 'Accent Wall'],
    availableFinishes: ['matte', 'satin', 'high-gloss'],
    pairingHexes: ['#EAD8C0', '#D4AF37', '#1E0E12'],
    description: 'Regal vintage red wine with dramatic depth and high-contrast impact.',
    isActive: true,
  },
  {
    id: 'col-ba-02',
    name: 'Mustard Velvet',
    hex: '#C88A2C',
    rgb: 'rgb(200, 138, 44)',


    category: 'Bold Accents',
    recommendedRooms: ['Accent Wall', 'Living Room', 'Entryway'],
    availableFinishes: ['matte', 'satin'],
    pairingHexes: ['#232B2B', '#F5EBE6', '#4A5568'],
    description: 'Warm mid-century ochre gold that commands attention.',
    isActive: true,
  },
  {
    id: 'col-ba-03',
    name: 'Aubergine Royal',
    hex: '#43263B',
    rgb: 'rgb(67, 38, 59)',
    category: 'Bold Accents',
    recommendedRooms: ['Powder Room', 'Primary Bedroom'],
    availableFinishes: ['matte', 'high-gloss'],
    pairingHexes: ['#E3DAC9', '#D4AF37', '#251521'],
    description: 'Intriguing deep plum-black that shifts under varying daylight.',
    isActive: true,
  },
  {
    id: 'col-ba-04',
    name: 'Burnt Persimmon',
    hex: '#C04A26',
    rgb: 'rgb(192, 74, 38)',
    category: 'Bold Accents',
    recommendedRooms: ['Accent Wall', 'Dining Room'],
    availableFinishes: ['matte', 'satin'],
    pairingHexes: ['#FAF6F0', '#2E383F', '#D8C3A5'],
    description: 'Energizing artisan ceramic orange with smoldering paprika tones.',
    isActive: true,
  },

  // Modern Luxury
  {
    id: 'col-ml-01',
    name: 'Caviar Noir',
    hex: '#191817',
    rgb: 'rgb(25, 24, 23)',
    category: 'Modern Luxury',
    recommendedRooms: ['Accent Wall', 'Cinema Room', 'Modern Master Suite'],
    availableFinishes: ['matte', 'high-gloss'],
    pairingHexes: ['#E6D8B8', '#9B8B7C', '#FAFAFA'],
    description: 'Ultra-refined charcoal-black without harsh blue reflections, giving gallery prestige.',
    isActive: true,
  },
  {
    id: 'col-ml-02',
    name: 'Champagne Flute',
    hex: '#EADBC8',
    rgb: 'rgb(234, 219, 200)',
    category: 'Modern Luxury',
    recommendedRooms: ['Living Room', 'Dining Room', 'Penthouse Suite'],
    availableFinishes: ['matte', 'satin', 'semi-gloss'],
    pairingHexes: ['#3A3027', '#C8B097', '#736055'],
    description: 'Glistening warm metallic-neutral reminiscent of vintage crystal and fine silk.',
    isActive: true,
  },
  {
    id: 'col-ml-03',
    name: 'Venetian Plaster Greige',
    hex: '#C5BCB1',
    rgb: 'rgb(197, 188, 177)',
    category: 'Modern Luxury',
    recommendedRooms: ['Open Concept', 'Living Room', 'Gallery'],
    availableFinishes: ['matte', 'eggshell'],
    pairingHexes: ['#282624', '#F4F0E8', '#8A7F73'],
    description: 'The definitive architectural greige seen in Milanese modern luxury villas.',
    isActive: true,
  },
  {
    id: 'col-ml-04',
    name: 'Brushed Bronze Patina',
    hex: '#7D6A58',
    rgb: 'rgb(125, 106, 88)',
    category: 'Modern Luxury',
    recommendedRooms: ['Executive Office', 'Lounge'],
    availableFinishes: ['matte', 'satin'],
    pairingHexes: ['#EFEBE4', '#211C18', '#B89B72'],
    description: 'Subdued metallic luster that pairs gorgeously with smoked glass and dark walnut.',
    isActive: true,
  },
  {
    id: 'col-ml-05',
    name: 'Imperial Emerald',
    hex: '#123524',
    rgb: 'rgb(18, 53, 36)',
    category: 'Modern Luxury',
    recommendedRooms: ['Private Study', 'Bespoke Bar', 'Accent Wall'],
    availableFinishes: ['matte', 'high-gloss'],
    pairingHexes: ['#DFD0B8', '#A27B5C', '#0E1712'],
    description: 'Precious jewel-tone green with opulent depth and quiet power.',
    isActive: true,
  },
];

// Patterns and Wallpapers
export const INITIAL_PATTERNS: PatternRecord[] = [
  {
    id: 'pat-01',
    name: 'Minimalist Fluted Oak Slats',
    category: 'Luxury Paneling',
    description: 'Vertical architectural wood battens creating acoustic rhythm and vertical height.',
    svgPatternType: 'woodSlat',
    scaleSettings: { min: 0.5, max: 2.5, default: 1.0 },
    isActive: true,
  },
  {
    id: 'pat-02',
    name: 'Heritage Herringbone',
    category: 'Geometric',
    description: 'Classic European chevron parquet pattern with refined interlocking diagonals.',
    svgPatternType: 'herringbone',
    scaleSettings: { min: 0.6, max: 2.0, default: 1.0 },
    isActive: true,
  },
  {
    id: 'pat-03',
    name: 'Artisan Limewash Texture',
    category: 'Textures',
    description: 'Organic brushed mineral movement mimicking hand-troweled Mediterranean plaster.',
    svgPatternType: 'limewash',
    scaleSettings: { min: 0.7, max: 3.0, default: 1.2 },
    isActive: true,
  },
  {
    id: 'pat-04',
    name: 'Modernist Chevron Lines',
    category: 'Geometric',
    description: 'Crisp geometric angles creating dynamic contemporary focus.',
    svgPatternType: 'chevron',
    scaleSettings: { min: 0.5, max: 2.0, default: 1.0 },
    isActive: true,
  },
  {
    id: 'pat-05',
    name: 'Art Deco Archway',
    category: 'Contemporary',
    description: 'Repetitive curvilinear arches reminiscent of 1930s Parisian salon walls.',
    svgPatternType: 'archArtDeco',
    scaleSettings: { min: 0.8, max: 2.5, default: 1.0 },
    isActive: true,
  },
];

// In-Memory Database store with seed records
class DatabaseStore {
  users: Map<string, UserRecord> = new Map();
  colors: Map<string, ColorRecord> = new Map();
  patterns: Map<string, PatternRecord> = new Map();
  projects: Map<string, ProjectRecord> = new Map();
  activityLogs: ActivityLogRecord[] = [];

  constructor() {
    this.seed();
  }

  private seed() {
    // Admin user (password: admin123)
    this.users.set('user-admin', {
      id: 'user-admin',
      name: 'Eleanor Vance (Architect)',
      email: 'admin@smartpaint.com',
      passwordHash: 'e6c279f622c7f3114e927da8109926e73de40b375ac2eec613b5b7d442d4efda', // admin123
      role: 'admin',
      favoriteColors: ['col-wn-01', 'col-ml-01', 'col-gr-01'],
      createdAt: '2026-01-10T08:00:00.000Z',
    });

    // Demo user (password: password123)
    this.users.set('user-demo', {
      id: 'user-demo',
      name: 'Julian Mercer',
      email: 'demo@smartpaint.com',
      passwordHash: 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', // password123
      role: 'user',
      favoriteColors: ['col-wn-01', 'col-et-01', 'col-bl-02'],
      createdAt: '2026-02-01T10:00:00.000Z',
    });

    // Seed colors
    INITIAL_COLORS.forEach((col) => this.colors.set(col.id, { ...col }));

    // Seed patterns
    INITIAL_PATTERNS.forEach((pat) => this.patterns.set(pat.id, { ...pat }));

    // Seed sample projects
    this.projects.set('proj-01', {
      id: 'proj-01',
      userId: 'user-demo',
      projectName: 'Nordic Sunlit Living Room',
      roomType: 'Living Room',
      originalImageUrl: '/src/assets/images/room_living_modern_1792047952890.jpg',
      previewImageUrl: '/src/assets/images/room_living_modern_1792047952890.jpg',
      wallSelections: [
        {
          id: 'wall-1',
          name: 'Main Feature Wall',
          colorHex: '#8D9B87', // Eucalyptus Sage
          finish: 'matte',
          opacity: 0.82,
          polygonPoints: [
            { x: 0.15, y: 0.12 },
            { x: 0.78, y: 0.12 },
            { x: 0.78, y: 0.68 },
            { x: 0.15, y: 0.68 },
          ],
        },
      ],
      appliedColors: ['#8D9B87'],
      appliedPatterns: [],
      settings: {
        brightness: 1.02,
        contrast: 1.05,
        feather: 6,
        blendMode: 'multiply',
      },
      createdAt: '2026-03-12T14:20:00.000Z',
      updatedAt: '2026-03-14T09:15:00.000Z',
    });

    this.projects.set('proj-02', {
      id: 'proj-02',
      userId: 'user-demo',
      projectName: 'Minimalist Wabi-Sabi Suite',
      roomType: 'Bedroom',
      originalImageUrl: '/src/assets/images/room_bedroom_minimal_1792047953302.jpg',
      previewImageUrl: '/src/assets/images/room_bedroom_minimal_1792047953302.jpg',
      wallSelections: [
        {
          id: 'wall-2',
          name: 'Bed Headboard Wall',
          colorHex: '#CDBCA8', // Travertine Dune
          finish: 'matte',
          opacity: 0.78,
          patternId: 'pat-03', // Limewash
          patternScale: 1.2,
          patternOpacity: 0.35,
          polygonPoints: [
            { x: 0.08, y: 0.05 },
            { x: 0.54, y: 0.15 },
            { x: 0.54, y: 0.82 },
            { x: 0.08, y: 0.82 },
          ],
        },
      ],
      appliedColors: ['#CDBCA8'],
      appliedPatterns: ['pat-03'],
      settings: {
        brightness: 1.0,
        contrast: 1.0,
        feather: 8,
        blendMode: 'soft-light',
      },
      createdAt: '2026-03-18T16:00:00.000Z',
      updatedAt: '2026-03-19T11:40:00.000Z',
    });

    // Seed activity logs
    this.activityLogs = [
      {
        id: 'log-01',
        userId: 'user-demo',
        userName: 'Julian Mercer',
        action: 'Created Project',
        projectId: 'proj-01',
        details: 'Uploaded living room photo and masked Main Feature Wall with Eucalyptus Sage.',
        timestamp: '2026-03-12T14:20:00.000Z',
      },
      {
        id: 'log-02',
        userId: 'user-demo',
        userName: 'Julian Mercer',
        action: 'Applied Finish',
        projectId: 'proj-01',
        details: 'Configured matte interior finish with 82% shadow blend.',
        timestamp: '2026-03-14T09:15:00.000Z',
      },
      {
        id: 'log-03',
        userId: 'user-demo',
        userName: 'Julian Mercer',
        action: 'Exported High-Res PNG',
        projectId: 'proj-01',
        details: 'Downloaded 4K design preview for client presentation.',
        timestamp: '2026-03-14T09:30:00.000Z',
      },
      {
        id: 'log-04',
        userId: 'user-admin',
        userName: 'Eleanor Vance',
        action: 'Added Paint Swatch',
        details: 'Published new luxury architectural color: Venetian Plaster Greige (#C5BCB1).',
        timestamp: '2026-03-15T11:00:00.000Z',
      },
    ];
  }
}

export const db = new DatabaseStore();
