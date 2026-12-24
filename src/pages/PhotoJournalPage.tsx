import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Edit3,
  Heart,
  ImagePlus,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCreative } from '../context/CreativeContext';
import { compressImageToDataUrl } from '../services/creativeStorage';
import type { NavSection } from '../types';
import type { PhotoAsset, PhotoFrameStyle } from '../types/creative';
import { toLocalDateKey } from '../utils/dateUtils';
import {
  PHOTO_FRAME_OPTIONS,
  PhotoFrameRenderer,
} from '../components/creative/PhotoFrameRenderer';
import { FlowerDoodle, StrawberryDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';

const DESTINATIONS: { id: NavSection; label: string }[] = [
  { id: 'dashboard', label: 'Home Dashboard' },
  { id: 'daily', label: 'Daily Planner & Journal' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'goals', label: 'Goals & Targets' },
  { id: 'habits', label: 'Habit Tracker' },
  { id: 'meals', label: 'Meal Planner' },
  { id: 'groceries', label: 'Grocery List' },
  { id: 'budget', label: 'Budget & Savings' },
  { id: 'notes', label: 'Notes' },
  { id: 'reminders', label: 'Reminders' },
];

export const PhotoJournalPage: React.FC = () => {
  const { user, setActiveSection } = useApp();
  const {
    creative,
    addPhoto,
    updatePhoto,
    deletePhoto,
    placePhotoOnPage,
    setCreativeCanvasOpen,
  } = useCreative();

  const [editingPhoto, setEditingPhoto] = useState<PhotoAsset | null>(null);
  const [sendPhoto, setSendPhoto] = useState<PhotoAsset | null>(null);
  const [destPage, setDestPage] = useState<NavSection>('daily');
  const [notice, setNotice] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [liveCameraOpen, setLiveCameraOpen] = useState(false);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  if (!user) return null;

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const today = toLocalDateKey(new Date());
    let added = 0;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await compressImageToDataUrl(file, 1200, 0.85);
      addPhoto({
        name: file.name.replace(/\.[^.]+$/, '') || 'Memory',
        dataUrl,
        caption: 'Sweet moment',
        date: today,
        notes: '',
        category: 'Daily',
        favorite: false,
        frameStyle: 'polaroid',
        frameColor: '#E889A2',
        frameBg: '#FFFDF9',
        borderWidth: 3,
      });
      added += 1;
    }
    if (added > 0) {
      showToast(`Added ${added} photo${added > 1 ? 's' : ''} to your Photo Journal!`);
    }
    if (galleryInputRef.current) galleryInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const openLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setLiveCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      // Fallback to native file capture input on mobile/restricted browsers
      setCameraError('Live camera preview unavailable here; opening device photo capture...');
      cameraInputRef.current?.click();
    }
  };

  const closeLiveCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setLiveCameraOpen(false);
  };

  const captureFromVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    addPhoto({
      name: `Camera-${new Date().toLocaleTimeString()}`,
      dataUrl,
      caption: 'Captured moment',
      date: toLocalDateKey(new Date()),
      notes: '',
      category: 'Daily',
      favorite: false,
      frameStyle: 'polaroid',
      frameColor: '#E889A2',
      frameBg: '#FFFDF9',
      borderWidth: 3,
    });
    closeLiveCamera();
    showToast('Photo captured and saved!');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          {user.showDoodles && <StrawberryDoodle size={38} className="shrink-0" />}
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              Photo Journal
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              Collect memories, customize 11 aesthetic frames, and reuse across pages
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
          >
            <ImagePlus className="h-4 w-4" /> Upload Photos
          </button>
          <button
            type="button"
            onClick={() => void openLiveCamera()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            <Camera className="h-4 w-4 text-[var(--accent-primary)]" /> Take Photo
          </button>
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => void handleFilesSelected(e.target.files)}
            className="sr-only"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => void handleFilesSelected(e.target.files)}
            className="sr-only"
          />
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4" />
          <span>{notice}</span>
        </div>
      )}

      {cameraError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
          {cameraError}
        </div>
      )}

      {/* Photo Grid */}
      {creative.photos.length === 0 ? (
        <StationeryCard className="p-10 text-center">
          <FlowerDoodle size={40} className="mx-auto mb-2" />
          <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
            Your Photo Journal is ready for memories
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Upload multiple photos from your gallery or take a photo to frame them in Polaroid,
            Vintage, Film Strip, Heart, Washi Tape, and more!
          </p>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {creative.photos.map((photo) => (
            <StationeryCard key={photo.id} className="flex flex-col justify-between p-4">
              <div>
                <PhotoFrameRenderer
                  src={photo.dataUrl}
                  alt={photo.caption || photo.name}
                  frameStyle={photo.frameStyle}
                  frameColor={photo.frameColor}
                  frameBg={photo.frameBg}
                  borderWidth={photo.borderWidth}
                  caption={photo.caption}
                  date={photo.date}
                />
                {photo.notes && (
                  <p className="mt-2.5 rounded-xl bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
                    {photo.notes}
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-dashed border-[var(--border-paper)] pt-2.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updatePhoto(photo.id, { favorite: !photo.favorite })}
                    aria-label="Toggle favorite"
                    className={`rounded-lg p-1.5 ${
                      photo.favorite ? 'text-rose-500' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${photo.favorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPhoto(photo)}
                    aria-label="Edit photo frame & caption"
                    className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addPhoto({
                        ...photo,
                        name: `${photo.name} (copy)`,
                      })
                    }
                    title="Duplicate photo"
                    aria-label="Duplicate photo"
                    className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deletePhoto(photo.id);
                      showToast('Moved photo to Trash.');
                    }}
                    aria-label="Delete photo"
                    className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.setItem('mld_sticker_source_photo', photo.id);
                      setActiveSection('stickers');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-soft)] px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--accent-primary-soft)]"
                  >
                    <Sparkles className="h-3 w-3 text-[var(--accent-primary)]" /> Sticker
                  </button>
                  <button
                    type="button"
                    onClick={() => setSendPhoto(photo)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)]"
                  >
                    <Send className="h-3 w-3" /> Use In...
                  </button>
                </div>
              </div>
            </StationeryCard>
          ))}
        </div>
      )}

      {/* Live Camera Modal */}
      {liveCameraOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="paper-card w-full max-w-md p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                Capture Photo
              </h2>
              <button
                type="button"
                onClick={closeLiveCamera}
                className="rounded-full border border-[var(--border-paper)] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="aspect-[4/3] w-full rounded-2xl bg-black object-cover"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeLiveCamera}
                className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={captureFromVideo}
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
              >
                Capture
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Frame & Caption Modal */}
      {editingPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Customize Photo Frame"
            className="paper-card flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-[var(--border-dashed)] px-5 py-3.5">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                Customize Photo & Frame
              </h2>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="rounded-full border border-[var(--border-paper)] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              <div className="mx-auto max-w-[240px]">
                <PhotoFrameRenderer
                  src={editingPhoto.dataUrl}
                  frameStyle={editingPhoto.frameStyle}
                  frameColor={editingPhoto.frameColor}
                  frameBg={editingPhoto.frameBg}
                  borderWidth={editingPhoto.borderWidth}
                  caption={editingPhoto.caption}
                  date={editingPhoto.date}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Frame Style
                  </label>
                  <select
                    value={editingPhoto.frameStyle}
                    onChange={(e) =>
                      setEditingPhoto({
                        ...editingPhoto,
                        frameStyle: e.target.value as PhotoFrameStyle,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    {PHOTO_FRAME_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editingPhoto.date}
                    onChange={(e) => setEditingPhoto({ ...editingPhoto, date: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Frame Color
                  </label>
                  <input
                    type="color"
                    value={editingPhoto.frameColor}
                    onChange={(e) =>
                      setEditingPhoto({ ...editingPhoto, frameColor: e.target.value })
                    }
                    className="h-8 w-full cursor-pointer rounded-lg border border-[var(--border-paper)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Background
                  </label>
                  <input
                    type="color"
                    value={editingPhoto.frameBg}
                    onChange={(e) => setEditingPhoto({ ...editingPhoto, frameBg: e.target.value })}
                    className="h-8 w-full cursor-pointer rounded-lg border border-[var(--border-paper)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Border ({editingPhoto.borderWidth}px)
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    value={editingPhoto.borderWidth}
                    onChange={(e) =>
                      setEditingPhoto({ ...editingPhoto, borderWidth: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
              </div>

              <input
                type="text"
                value={editingPhoto.caption}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, caption: e.target.value })}
                placeholder="Caption..."
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={editingPhoto.notes}
                onChange={(e) => setEditingPhoto({ ...editingPhoto, notes: e.target.value })}
                placeholder="Personal memory notes..."
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-dashed border-[var(--border-dashed)] px-5 py-3">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updatePhoto(editingPhoto.id, editingPhoto);
                  setEditingPhoto(null);
                  showToast('Photo frame & notes updated!');
                }}
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Use Photo In... Modal */}
      {sendPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Use Photo In"
            className="paper-card w-full max-w-sm p-5"
          >
            <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              Use Photo In...
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Place an independent copy of this framed photo onto any planner or journal page:
            </p>
            <select
              value={destPage}
              onChange={(e) => setDestPage(e.target.value as NavSection)}
              className="mt-3 w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-bold"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSendPhoto(null)}
                className="rounded-xl border border-[var(--border-paper)] px-3.5 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  placePhotoOnPage(destPage, sendPhoto);
                  setSendPhoto(null);
                  setCreativeCanvasOpen(true);
                  setActiveSection(destPage);
                }}
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
              >
                Place & Open Page
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
