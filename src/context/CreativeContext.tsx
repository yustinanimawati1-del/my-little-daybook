import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  createEmptyCreativeData,
  getStorageUsageInfo,
  loadCreativeWorkspace,
  saveCreativeWorkspace,
  svgToDataUrl,
} from '../services/creativeStorage';
import type { NavSection } from '../types';
import type {
  AutosaveStatus,
  BuiltinSticker,
  CanvasElement,
  CollectionFolder,
  CreativeWorkspaceData,
  CustomSticker,
  PhotoAsset,
  StorageUsageInfo,
  TrashItem,
} from '../types/creative';
import { useApp } from './AppContext';

interface CreativeContextValue {
  creative: CreativeWorkspaceData;
  autosaveStatus: AutosaveStatus;
  autosaveError: string | null;
  hasUnsavedChanges: boolean;
  lastSavedAt: string | null;
  storageUsage: StorageUsageInfo;
  saveCreativeNow: () => Promise<void>;
  refreshStorageUsage: () => Promise<void>;
  // UI Overlays
  creativeCanvasOpen: boolean;
  setCreativeCanvasOpen: (open: boolean) => void;
  stickerPickerOpen: boolean;
  setStickerPickerOpen: (open: boolean) => void;
  // Photos
  addPhoto: (photo: Omit<PhotoAsset, 'id' | 'createdAt' | 'updatedAt'>) => PhotoAsset;
  updatePhoto: (id: string, partial: Partial<PhotoAsset>) => void;
  deletePhoto: (id: string) => void;
  // Custom Stickers
  addCustomSticker: (
    sticker: Omit<CustomSticker, 'id' | 'createdAt' | 'updatedAt'>,
  ) => CustomSticker;
  updateCustomSticker: (id: string, partial: Partial<CustomSticker>) => void;
  deleteCustomSticker: (id: string) => void;
  toggleFavoriteSticker: (stickerId: string) => void;
  recordRecentSticker: (stickerId: string) => void;
  // Collections
  createCollection: (name: string, description?: string) => CollectionFolder;
  deleteCollection: (id: string) => void;
  // Trash & Recovery
  moveToTrash: (item: Omit<TrashItem, 'deletedAt'>) => void;
  restoreTrashItem: (trashId: string) => void;
  permanentlyDeleteTrashItem: (trashId: string) => void;
  emptyTrash: () => void;
  // Canvas Independent Instances
  placeBuiltinStickerOnPage: (page: NavSection, sticker: BuiltinSticker) => void;
  placeCustomStickerOnPage: (page: NavSection, sticker: CustomSticker) => void;
  placePhotoOnPage: (page: NavSection, photo: PhotoAsset) => void;
  addTextOnPage: (page: NavSection, text: string) => void;
  addDrawingOnPage: (
    page: NavSection,
    pathData: string,
    strokeColor: string,
    strokeWidth: number,
  ) => void;
  updateCanvasElement: (
    page: NavSection,
    elementId: string,
    partial: Partial<CanvasElement>,
  ) => void;
  duplicateCanvasElement: (page: NavSection, elementId: string) => void;
  deleteCanvasElement: (page: NavSection, elementId: string) => void;
  bringForward: (page: NavSection, elementId: string) => void;
  sendBackward: (page: NavSection, elementId: string) => void;
  clipboardElement: CanvasElement | null;
  copyElement: (el: CanvasElement) => void;
  pasteElement: (page: NavSection) => void;
  undoPage: (page: NavSection) => void;
  redoPage: (page: NavSection) => void;
  canUndo: (page: NavSection) => boolean;
  canRedo: (page: NavSection) => boolean;
  // Backup
  replaceCreativeData: (next: CreativeWorkspaceData) => Promise<void>;
}

const CreativeContext = createContext<CreativeContextValue | null>(null);

