import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Paintbrush,
  Eraser,
  PenTool,
  RotateCcw,
  RotateCw,
  Eye,
  EyeOff,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Save,
  Check,
  SplitSquareVertical,
  Sliders,
  Sparkles,
  Layers,
  ChevronRight,
  Info,
} from 'lucide-react';
import { ColorSwatch, PatternPreset, WallSelection, ProjectSettings } from '../../types';

interface WallSelectionEditorProps {
  imageUrl: string;
  roomName: string;
  selectedColor: ColorSwatch;
  availableColors: ColorSwatch[];
  availablePatterns: PatternPreset[];
  onSaveProject: (data: {
    wallSelections: WallSelection[];
    appliedColors: string[];
    settings: ProjectSettings;
    previewImageUrl: string;
  }) => Promise<void>;
  initialWallSelections?: WallSelection[];
  initialSettings?: ProjectSettings;
}

type ToolMode = 'brush' | 'polygon' | 'eraser' | 'pan';

export const WallSelectionEditor: React.FC<WallSelectionEditorProps> = ({
  imageUrl,
  roomName,
  selectedColor,
  availableColors,
  availablePatterns,
  onSaveProject,
  initialWallSelections,
  initialSettings,
}) => {
  // Canvases
  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Tools & Settings
  const [tool, setTool] = useState<ToolMode>('polygon');
  const [brushSize, setBrushSize] = useState(32);
  const [activeWallIndex, setActiveWallIndex] = useState(0);
  const [showMaskOverlay, setShowMaskOverlay] = useState(true);
  const [isComparing, setIsComparing] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50); // 0% to 100%
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [polygonPoints, setPolygonPoints] = useState<{ x: number; y: number }[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Multi-Wall Selections State
  const [walls, setWalls] = useState<WallSelection[]>(() => {
    if (initialWallSelections && initialWallSelections.length > 0) {
      return initialWallSelections;
    }
    return [
      {
        id: 'wall-1',
        name: 'Main Wall',
        colorHex: selectedColor.hex,
        finish: 'matte',
        opacity: 0.82,
      },
      {
        id: 'wall-2',
        name: 'Accent Wall',
        colorHex: '#CDBCA8',
        finish: 'satin',
        opacity: 0.8,
      },
    ];
  });

  // Settings
  const [settings, setSettings] = useState<ProjectSettings>(() => {
    return (
      initialSettings || {
        brightness: 1.0,
        contrast: 1.0,
        feather: 6,
        blendMode: 'multiply',
      }
    );
  });

  // Undo / Redo History
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Image source element
  const imageElementRef = useRef<HTMLImageElement | null>(null);

  // Load and draw base image onto canvas
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      imageElementRef.current = img;

      const baseCanvas = baseCanvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      const displayCanvas = displayCanvasRef.current;
      if (!baseCanvas || !maskCanvas || !displayCanvas) return;

      baseCanvas.width = img.width;
      baseCanvas.height = img.height;
      maskCanvas.width = img.width;
      maskCanvas.height = img.height;
      displayCanvas.width = img.width;
      displayCanvas.height = img.height;

      const baseCtx = baseCanvas.getContext('2d')!;
      baseCtx.drawImage(img, 0, 0);

      // If initial polygon points exist for wall 1, draw default mask
      const maskCtx = maskCanvas.getContext('2d')!;
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);

      // If current wall has points or preset
      const currentWall = walls[activeWallIndex];
      if (currentWall && currentWall.polygonPoints && currentWall.polygonPoints.length >= 3) {
        maskCtx.fillStyle = '#ffffff';
        maskCtx.beginPath();
        currentWall.polygonPoints.forEach((pt, i) => {
          const px = pt.x * img.width;
          const py = pt.y * img.height;
          if (i === 0) maskCtx.moveTo(px, py);
          else maskCtx.lineTo(px, py);
        });
        maskCtx.closePath();
        maskCtx.fill();
      }

      // Save initial history
      const initialData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
      setHistory([initialData]);
      setHistoryIndex(0);

      renderDisplay();
    };
  }, [imageUrl]);

  // Main Render pipeline: Blends paint & patterns realistically onto original image
  const renderDisplay = useCallback(() => {
    const baseCanvas = baseCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    const displayCanvas = displayCanvasRef.current;
    if (!baseCanvas || !maskCanvas || !displayCanvas) return;

    const width = displayCanvas.width;
    const height = displayCanvas.height;
    const ctx = displayCanvas.getContext('2d')!;

    // 1. Draw base photo
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(baseCanvas, 0, 0);

    const activeWall = walls[activeWallIndex];
    if (!activeWall) return;

    // 2. Offscreen Paint Buffer
    const paintCanvas = document.createElement('canvas');
    paintCanvas.width = width;
    paintCanvas.height = height;
    const pCtx = paintCanvas.getContext('2d')!;

    // Draw the paint color
    pCtx.fillStyle = activeWall.colorHex;
    pCtx.fillRect(0, 0, width, height);

    // If Pattern overlay is enabled
    if (activeWall.patternId) {
      const pattern = availablePatterns.find((p) => p.id === activeWall.patternId);
      if (pattern) {
        const patternScale = (activeWall.patternScale || 1.0) * 40;
        const patCanvas = document.createElement('canvas');
        patCanvas.width = patternScale;
        patCanvas.height = patternScale;
        const patCtx = patCanvas.getContext('2d')!;

        patCtx.strokeStyle = 'rgba(0,0,0,0.18)';
        patCtx.lineWidth = 2;

        if (pattern.svgPatternType === 'herringbone') {
          patCtx.beginPath();
          patCtx.moveTo(0, 0);
          patCtx.lineTo(patternScale / 2, patternScale / 2);
          patCtx.lineTo(0, patternScale);
          patCtx.moveTo(patternScale / 2, patternScale / 2);
          patCtx.lineTo(patternScale, 0);
          patCtx.moveTo(patternScale / 2, patternScale / 2);
          patCtx.lineTo(patternScale, patternScale);
          patCtx.stroke();
        } else if (pattern.svgPatternType === 'woodSlat') {
          patCtx.fillStyle = 'rgba(0,0,0,0.12)';
          patCtx.fillRect(0, 0, patternScale / 2, patternScale);
        } else if (pattern.svgPatternType === 'chevron') {
          patCtx.beginPath();
          patCtx.moveTo(0, patternScale);
          patCtx.lineTo(patternScale / 2, 0);
          patCtx.lineTo(patternScale, patternScale);
          patCtx.stroke();
        } else {
          // Limewash / soft texture
          patCtx.fillStyle = 'rgba(255,255,255,0.08)';
          patCtx.fillRect(0, 0, patternScale / 2, patternScale / 2);
          patCtx.fillStyle = 'rgba(0,0,0,0.06)';
          patCtx.fillRect(patternScale / 2, patternScale / 2, patternScale / 2, patternScale / 2);
        }

        const patternObj = pCtx.createPattern(patCanvas, 'repeat');
        if (patternObj) {
          pCtx.save();
          pCtx.globalAlpha = activeWall.patternOpacity || 0.4;
          pCtx.fillStyle = patternObj;
          pCtx.fillRect(0, 0, width, height);
          pCtx.restore();
        }
      }
    }

    // Clip paint buffer using the mask canvas
    pCtx.globalCompositeOperation = 'destination-in';
    pCtx.drawImage(maskCanvas, 0, 0);

    // 3. Realistic Blend onto Room Photo
    // Multiply / Soft-Light preserves plaster texture, corner creases, and daylight lighting shadows
    ctx.save();
    ctx.globalAlpha = activeWall.opacity;
    ctx.globalCompositeOperation = settings.blendMode;
    ctx.drawImage(paintCanvas, 0, 0);
    ctx.restore();

    // 4. Sheen / Finish Specular Highlight Simulation
    if (activeWall.finish === 'satin' || activeWall.finish === 'semi-gloss' || activeWall.finish === 'high-gloss') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = activeWall.finish === 'high-gloss' ? 0.22 : 0.12;

      // Create gentle light bounce gradient
      const grad = ctx.createLinearGradient(0, 0, width, height * 0.7);
      grad.addColorStop(0, 'rgba(255,255,255,0.6)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
      grad.addColorStop(1, 'rgba(255,255,255,0.2)');

      const sheenCanvas = document.createElement('canvas');
      sheenCanvas.width = width;
      sheenCanvas.height = height;
      const sCtx = sheenCanvas.getContext('2d')!;
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, width, height);
      sCtx.globalCompositeOperation = 'destination-in';
      sCtx.drawImage(maskCanvas, 0, 0);

      ctx.drawImage(sheenCanvas, 0, 0);
      ctx.restore();
    }

    // 5. Draw Mask Boundary Outline if enabled and in editor mode
    if (showMaskOverlay && !isComparing) {
      ctx.save();
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);

      // If polygon currently in progress
      if (polygonPoints.length > 0) {
        ctx.beginPath();
        polygonPoints.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        // Draw vertex points
        ctx.fillStyle = '#06B6D4';
        polygonPoints.forEach((pt) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    }

    // 6. Before / After Split Slider Mode
    if (isComparing) {
      const splitX = (width * sliderPosition) / 100;
      ctx.save();
      // Clip right side and re-draw original base image
      ctx.beginPath();
      ctx.rect(splitX, 0, width - splitX, height);
      ctx.clip();
      ctx.drawImage(baseCanvas, 0, 0);
      ctx.restore();

      // Divider line
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, height);
      ctx.stroke();

      // Divider handle circle
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(splitX, height / 2, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, [
    walls,
    activeWallIndex,
    availablePatterns,
    settings,
    showMaskOverlay,
    isComparing,
    sliderPosition,
    polygonPoints,
  ]);

  // Re-render display whenever state dependencies change
  useEffect(() => {
    renderDisplay();
  }, [renderDisplay]);

  // Push mask state to history
  const pushHistory = () => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const ctx = maskCanvas.getContext('2d')!;
    const state = ctx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(state);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const nextIndex = historyIndex - 1;
      const maskCanvas = maskCanvasRef.current;
      if (!maskCanvas) return;
      const ctx = maskCanvas.getContext('2d')!;
      ctx.putImageData(history[nextIndex], 0, 0);
      setHistoryIndex(nextIndex);
      renderDisplay();
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const maskCanvas = maskCanvasRef.current;
      if (!maskCanvas) return;
      const ctx = maskCanvas.getContext('2d')!;
      ctx.putImageData(history[nextIndex], 0, 0);
      setHistoryIndex(nextIndex);
      renderDisplay();
    }
  };

  const clearSelection = () => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const ctx = maskCanvas.getContext('2d')!;
    ctx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
    setPolygonPoints([]);
    pushHistory();
    renderDisplay();
  };

  // Canvas Coordinate Mapping
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  // Pointer Events
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isComparing) {
      // Comparison slider dragging
      const canvas = displayCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      setSliderPosition(pct);
      setIsDrawing(true);
      return;
    }

    if (tool === 'pan') {
      setIsPanning(true);
      return;
    }

    const { x, y } = getCanvasCoords(e);

    if (tool === 'polygon') {
      // If clicking near first point, close polygon!
      if (polygonPoints.length >= 3) {
        const first = polygonPoints[0];
        const dist = Math.hypot(first.x - x, first.y - y);
        if (dist < 20) {
          closePolygon();
          return;
        }
      }
      setPolygonPoints((prev) => [...prev, { x, y }]);
      return;
    }

    if (tool === 'brush' || tool === 'eraser') {
      setIsDrawing(true);
      const maskCanvas = maskCanvasRef.current;
      if (!maskCanvas) return;
      const ctx = maskCanvas.getContext('2d')!;
      ctx.save();
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = '#ffffff';
      }

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
      renderDisplay();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isComparing && isDrawing) {
      const canvas = displayCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      setSliderPosition(pct);
      return;
    }

    if (isPanning) {
      setPan((prev) => ({ x: prev.x + e.movementX, y: prev.y + e.movementY }));
      return;
    }

    if (!isDrawing) return;

    if (tool === 'brush' || tool === 'eraser') {
      const { x, y } = getCanvasCoords(e);
      const maskCanvas = maskCanvasRef.current;
      if (!maskCanvas) return;
      const ctx = maskCanvas.getContext('2d')!;
      ctx.save();
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = '#ffffff';
      }

      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
      renderDisplay();
    }
  };

  const handlePointerUp = () => {
    if (isComparing) {
      setIsDrawing(false);
      return;
    }
    if (isPanning) {
      setIsPanning(false);
      return;
    }
    if (isDrawing && (tool === 'brush' || tool === 'eraser')) {
      setIsDrawing(false);
      pushHistory();
    }
  };

  // Close polygon and fill mask
  const closePolygon = () => {
    if (polygonPoints.length < 3) return;
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const ctx = maskCanvas.getContext('2d')!;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    polygonPoints.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Store points normalized to [0..1]
    const normPoints = polygonPoints.map((p) => ({
      x: p.x / maskCanvas.width,
      y: p.y / maskCanvas.height,
    }));

    setWalls((prev) => {
      const copy = [...prev];
      if (copy[activeWallIndex]) {
        copy[activeWallIndex].polygonPoints = normPoints;
      }
      return copy;
    });

    setPolygonPoints([]);
    pushHistory();
    renderDisplay();
  };

  // Download High-Resolution Result
  const handleDownloadPNG = () => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${roomName.toLowerCase().replace(/\s+/g, '-')}-painted.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  };

  // Save Project to backend
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const canvas = displayCanvasRef.current;
      const previewUrl = canvas ? canvas.toDataURL('image/jpeg', 0.85) : imageUrl;
      await onSaveProject({
        wallSelections: walls,
        appliedColors: walls.map((w) => w.colorHex),
        settings,
        previewImageUrl: previewUrl,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Save failed', err);
    } finally {
      setIsSaving(false);
    }
  };

  const updateActiveWallColor = (hex: string) => {
    setWalls((prev) => {
      const copy = [...prev];
      if (copy[activeWallIndex]) {
        copy[activeWallIndex].colorHex = hex;
      }
      return copy;
    });
  };

  const updateActiveWallFinish = (
    finish: 'matte' | 'eggshell' | 'satin' | 'semi-gloss' | 'high-gloss'
  ) => {
    setWalls((prev) => {
      const copy = [...prev];
      if (copy[activeWallIndex]) {
        copy[activeWallIndex].finish = finish;
      }
      return copy;
    });
  };

  const updateActiveWallPattern = (patternId: string | undefined) => {
    setWalls((prev) => {
      const copy = [...prev];
      if (copy[activeWallIndex]) {
        copy[activeWallIndex].patternId = patternId;
      }
      return copy;
    });
  };

  return (
    <div className="flex flex-col lg:flex-row w-full h-[calc(100vh-80px)] min-h-[700px] bg-stone-950 text-stone-100 overflow-hidden">
      {/* Hidden processing canvases */}
      <canvas ref={baseCanvasRef} className="hidden" />
      <canvas ref={maskCanvasRef} className="hidden" />

      {/* Main Canvas Viewport Area */}
      <div className="flex-1 relative flex flex-col bg-stone-950 overflow-hidden" ref={containerRef}>
        {/* Top Control Bar */}
        <div className="h-14 border-b border-stone-800 bg-stone-900/70 px-6 flex items-center justify-between z-10">
          {/* Tool Selector */}
          <div className="flex items-center gap-1.5 p-1 bg-stone-900 rounded-xl border border-stone-800">
            <button
              onClick={() => setTool('polygon')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tool === 'polygon'
                  ? 'bg-amber-500 text-stone-950 font-semibold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
              title="Polygon Selection Tool (Click corners to mask wall, double click or tap start to close)"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Polygon Mask</span>
            </button>
            <button
              onClick={() => setTool('brush')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tool === 'brush'
                  ? 'bg-amber-500 text-stone-950 font-semibold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
              title="Brush Tool (Paint mask freehand)"
            >
              <Paintbrush className="w-3.5 h-3.5" />
              <span>Brush</span>
            </button>
            <button
              onClick={() => setTool('eraser')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tool === 'eraser'
                  ? 'bg-amber-500 text-stone-950 font-semibold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
              title="Eraser Tool"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Eraser</span>
            </button>
          </div>

          {/* Undo / Redo & Clear */}
          <div className="flex items-center gap-2">
            <button
              onClick={undo}
              disabled={historyIndex <= 0}
              className="p-2 text-stone-400 hover:text-stone-100 disabled:opacity-30 disabled:hover:text-stone-400 transition-colors cursor-pointer"
              title="Undo (Ctrl+Z)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className="p-2 text-stone-400 hover:text-stone-100 disabled:opacity-30 disabled:hover:text-stone-400 transition-colors cursor-pointer"
              title="Redo (Ctrl+Y)"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <div className="h-4 w-px bg-stone-800" />
            <button
              onClick={clearSelection}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
              title="Clear Mask Selection"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
            <div className="h-4 w-px bg-stone-800" />
            <button
              onClick={() => setShowMaskOverlay(!showMaskOverlay)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg transition-colors cursor-pointer ${
                showMaskOverlay ? 'text-amber-400 bg-amber-500/10' : 'text-stone-400'
              }`}
              title="Toggle Mask Boundary Preview"
            >
              {showMaskOverlay ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>Mask Highlight</span>
            </button>
          </div>

          {/* Before & After Split Toggle & Export */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsComparing(!isComparing)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                isComparing
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-stone-900 border-stone-800 text-stone-300 hover:text-stone-100'
              }`}
              title="Interactive Before-and-After Slider"
            >
              <SplitSquareVertical className="w-3.5 h-3.5" />
              <span>{isComparing ? 'Close Compare' : 'Before / After'}</span>
            </button>

            <button
              onClick={handleDownloadPNG}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              title="Download High-Res Render (PNG)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PNG</span>
            </button>

            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-lg text-xs font-semibold transition-all shadow-sm cursor-pointer disabled:opacity-60"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Saving...' : 'Save Design'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Canvas Display Viewport */}
        <div className="flex-1 relative flex items-center justify-center p-4 overflow-hidden bg-stone-950">
          <div
            className="relative max-w-full max-h-full shadow-2xl rounded-lg overflow-hidden border border-stone-800/80"
            style={{
              transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
              transition: isPanning ? 'none' : 'transform 0.15s ease-out',
            }}
          >
            <canvas
              ref={displayCanvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className={`max-w-[85vw] max-h-[75vh] object-contain block ${
                isComparing ? 'cursor-ew-resize' : tool === 'polygon' ? 'cursor-crosshair' : 'cursor-default'
              }`}
            />
          </div>

          {/* Polygon Action Floating Bar */}
          {tool === 'polygon' && polygonPoints.length >= 3 && !isComparing && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-stone-900/90 border border-amber-500/40 px-4 py-2 rounded-xl shadow-xl backdrop-blur-md">
              <span className="text-xs text-stone-300">
                {polygonPoints.length} points placed · Click first point or complete:
              </span>
              <button
                onClick={closePolygon}
                className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Complete Wall Mask
              </button>
              <button
                onClick={() => setPolygonPoints([])}
                className="text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Floating Instructions Banner */}
          {tool === 'polygon' && polygonPoints.length === 0 && !isComparing && (
            <div className="absolute top-6 left-6 z-10 flex items-center gap-2 bg-stone-900/90 border border-stone-800 px-3 py-1.5 rounded-lg text-xs text-stone-400 pointer-events-none">
              <Info className="w-3.5 h-3.5 text-amber-400" />
              <span>Click along the wall corners to define the surface area.</span>
            </div>
          )}

          {/* Zoom controls */}
          <div className="absolute bottom-6 right-6 z-10 flex items-center gap-1 bg-stone-900/90 border border-stone-800 p-1 rounded-xl">
            <button
              onClick={() => setZoom((z) => Math.max(0.7, z - 0.15))}
              className="p-1.5 text-stone-400 hover:text-stone-100 transition-colors cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-stone-300 px-2">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))}
              className="p-1.5 text-stone-400 hover:text-stone-100 transition-colors cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="text-[11px] text-stone-400 hover:text-stone-200 px-2 py-1 transition-colors cursor-pointer"
              title="Reset Zoom & Pan"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Right Sidebar: Paint, Multi-Wall, Finishes & Patterns */}
      <div className="w-full lg:w-96 border-l border-stone-800 bg-stone-900/95 flex flex-col h-full overflow-y-auto">
        <div className="p-5 border-b border-stone-800">
          <h2 className="text-base font-semibold text-stone-100">Surface & Color Control</h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Select wall layer, choose designer pigment, and tune finish sheen.
          </p>
        </div>

        {/* Multi-Wall Layer Switcher */}
        <div className="p-5 border-b border-stone-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-300 uppercase tracking-wider">
              Wall Partitions
            </span>
            <button
              onClick={() => {
                if (walls.length < 4) {
                  setWalls((prev) => [
                    ...prev,
                    {
                      id: `wall-${prev.length + 1}`,
                      name: `Wall Layer ${prev.length + 1}`,
                      colorHex: '#C5BCB1',
                      finish: 'matte',
                      opacity: 0.8,
                    },
                  ]);
                  setActiveWallIndex(walls.length);
                }
              }}
              className="text-xs text-amber-400 hover:text-amber-300 cursor-pointer font-medium"
            >
              + Add Wall
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {walls.map((w, idx) => (
              <button
                key={w.id}
                onClick={() => setActiveWallIndex(idx)}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activeWallIndex === idx
                    ? 'bg-stone-800 border-amber-400/80 text-stone-100 ring-1 ring-amber-400/30'
                    : 'bg-stone-900/60 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <div
                  className="w-4 h-4 rounded-full border border-stone-700 shrink-0"
                  style={{ backgroundColor: w.colorHex }}
                />
                <div className="truncate">
                  <div className="text-xs font-medium truncate">{w.name}</div>
                  <div className="text-[10px] text-stone-500 capitalize">{w.finish}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Paint & Swatches */}
        <div className="p-5 border-b border-stone-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-300 uppercase tracking-wider">
              Applied Pigment
            </span>
            <span className="text-xs font-mono text-amber-400">{walls[activeWallIndex]?.colorHex}</span>
          </div>

          {/* Current Wall Color Details */}
          <div className="flex items-center gap-3 p-3 bg-stone-950/60 rounded-xl border border-stone-800 mb-4">
            <div
              className="w-12 h-12 rounded-xl shadow-inner border border-stone-700/80 shrink-0"
              style={{ backgroundColor: walls[activeWallIndex]?.colorHex }}
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-stone-200 truncate">
                {availableColors.find((c) => c.hex.toLowerCase() === walls[activeWallIndex]?.colorHex?.toLowerCase())?.name || 'Custom Color'}
              </div>
              <div className="text-[11px] text-stone-500 font-mono mt-0.5">
                {walls[activeWallIndex]?.colorHex} · {walls[activeWallIndex]?.finish}
              </div>
            </div>
            {/* Native Color Picker for custom Hex */}
            <input
              type="color"
              value={walls[activeWallIndex]?.colorHex || '#ffffff'}
              onChange={(e) => updateActiveWallColor(e.target.value)}
              className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
              title="Custom Color Picker"
            />
          </div>

          {/* Color Palette Quick Selector */}
          <div className="mb-2">
            <span className="text-[11px] text-stone-400 mb-2 block">Curated Designer Swatches:</span>
            <div className="grid grid-cols-7 gap-1.5 max-h-40 overflow-y-auto pr-1">
              {availableColors.map((c) => (
                <button
                  key={c.id}
                  onClick={() => updateActiveWallColor(c.hex)}
                  title={`${c.name} (${c.hex})`}
                  className={`w-7 h-7 rounded-lg border transition-transform cursor-pointer ${
                    walls[activeWallIndex]?.colorHex?.toLowerCase() === c.hex.toLowerCase()
                      ? 'border-white scale-110 shadow ring-1 ring-amber-400'
                      : 'border-stone-800 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Paint Finish Sheen */}
        <div className="p-5 border-b border-stone-800">
          <span className="text-xs font-semibold text-stone-300 uppercase tracking-wider block mb-3">
            Finish & Sheen Reflex
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['matte', 'eggshell', 'satin', 'semi-gloss', 'high-gloss'] as const).slice(0, 3).map((f) => (
              <button
                key={f}
                onClick={() => updateActiveWallFinish(f)}
                className={`py-2 px-2 text-center rounded-xl border text-xs capitalize transition-all cursor-pointer ${
                  walls[activeWallIndex]?.finish === f
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-medium'
                    : 'bg-stone-900/60 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Opacity Slider */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-stone-400 mb-1.5">
              <span>Paint Opacity & Coverage</span>
              <span className="font-mono text-stone-200">
                {Math.round((walls[activeWallIndex]?.opacity || 0.8) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.3"
              max="1.0"
              step="0.02"
              value={walls[activeWallIndex]?.opacity || 0.8}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setWalls((prev) => {
                  const copy = [...prev];
                  if (copy[activeWallIndex]) copy[activeWallIndex].opacity = val;
                  return copy;
                });
              }}
              className="w-full accent-amber-500"
            />
          </div>

          {/* Blend Mode Selection */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-stone-400 mb-1.5">
              <span>Lighting Preservation Mode</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'multiply', label: 'Multiply (Realistic)' },
                { id: 'soft-light', label: 'Soft Light (Subtle)' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSettings((s) => ({ ...s, blendMode: m.id as any }))}
                  className={`py-1.5 px-2 text-xs rounded-lg border text-center transition-colors cursor-pointer ${
                    settings.blendMode === m.id
                      ? 'bg-stone-800 text-stone-100 border-amber-500/40'
                      : 'bg-stone-900 border-stone-800 text-stone-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Wallpaper & Pattern Overlays */}
        <div className="p-5 border-b border-stone-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-300 uppercase tracking-wider">
              Pattern / Wallpaper Overlay
            </span>
            {walls[activeWallIndex]?.patternId && (
              <button
                onClick={() => updateActiveWallPattern(undefined)}
                className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                Remove Pattern
              </button>
            )}
          </div>

          <div className="space-y-2">
            {availablePatterns.map((pat) => (
              <button
                key={pat.id}
                onClick={() => updateActiveWallPattern(pat.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  walls[activeWallIndex]?.patternId === pat.id
                    ? 'bg-amber-500/15 border-amber-500/60 text-stone-100'
                    : 'bg-stone-900/60 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <div>
                  <div className="text-xs font-medium text-stone-200">{pat.name}</div>
                  <div className="text-[11px] text-stone-500">{pat.category}</div>
                </div>
                {walls[activeWallIndex]?.patternId === pat.id && (
                  <Check className="w-4 h-4 text-amber-400 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Professional Simulation Disclaimer */}
        <div className="p-5 mt-auto bg-stone-950/60 border-t border-stone-800 text-[11px] text-stone-500 leading-relaxed">
          <p className="flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-400/80 shrink-0 mt-0.5" />
            <span>
              Simulation Notice: Digital visualization is an approximation based on ambient lighting and camera exposure. Real-world results may vary depending on wall primer, paint coat thickness, and sunlight angle.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
