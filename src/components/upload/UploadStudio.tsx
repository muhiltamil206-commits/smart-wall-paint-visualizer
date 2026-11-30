import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, AlertCircle, Check, ArrowRight, X } from 'lucide-react';
import { ROOM_PRESETS, RoomPreset } from '../../types';
import { apiService } from '../../services/api';

interface UploadStudioProps {
  onSelectRoom: (imageUrl: string, roomName: string, preset?: RoomPreset) => void;
}

export const UploadStudio: React.FC<UploadStudioProps> = ({ onSelectRoom }) => {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndProcessFile = (file: File) => {
    setErrorMsg(null);

    // Validate MIME
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMsg('Unsupported format. Please upload a JPEG or PNG image.');
      return;
    }

    // Validate Size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image size exceeds 10MB limit. Please select a smaller photo.');
      return;
    }

    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPreviewUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const handleConfirmUpload = async () => {
    if (!previewUrl || !selectedFile) return;
    setIsUploading(true);
    setUploadProgress(25);

    try {
      const progressTimer = setInterval(() => {
        setUploadProgress((p) => Math.min(90, p + 25));
      }, 150);

      // Call API upload endpoint
      const uploadedUrl = await apiService.uploadImage(previewUrl, selectedFile.name);
      clearInterval(progressTimer);
      setUploadProgress(100);

      setTimeout(() => {
        onSelectRoom(uploadedUrl, selectedFile.name.replace(/\.[^/.]+$/, ''));
      }, 300);
    } catch (err: any) {
      setErrorMsg(err.message || 'Upload failed');
      setIsUploading(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 w-full">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-100">
          Upload Room Photo
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          Upload a clear photograph of your room or select an architectural studio template to test wall colors.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upload Dropzone Area */}
        <div className="lg:col-span-7 flex flex-col">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
          />

          {!previewUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex-1 min-h-[380px] rounded-2xl border-2 border-dashed p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                dragOver
                  ? 'border-amber-400 bg-amber-500/10'
                  : 'border-stone-800 bg-stone-900/40 hover:border-stone-700 hover:bg-stone-900/60'
              }`}
            >
              <div className="w-16 h-16 rounded-2xl bg-stone-800/80 border border-stone-700/80 flex items-center justify-center text-amber-400 mb-4 shadow-sm">
                <Upload className="w-7 h-7" />
              </div>
              <h3 className="text-base font-semibold text-stone-200 mb-1">
                Drag and drop your room photo here
              </h3>
              <p className="text-xs text-stone-400 max-w-sm mb-4 leading-relaxed">
                Supports JPG, JPEG, PNG, or WEBP up to 10MB. Clear daylight angles yield the best visualizer results.
              </p>
              <button
                type="button"
                className="px-4 py-2 bg-stone-100 hover:bg-white text-stone-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Browse Files
              </button>
            </div>
          ) : (
            <div className="flex-1 rounded-2xl border border-stone-800 bg-stone-900/60 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-semibold text-stone-200">
                      {selectedFile?.name}
                    </span>
                    <span className="text-[11px] text-stone-500 font-mono">
                      ({Math.round((selectedFile?.size || 0) / 1024)} KB)
                    </span>
                  </div>
                  <button
                    onClick={clearSelection}
                    className="p-1 text-stone-400 hover:text-stone-200 cursor-pointer"
                    title="Remove Image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative aspect-16/10 rounded-xl overflow-hidden border border-stone-800 bg-stone-950">
                  <img
                    src={previewUrl}
                    alt="Uploaded Room Preview"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Upload Progress Bar if active */}
              {isUploading && (
                <div className="my-4">
                  <div className="flex justify-between text-xs text-stone-400 mb-1">
                    <span>Validating & processing image...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-stone-800">
                <button
                  onClick={clearSelection}
                  disabled={isUploading}
                  className="px-4 py-2 text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
                >
                  Choose Different Photo
                </button>
                <button
                  onClick={handleConfirmUpload}
                  disabled={isUploading}
                  className="flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-xs rounded-lg transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <span>{isUploading ? 'Preparing Canvas...' : 'Proceed to Wall Masking'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Error Message banner */}
          {errorMsg && (
            <div className="mt-4 p-3 bg-rose-950/40 border border-rose-800/80 rounded-xl flex items-center gap-2.5 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Curated Presets Column */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="p-4 rounded-2xl border border-stone-800 bg-stone-900/40 flex-1 flex flex-col">
            <h3 className="text-sm font-semibold text-stone-200 mb-1">
              Or Choose an Architectural Preset
            </h3>
            <p className="text-xs text-stone-400 mb-4 leading-relaxed">
              No photo ready? Start immediately with pre-masked rooms configured with natural daylight.
            </p>

            <div className="space-y-3 flex-1">
              {ROOM_PRESETS.map((preset) => (
                <div
                  key={preset.id}
                  onClick={() => onSelectRoom(preset.imageUrl, preset.name, preset)}
                  className="group flex items-center gap-3 p-2.5 rounded-xl border border-stone-800 hover:border-amber-400/60 bg-stone-900/60 hover:bg-stone-800/70 transition-all cursor-pointer"
                >
                  <img
                    src={preset.imageUrl}
                    alt={preset.name}
                    className="w-20 h-16 rounded-lg object-cover border border-stone-700/80 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-stone-200 group-hover:text-amber-300 truncate transition-colors">
                      {preset.name}
                    </div>
                    <div className="text-[11px] text-stone-400 line-clamp-1 mt-0.5">
                      {preset.description}
                    </div>
                    <div className="text-[10px] text-amber-400/90 font-medium mt-1">
                      {preset.category} · Ready to paint
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
