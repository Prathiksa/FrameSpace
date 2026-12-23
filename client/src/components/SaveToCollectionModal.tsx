import { useEffect, useState } from 'react';
import { Check, FolderPlus, Lock, Globe, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import api, { getApiErrorMessage } from '../services/api';
import type { CollectionItem, Photo } from '../types';

export default function SaveToCollectionModal({
  photo,
  onClose,
}: {
  photo: Photo;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [newName, setNewName] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api
      .get<CollectionItem[]>('/collections/mine')
      .then((res) => setCollections(res.data))
      .catch((err) => toast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleAdd = async (collection: CollectionItem) => {
    setSavingId(collection.id);
    try {
      await api.post(`/collections/${collection.id}/photos`, { photoId: photo.id });
      toast(`Saved to "${collection.name}".`);
      onClose();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const created = await api.post<CollectionItem>('/collections', {
        name: newName.trim(),
        isPublic,
      });
      await api.post(`/collections/${created.data.id}/photos`, { photoId: photo.id });
      toast(`Created "${created.data.name}" and saved photograph.`);
      onClose();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#171815] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <img src={photo.imageUrl} alt={photo.title} className="w-10 h-10 rounded-lg object-cover shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#eeeae2]">Save to collection</h3>
              <p className="text-xs text-neutral-400 truncate">{photo.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-white p-1" aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="py-6 flex justify-center">
              <div className="w-5 h-5 rounded-full border-2 border-[#c7cbb0]/30 border-t-[#c7cbb0] animate-spin" />
            </div>
          ) : collections.length === 0 ? (
            <p className="text-sm text-neutral-400 text-center py-2">
              You don’t have any collections yet. Create one below.
            </p>
          ) : (
            <div className="space-y-2">
              {collections.map((col) => (
                <button
                  key={col.id}
                  onClick={() => handleAdd(col)}
                  disabled={savingId === col.id}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-white/10 hover:border-[#c7cbb0]/60 bg-[#1c1d19] transition text-left"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#eeeae2] truncate flex items-center gap-1.5">
                      {col.isPublic ? <Globe size={12} className="text-[#8f9086]" /> : <Lock size={12} className="text-[#c7cbb0]" />}
                      {col.name}
                    </p>
                    <p className="text-xs text-neutral-400">{col._count.photos} photographs</p>
                  </div>
                  <Check size={16} className="text-[#c7cbb0] opacity-70" />
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleCreate} className="pt-4 border-t border-white/10 space-y-3">
            <p className="text-xs font-medium tracking-wider uppercase text-[#b6b99f] flex items-center gap-1.5">
              <FolderPlus size={13} /> New collection
            </p>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Alpine Light, Quiet Portraits"
              className="w-full rounded-xl bg-[#111210] border border-white/15 px-3.5 py-2.5 text-sm text-[#eeeae2] outline-none focus:border-[#c7cbb0]"
              maxLength={120}
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="accent-[#c7cbb0]"
                />
                Public collection
              </label>
              <button
                type="submit"
                disabled={creating || !newName.trim()}
                className="px-4 py-2 rounded-full bg-[#c7cbb0] text-[#151611] text-xs font-semibold hover:bg-[#e1e3d2] disabled:opacity-40 transition"
              >
                {creating ? 'Creating...' : 'Create & Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
