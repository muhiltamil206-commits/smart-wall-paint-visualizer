import React from 'react';
import { ArrowRight, Palette, Layers, Sparkles } from 'lucide-react';
import { ColorSwatch } from '../../types';

interface DesignGalleryProps {
  colors: ColorSwatch[];
  onApplyConcept: (imageUrl: string, roomName: string, colorHex: string, patternId?: string) => void;
}

const GALLERY_CONCEPTS = [
  {
    id: 'concept-1',
    title: 'Scandinavian Earth & Oak',
    roomName: 'Nordic Sunlit Living Room',
    imageUrl: '/src/assets/images/room_living_modern_1792047952890.jpg',
    category: 'Contemporary Minimal',
    colorHex: '#8D9B87', // Eucalyptus Sage
    colorName: 'Eucalyptus Sage',
    finish: 'matte',
    description: 'Soft herbal green paired with natural light oak and linen textures creates effortless organic tranquility.',
    secondaryColorHex: '#E3DAC9',
    secondaryColorName: 'Oatmeal Cashmere',
  },
  {
    id: 'concept-2',
    title: 'Wabi-Sabi Plaster Sanctuary',
    roomName: 'Minimalist Master Suite',
    imageUrl: '/src/assets/images/room_bedroom_minimal_1792047953302.jpg',
    category: 'Serene Bedroom',
    colorHex: '#CDBCA8', // Travertine Dune
    colorName: 'Travertine Dune',
    finish: 'matte',
    description: 'Raw hand-troweled lime wash tones evoke ancient stone quarries and peaceful contemplative stillness.',
    secondaryColorHex: '#6B5448',
    secondaryColorName: 'Smoked Truffle',
  },
  {
    id: 'concept-3',
    title: 'Modernist Culinary Gallery',
    roomName: 'Nordic Dining & Kitchen',
    imageUrl: '/src/assets/images/room_kitchen_chic_1792047954742.jpg',
    category: 'Architectural Kitchen',
    colorHex: '#F7F6F2', // Alabaster Studio
    colorName: 'Alabaster Studio',
    finish: 'eggshell',
    description: 'Pristine luminous gallery white accentuating marble kitchen veining and clean architectural woodwork.',
    secondaryColorHex: '#5A6349',
    secondaryColorName: 'Olive Grove',
  },
  {
    id: 'concept-4',
    title: 'Japandi Vertical Height',
    roomName: 'Japandi Studio Loft',
    imageUrl: '/src/assets/images/room_studio_loft_1792047955179.jpg',
    category: 'Urban Loft',
    colorHex: '#3D5A6C', // Nordic Fjord
    colorName: 'Nordic Fjord',
    finish: 'satin',
    description: 'Deep oceanic blue-grey on the double-height accent wall balances soaring ceilings with grounded intimacy.',
    secondaryColorHex: '#FAF9F6',
    secondaryColorName: 'Chantilly Pearl',
  },
];

export const DesignGallery: React.FC<DesignGalleryProps> = ({ onApplyConcept }) => {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 w-full">
      <div className="mb-8">
        <div className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1">
          Curated Inspirations
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-100">
          Interior Design Concepts
        </h1>
        <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-xl">
          Harmonious color combinations curated by interior architects, ready to launch directly into the visualizer.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {GALLERY_CONCEPTS.map((concept) => (
          <div
            key={concept.id}
            className="group rounded-2xl border border-stone-800 bg-stone-900/60 hover:border-amber-400/60 transition-all overflow-hidden flex flex-col justify-between"
          >
            <div>
              {/* Image Preview */}
              <div className="relative aspect-16/10 bg-stone-950 overflow-hidden">
                <img
                  src={concept.imageUrl}
                  alt={concept.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-stone-950/85 text-[11px] font-medium text-stone-300 backdrop-blur-sm">
                  {concept.category}
                </div>
              </div>

              {/* Body */}
              <div className="p-6">
                <h3 className="text-base font-semibold text-stone-100 group-hover:text-amber-300 transition-colors">
                  {concept.title}
                </h3>
                <p className="text-xs text-stone-400 mt-2 leading-relaxed">
                  {concept.description}
                </p>

                {/* Color Palette Swatches */}
                <div className="flex items-center gap-4 mt-5 p-3 rounded-xl bg-stone-950/60 border border-stone-800">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-lg border border-stone-700 shadow-sm shrink-0"
                      style={{ backgroundColor: concept.colorHex }}
                    />
                    <div>
                      <div className="text-xs font-semibold text-stone-200">{concept.colorName}</div>
                      <div className="text-[10px] text-stone-500 font-mono">Primary Wall ({concept.colorHex})</div>
                    </div>
                  </div>

                  <div className="h-6 w-px bg-stone-800" />

                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-lg border border-stone-700 shadow-sm shrink-0"
                      style={{ backgroundColor: concept.secondaryColorHex }}
                    />
                    <div>
                      <div className="text-xs font-semibold text-stone-200">{concept.secondaryColorName}</div>
                      <div className="text-[10px] text-stone-500 font-mono">Accent ({concept.secondaryColorHex})</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Launch Action */}
            <div className="p-6 pt-0">
              <button
                onClick={() =>
                  onApplyConcept(concept.imageUrl, concept.roomName, concept.colorHex)
                }
                className="w-full flex items-center justify-center gap-2 py-3 bg-stone-800 hover:bg-amber-400 hover:text-stone-950 text-stone-200 font-semibold text-xs rounded-xl transition-all cursor-pointer shadow-sm group-hover:border-amber-400"
              >
                <span>Paint This Concept in Visualizer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
