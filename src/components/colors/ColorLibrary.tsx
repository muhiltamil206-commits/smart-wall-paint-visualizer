import React, { useState, useMemo } from 'react';
import { Search, Heart, SlidersHorizontal, Check, ArrowRight, Sparkles, Box } from 'lucide-react';
import { ColorSwatch } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface ColorLibraryProps {
  colors: ColorSwatch[];
  selectedColor: ColorSwatch;
  onSelectColor: (color: ColorSwatch) => void;
  onOpenVisualizerWithColor: (color: ColorSwatch) => void;
  onOpen3DWithColor: (color: ColorSwatch) => void;
}

const CATEGORIES = [
  'All',
  'Warm Neutrals',
  'Cool Neutrals',
  'Whites & Creams',
  'Earthy Tones',
  'Blues',
  'Greens',
  'Pastels',
  'Bold Accents',
  'Modern Luxury',
];

export const ColorLibrary: React.FC<ColorLibraryProps> = ({
  colors,
  selectedColor,
  onSelectColor,
  onOpenVisualizerWithColor,
  onOpen3DWithColor,
}) => {
  const { user, toggleFavorite } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [activeDetailColor, setActiveDetailColor] = useState<ColorSwatch>(selectedColor);

  const favoriteIds = user?.favoriteColors || [];

  const filteredColors = useMemo(() => {
    return colors.filter((c) => {
      // Search
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.hex.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.category.toLowerCase().includes(searchQuery.toLowerCase());

      // Category
      const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;

      // Favorites
      const matchesFavorite = !onlyFavorites || favoriteIds.includes(c.id);

      return matchesSearch && matchesCategory && matchesFavorite;
    });
  }, [colors, searchQuery, selectedCategory, onlyFavorites, favoriteIds]);

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5">
            Architectural Pigment Index
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-100">
            Paint Colour Library
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-xl">
            Explore 42 curated architectural swatches formulated for realistic room lighting and spatial depth.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search color name or #HEX..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-stone-900 border border-stone-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-stone-200 placeholder:text-stone-500 focus:outline-none focus:border-amber-400/80 transition-colors"
          />
        </div>
      </div>

      {/* Category Filter Bar (Functional segmented buttons conforming to frontend constitution) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 border-b border-stone-800/80">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              selectedCategory === cat
                ? 'bg-stone-100 text-stone-950 font-semibold shadow-sm'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
            }`}
          >
            {cat}
          </button>
        ))}

        <div className="h-4 w-px bg-stone-800 shrink-0 mx-1" />

        <button
          onClick={() => setOnlyFavorites(!onlyFavorites)}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
            onlyFavorites
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-rose-400 text-rose-400' : ''}`} />
          <span>Saved ({favoriteIds.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Colors Swatches Grid */}
        <div className="lg:col-span-8">
          <div className="text-xs text-stone-500 mb-3 tabular-nums">
            Showing {filteredColors.length} of {colors.length} pigments
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredColors.map((col) => {
              const isFav = favoriteIds.includes(col.id);
              const isSelected = activeDetailColor.id === col.id;

              return (
                <div
                  key={col.id}
                  onClick={() => {
                    setActiveDetailColor(col);
                    onSelectColor(col);
                  }}
                  className={`group relative rounded-2xl border p-3 flex flex-col justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-stone-900 border-amber-400 shadow-md ring-1 ring-amber-400/50'
                      : 'bg-stone-900/60 border-stone-800 hover:border-stone-700 hover:bg-stone-900/90'
                  }`}
                >
                  <div>
                    {/* Color Swatch Surface */}
                    <div
                      className="w-full aspect-16/10 rounded-xl border border-black/20 shadow-inner relative overflow-hidden mb-3"
                      style={{ backgroundColor: col.hex }}
                    >
                      {/* Favorite Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(col.id);
                        }}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition-transform active:scale-90 cursor-pointer"
                        title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-400 text-rose-400' : ''}`} />
                      </button>
                    </div>

                    <h3 className="text-xs font-semibold text-stone-100 group-hover:text-amber-300 transition-colors truncate">
                      {col.name}
                    </h3>
                    <div className="flex items-center justify-between text-[11px] text-stone-400 font-mono mt-0.5">
                      <span>{col.hex}</span>
                      <span className="text-stone-500">{col.category.split(' ')[0]}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-stone-800/80 flex items-center justify-between text-[11px] text-stone-500">
                    <span className="truncate">{col.recommendedRooms[0]}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredColors.length === 0 && (
            <div className="p-12 text-center rounded-2xl border border-stone-800 bg-stone-900/30">
              <p className="text-sm text-stone-400">No paint colours matched your search or filter.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setOnlyFavorites(false);
                }}
                className="mt-3 text-xs text-amber-400 hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Selected Color Detail Panel */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-stone-800 bg-stone-900/90 p-6 flex flex-col space-y-6">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-1">
                Pigment Specification
              </div>
              <h2 className="text-xl font-display font-bold text-stone-100">
                {activeDetailColor.name}
              </h2>
              <div className="text-xs text-stone-400 mt-1">{activeDetailColor.category}</div>
            </div>

            {/* Giant Swatch Sample */}
            <div
              className="w-full h-36 rounded-2xl shadow-inner border border-stone-700/60 relative overflow-hidden"
              style={{ backgroundColor: activeDetailColor.hex }}
            >
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-mono text-white/90 bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                <span>{activeDetailColor.hex}</span>
                <span>{activeDetailColor.rgb}</span>
              </div>
            </div>

            {/* Architectural Description */}
            <p className="text-xs text-stone-300 leading-relaxed">
              {activeDetailColor.description}
            </p>

            {/* Recommended Rooms */}
            <div>
              <div className="text-xs text-stone-400 font-medium mb-2">Recommended Spatial Use:</div>
              <div className="flex flex-wrap gap-2 text-xs text-stone-300">
                {activeDetailColor.recommendedRooms.map((r, i) => (
                  <span key={r} className="text-stone-300 font-medium">
                    {r}
                    {i < activeDetailColor.recommendedRooms.length - 1 ? ' · ' : ''}
                  </span>
                ))}
              </div>
            </div>

            {/* Finish Compatibility */}
            <div>
              <div className="text-xs text-stone-400 font-medium mb-2">Available Finishes:</div>
              <div className="flex flex-wrap gap-1.5">
                {activeDetailColor.availableFinishes.map((f) => (
                  <span
                    key={f}
                    className="px-2.5 py-1 text-[11px] capitalize rounded-md bg-stone-800 text-stone-300 border border-stone-700/80"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>

            {/* Harmonious Color Combination Suggestions */}
            {activeDetailColor.pairingHexes && activeDetailColor.pairingHexes.length > 0 && (
              <div className="pt-2 border-t border-stone-800">
                <div className="text-xs text-stone-400 font-medium mb-2">
                  Harmonious Palette Suggestions:
                </div>
                <div className="flex items-center gap-2">
                  {activeDetailColor.pairingHexes.map((hex) => {
                    const match = colors.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
                    return (
                      <button
                        key={hex}
                        onClick={() => match && setActiveDetailColor(match)}
                        className="group flex items-center gap-1.5 p-1.5 rounded-lg border border-stone-800 bg-stone-950 hover:border-amber-400 transition-colors cursor-pointer"
                        title={match ? match.name : hex}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-stone-700 shrink-0"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="text-[10px] font-mono text-stone-400 group-hover:text-stone-200">
                          {match ? match.name.split(' ')[0] : hex}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 border-t border-stone-800 space-y-2.5">
              <button
                onClick={() => onOpenVisualizerWithColor(activeDetailColor)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-xs rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                <span>Apply to Photo Visualizer</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpen3DWithColor(activeDetailColor)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-xs rounded-xl border border-stone-700 transition-colors cursor-pointer"
              >
                <Box className="w-3.5 h-3.5 text-amber-400" />
                <span>Test in 3D Room Studio</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