export const CreativeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, updatePlanner } = useApp();
  const [creative, setCreative] = useState<CreativeWorkspaceData>(createEmptyCreativeData);
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>('idle');
  const [autosaveError, setAutosaveError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [storageUsage, setStorageUsage] = useState<StorageUsageInfo>({
    usedBytes: 0,
    quotaBytes: 0,
  });

  const [creativeCanvasOpen, setCreativeCanvasOpen] = useState(false);
  const [stickerPickerOpen, setStickerPickerOpen] = useState(false);
  const [clipboardElement, setClipboardElement] = useState<CanvasElement | null>(null);

  const undoStackRef = useRef<Record<string, CanvasElement[][]>>({});
  const redoStackRef = useRef<Record<string, CanvasElement[][]>>({});
  const saveTimerRef = useRef<number | null>(null);
  const latestCreativeRef = useRef(creative);
  latestCreativeRef.current = creative;

  const refreshStorageUsage = useCallback(async () => {
    const info = await getStorageUsageInfo();
    setStorageUsage(info);
  }, []);

  // Load user-scoped creative data
  useEffect(() => {
    if (!user) {
      setCreative(createEmptyCreativeData());
      setHasUnsavedChanges(false);
      setAutosaveStatus('idle');
      return;
    }
    let mounted = true;
    void loadCreativeWorkspace(user.id).then((loaded) => {
      if (!mounted) return;
      setCreative(loaded);
      setLastSavedAt(loaded.updatedAt);
      setAutosaveStatus('saved');
      setHasUnsavedChanges(false);
      void refreshStorageUsage();
    });
    return () => {
      mounted = false;
    };
  }, [user, refreshStorageUsage]);

  // Warn on unsaved changes before unload
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasUnsavedChanges]);

  const saveCreativeNow = useCallback(async () => {
    if (!user) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setAutosaveStatus('saving');
    setAutosaveError(null);
    try {
      await saveCreativeWorkspace(user.id, latestCreativeRef.current);
      setAutosaveStatus('saved');
      setHasUnsavedChanges(false);
      setLastSavedAt(new Date().toISOString());
      void refreshStorageUsage();
    } catch (err) {
      setAutosaveStatus('error');
      setAutosaveError(err instanceof Error ? err.message : 'Failed to save creative data.');
    }
  }, [user, refreshStorageUsage]);

  const mutateCreative = useCallback(
    (updater: (prev: CreativeWorkspaceData) => CreativeWorkspaceData) => {
      setCreative((prev) => {
        const next = updater(prev);
        latestCreativeRef.current = next;
        return next;
      });
      setHasUnsavedChanges(true);
      setAutosaveStatus('saving');
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        void saveCreativeNow();
      }, 450);
    },
    [saveCreativeNow],
  );

  // Photos
  const addPhoto = useCallback(
    (photo: Omit<PhotoAsset, 'id' | 'createdAt' | 'updatedAt'>): PhotoAsset => {
      const now = new Date().toISOString();
      const created: PhotoAsset = {
        ...photo,
        id: `pho-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      mutateCreative((prev) => ({
        ...prev,
        photos: [created, ...prev.photos],
      }));
      return created;
    },
    [mutateCreative],
  );

  const updatePhoto = useCallback(
    (id: string, partial: Partial<PhotoAsset>) => {
      mutateCreative((prev) => ({
        ...prev,
        photos: prev.photos.map((p) =>
          p.id === id ? { ...p, ...partial, updatedAt: new Date().toISOString() } : p,
        ),
      }));
    },
    [mutateCreative],
  );

  const deletePhoto = useCallback(
    (id: string) => {
      mutateCreative((prev) => {
        const target = prev.photos.find((p) => p.id === id);
        if (!target) return prev;
        const trashEntry: TrashItem = {
          id: `tr-${Date.now()}`,
          type: 'photo',
          title: target.caption || target.name,
          previewUrl: target.dataUrl,
          payload: target,
          deletedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          photos: prev.photos.filter((p) => p.id !== id),
          trash: [trashEntry, ...prev.trash],
        };
      });
    },
    [mutateCreative],
  );

  // Custom Stickers
  const addCustomSticker = useCallback(
    (sticker: Omit<CustomSticker, 'id' | 'createdAt' | 'updatedAt'>): CustomSticker => {
      const now = new Date().toISOString();
      const created: CustomSticker = {
        ...sticker,
        id: `cst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      mutateCreative((prev) => ({
        ...prev,
        customStickers: [created, ...prev.customStickers],
      }));
      return created;
    },
    [mutateCreative],
  );

  const updateCustomSticker = useCallback(
    (id: string, partial: Partial<CustomSticker>) => {
      mutateCreative((prev) => ({
        ...prev,
        customStickers: prev.customStickers.map((s) =>
          s.id === id ? { ...s, ...partial, updatedAt: new Date().toISOString() } : s,
        ),
      }));
    },
    [mutateCreative],
  );

  const deleteCustomSticker = useCallback(
    (id: string) => {
      mutateCreative((prev) => {
        const target = prev.customStickers.find((s) => s.id === id);
        if (!target) return prev;
        const trashEntry: TrashItem = {
          id: `tr-${Date.now()}`,
          type: 'sticker',
          title: target.name,
          previewUrl: target.dataUrl,
          payload: target,
          deletedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          customStickers: prev.customStickers.filter((s) => s.id !== id),
          trash: [trashEntry, ...prev.trash],
        };
      });
    },
    [mutateCreative],
  );

  const toggleFavoriteSticker = useCallback(
    (stickerId: string) => {
      mutateCreative((prev) => {
        const exists = prev.favoriteStickerIds.includes(stickerId);
        return {
          ...prev,
          favoriteStickerIds: exists
            ? prev.favoriteStickerIds.filter((id) => id !== stickerId)
            : [stickerId, ...prev.favoriteStickerIds],
          customStickers: prev.customStickers.map((s) =>
            s.id === stickerId ? { ...s, favorite: !s.favorite } : s,
          ),
        };
      });
    },
    [mutateCreative],
  );

  const recordRecentSticker = useCallback(
    (stickerId: string) => {
      mutateCreative((prev) => ({
        ...prev,
        recentlyUsedStickerIds: [
          stickerId,
          ...prev.recentlyUsedStickerIds.filter((id) => id !== stickerId),
        ].slice(0, 16),
      }));
    },
    [mutateCreative],
  );

  // Collections
  const createCollection = useCallback(
    (name: string, description = ''): CollectionFolder => {
      const folder: CollectionFolder = {
        id: `col-${Date.now()}`,
        name: name.trim() || 'New Collection',
        description: description.trim(),
        createdAt: new Date().toISOString(),
      };
      mutateCreative((prev) => ({
        ...prev,
        collections: [...prev.collections, folder],
      }));
      return folder;
    },
    [mutateCreative],
  );

  const deleteCollection = useCallback(
    (id: string) => {
      mutateCreative((prev) => ({
        ...prev,
        collections: prev.collections.filter((c) => c.id !== id),
        photos: prev.photos.map((p) =>
          p.collectionId === id ? { ...p, collectionId: undefined } : p,
        ),
        customStickers: prev.customStickers.map((s) =>
          s.collectionId === id ? { ...s, collectionId: undefined } : s,
        ),
      }));
    },
    [mutateCreative],
  );

  // Trash & Recovery
  const moveToTrash = useCallback(
    (item: Omit<TrashItem, 'deletedAt'>) => {
      mutateCreative((prev) => ({
        ...prev,
        trash: [{ ...item, deletedAt: new Date().toISOString() }, ...prev.trash],
      }));
    },
    [mutateCreative],
  );

  const restoreTrashItem = useCallback(
    (trashId: string) => {
      const item = latestCreativeRef.current.trash.find((t) => t.id === trashId);
      if (!item) return;

      if (item.type === 'photo') {
        const photo = item.payload as PhotoAsset;
        mutateCreative((prev) => ({
          ...prev,
          photos: [photo, ...prev.photos],
          trash: prev.trash.filter((t) => t.id !== trashId),
        }));
      } else if (item.type === 'sticker') {
        const sticker = item.payload as CustomSticker;
        mutateCreative((prev) => ({
          ...prev,
          customStickers: [sticker, ...prev.customStickers],
          trash: prev.trash.filter((t) => t.id !== trashId),
        }));
      } else if (item.type === 'note') {
        updatePlanner((prev) => ({
          ...prev,
          notesList: [item.payload as never, ...(prev.notesList ?? [])],
        }));
        mutateCreative((prev) => ({
          ...prev,
          trash: prev.trash.filter((t) => t.id !== trashId),
        }));
      } else if (item.type === 'goal') {
        updatePlanner((prev) => ({
          ...prev,
          goalItems: [item.payload as never, ...(prev.goalItems ?? [])],
        }));
        mutateCreative((prev) => ({
          ...prev,
          trash: prev.trash.filter((t) => t.id !== trashId),
        }));
      } else if (item.type === 'task') {
        updatePlanner((prev) => ({
          ...prev,
          dailyTasks: [item.payload as never, ...(prev.dailyTasks ?? [])],
        }));
        mutateCreative((prev) => ({
          ...prev,
          trash: prev.trash.filter((t) => t.id !== trashId),
        }));
      }
    },
    [mutateCreative, updatePlanner],
  );

  const permanentlyDeleteTrashItem = useCallback(
    (trashId: string) => {
      mutateCreative((prev) => ({
        ...prev,
        trash: prev.trash.filter((t) => t.id !== trashId),
      }));
    },
    [mutateCreative],
  );

  const emptyTrash = useCallback(() => {
    mutateCreative((prev) => ({
      ...prev,
      trash: [],
    }));
  }, [mutateCreative]);

  // Canvas helpers with Undo/Redo
  const mutatePageCanvas = useCallback(
    (page: NavSection, updater: (elements: CanvasElement[]) => CanvasElement[]) => {
      mutateCreative((prev) => {
        const current = prev.canvasByPage[page] ?? [];
        const undoList = undoStackRef.current[page] ?? [];
        undoStackRef.current[page] = [...undoList.slice(-19), current];
        redoStackRef.current[page] = [];
        const nextElements = updater(current);
        return {
          ...prev,
          canvasByPage: {
            ...prev.canvasByPage,
            [page]: nextElements,
          },
        };
      });
    },
    [mutateCreative],
  );

  const placeBuiltinStickerOnPage = useCallback(
    (page: NavSection, sticker: BuiltinSticker) => {
      mutatePageCanvas(page, (elements) => {
        const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
        const offset = (elements.length % 5) * 24;
        const instance: CanvasElement = {
          id: `ce-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'sticker',
          x: 40 + offset,
          y: 40 + offset,
          width: 96,
          height: 96,
          rotation: 0,
          opacity: 1,
          zIndex: maxZ + 1,
          locked: false,
          flipX: false,
          flipY: false,
          stickerId: sticker.id,
          src: svgToDataUrl(sticker.svg),
          label: sticker.name,
          isCustomSticker: false,
        };
        return [...elements, instance];
      });
      recordRecentSticker(sticker.id);
    },
    [mutatePageCanvas, recordRecentSticker],
  );

  const placeCustomStickerOnPage = useCallback(
    (page: NavSection, sticker: CustomSticker) => {
      mutatePageCanvas(page, (elements) => {
        const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
        const offset = (elements.length % 5) * 24;
        const instance: CanvasElement = {
          id: `ce-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'sticker',
          x: 48 + offset,
          y: 48 + offset,
          width: 110,
          height: 110,
          rotation: 0,
          opacity: 1,
          zIndex: maxZ + 1,
          locked: false,
          flipX: false,
          flipY: false,
          stickerId: sticker.id,
          src: sticker.dataUrl,
          label: sticker.name,
          isCustomSticker: true,
        };
        return [...elements, instance];
      });
      recordRecentSticker(sticker.id);
    },
    [mutatePageCanvas, recordRecentSticker],
  );

  const placePhotoOnPage = useCallback(
    (page: NavSection, photo: PhotoAsset) => {
      mutatePageCanvas(page, (elements) => {
        const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
        const offset = (elements.length % 4) * 28;
        const instance: CanvasElement = {
          id: `ce-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'photo',
          x: 36 + offset,
          y: 36 + offset,
          width: 190,
          height: 210,
          rotation: -2,
          opacity: 1,
          zIndex: maxZ + 1,
          locked: false,
          photoId: photo.id,
          src: photo.dataUrl,
          caption: photo.caption,
          date: photo.date,
          notes: photo.notes,
          frameStyle: photo.frameStyle,
          frameColor: photo.frameColor,
          frameBg: photo.frameBg,
          borderWidth: photo.borderWidth,
        };
        return [...elements, instance];
      });
    },
    [mutatePageCanvas],
  );

  const addTextOnPage = useCallback(
    (page: NavSection, text: string) => {
      mutatePageCanvas(page, (elements) => {
        const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
        const instance: CanvasElement = {
          id: `ce-${Date.now()}`,
          kind: 'text',
          x: 60,
          y: 60,
          width: 180,
          height: 60,
          rotation: 0,
          opacity: 1,
          zIndex: maxZ + 1,
          locked: false,
          text,
          textColor: '#3F3538',
          fontSize: 22,
          fontFamily: 'hand',
        };
        return [...elements, instance];
      });
    },
    [mutatePageCanvas],
  );

  const addDrawingOnPage = useCallback(
    (page: NavSection, pathData: string, strokeColor: string, strokeWidth: number) => {
      mutatePageCanvas(page, (elements) => {
        const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
        const instance: CanvasElement = {
          id: `ce-${Date.now()}`,
          kind: 'drawing',
          x: 0,
          y: 0,
          width: 600,
          height: 400,
          rotation: 0,
          opacity: 1,
          zIndex: maxZ + 1,
          locked: false,
          pathData,
          strokeColor,
          strokeWidth,
        };
        return [...elements, instance];
      });
    },
    [mutatePageCanvas],
  );

  const updateCanvasElement = useCallback(
    (page: NavSection, elementId: string, partial: Partial<CanvasElement>) => {
      mutatePageCanvas(page, (elements) =>
        elements.map((el) => (el.id === elementId ? { ...el, ...partial } : el)),
      );
    },
    [mutatePageCanvas],
  );

  const duplicateCanvasElement = useCallback(
    (page: NavSection, elementId: string) => {
      mutatePageCanvas(page, (elements) => {
        const target = elements.find((e) => e.id === elementId);
        if (!target) return elements;
        const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
        return [
          ...elements,
          {
            ...target,
            id: `ce-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            x: target.x + 20,
            y: target.y + 20,
            zIndex: maxZ + 1,
            locked: false,
          },
        ];
      });
    },
    [mutatePageCanvas],
  );

  const deleteCanvasElement = useCallback(
    (page: NavSection, elementId: string) => {
      mutatePageCanvas(page, (elements) => elements.filter((e) => e.id !== elementId));
    },
    [mutatePageCanvas],
  );

  const bringForward = useCallback(
    (page: NavSection, elementId: string) => {
      mutatePageCanvas(page, (elements) => {
        const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
        return elements.map((e) => (e.id === elementId ? { ...e, zIndex: maxZ + 1 } : e));
      });
    },
    [mutatePageCanvas],
  );

  const sendBackward = useCallback(
    (page: NavSection, elementId: string) => {
      mutatePageCanvas(page, (elements) => {
        const minZ = elements.reduce((m, e) => Math.min(m, e.zIndex), 1);
        return elements.map((e) =>
          e.id === elementId ? { ...e, zIndex: Math.max(0, minZ - 1) } : e,
        );
      });
    },
    [mutatePageCanvas],
  );

  const copyElement = useCallback((el: CanvasElement) => {
    setClipboardElement(el);
  }, []);

  const pasteElement = useCallback(
    (page: NavSection) => {
      if (!clipboardElement) return;
      mutatePageCanvas(page, (elements) => {
        const maxZ = elements.reduce((m, e) => Math.max(m, e.zIndex), 0);
        return [
          ...elements,
          {
            ...clipboardElement,
            id: `ce-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            x: clipboardElement.x + 24,
            y: clipboardElement.y + 24,
            zIndex: maxZ + 1,
            locked: false,
          },
        ];
      });
    },
    [clipboardElement, mutatePageCanvas],
  );

  const undoPage = useCallback(
    (page: NavSection) => {
      const stack = undoStackRef.current[page] ?? [];
      if (stack.length === 0) return;
      const previous = stack[stack.length - 1];
      undoStackRef.current[page] = stack.slice(0, -1);
      mutateCreative((prev) => {
        const current = prev.canvasByPage[page] ?? [];
        redoStackRef.current[page] = [...(redoStackRef.current[page] ?? []), current];
        return {
          ...prev,
          canvasByPage: { ...prev.canvasByPage, [page]: previous },
        };
      });
    },
    [mutateCreative],
  );

  const redoPage = useCallback(
    (page: NavSection) => {
      const stack = redoStackRef.current[page] ?? [];
      if (stack.length === 0) return;
      const next = stack[stack.length - 1];
      redoStackRef.current[page] = stack.slice(0, -1);
      mutateCreative((prev) => {
        const current = prev.canvasByPage[page] ?? [];
        undoStackRef.current[page] = [...(undoStackRef.current[page] ?? []), current];
        return {
          ...prev,
          canvasByPage: { ...prev.canvasByPage, [page]: next },
        };
      });
    },
    [mutateCreative],
  );

  const canUndo = useCallback(
    (page: NavSection) => (undoStackRef.current[page]?.length ?? 0) > 0,
    [],
  );

  const canRedo = useCallback(
    (page: NavSection) => (redoStackRef.current[page]?.length ?? 0) > 0,
    [],
  );

  const replaceCreativeData = useCallback(
    async (next: CreativeWorkspaceData) => {
      setCreative(next);
      latestCreativeRef.current = next;
      if (user) {
        await saveCreativeWorkspace(user.id, next);
        setAutosaveStatus('saved');
        setHasUnsavedChanges(false);
        setLastSavedAt(new Date().toISOString());
        void refreshStorageUsage();
      }
    },
    [user, refreshStorageUsage],
  );

  return (
    <CreativeContext.Provider
      value={{
        creative,
        autosaveStatus,
        autosaveError,
        hasUnsavedChanges,
        lastSavedAt,
        storageUsage,
        saveCreativeNow,
        refreshStorageUsage,
        creativeCanvasOpen,
        setCreativeCanvasOpen,
        stickerPickerOpen,
        setStickerPickerOpen,
        addPhoto,
        updatePhoto,
        deletePhoto,
        addCustomSticker,
        updateCustomSticker,
        deleteCustomSticker,
        toggleFavoriteSticker,
        recordRecentSticker,
        createCollection,
        deleteCollection,
        moveToTrash,
        restoreTrashItem,
        permanentlyDeleteTrashItem,
        emptyTrash,
        placeBuiltinStickerOnPage,
        placeCustomStickerOnPage,
        placePhotoOnPage,
        addTextOnPage,
        addDrawingOnPage,
        updateCanvasElement,
        duplicateCanvasElement,
        deleteCanvasElement,
        bringForward,
        sendBackward,
        clipboardElement,
        copyElement,
        pasteElement,
        undoPage,
        redoPage,
        canUndo,
        canRedo,
        replaceCreativeData,
      }}
    >
      {children}
    </CreativeContext.Provider>
  );
};

export function useCreative(): CreativeContextValue {
  const ctx = useContext(CreativeContext);
  if (!ctx) throw new Error('useCreative must be used inside CreativeProvider');
  return ctx;
}
