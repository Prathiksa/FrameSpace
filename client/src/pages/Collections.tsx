import { useEffect, useState } from 'react';
import { FolderPlus, X } from 'lucide-react';
import CollectionCard from '../components/CollectionCard';
import { useToast } from '../context/ToastContext';
import api, { getApiErrorMessage } from '../services/api';
import type { CollectionItem } from '../types';

export default function Collections() {
  const { toast } = useToast();
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api
      .get<CollectionItem[]>('/collections/mine')
      .then((res) => setCollections(res.data))
      .catch((err) => toast(getApiErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const res = await api.post<CollectionItem>('/collections', {
        name: name.trim(),
        description: description.trim() || undefined,
        isPublic,
      });
      setCollections((prev) => [res.data, ...prev]);
      setName('');
      setDescription('');
      setIsPublic(true);
      setOpen(false);
      toast('Collection created.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="page-shell space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="section-kicker">Curated Inspiration</span>
          <h1 className="text-4xl sm:text-5xl font-medium tracking-[-1.8px] mt-2">
            My <em className="font-serif-editorial italic text-[#c7cbb0]">collections.</em>
          </h1>
        </div>
        <button onClick={() => setOpen(true)} className="button">
          <FolderPlus size={16} /> New collection
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-6 h-6 rounded-full border-2 border-[#c7cbb0]/30 border-t-[#c7cbb0] animate-spin" />
        </div>
      ) : collections.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#161714] p-16 text-center space-y-4">
          <p className="text-neutral-300 text-lg">You haven’t created any collections yet.</p>
          <p className="text-sm text-[#8f9086]">Organize photographs by mood, location, or visual project.</p>
          <button onClick={() => setOpen(true)} className="button">
            Create your first collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => (
            <CollectionCard key={col.id} collection={col} />
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#171815] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Create collection</h3>
              <button type="button" onClick={() => setOpen(false)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Name *</span>
              <input
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Monochrome Cities"
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Description</span>
              <textarea
                rows={3}
                maxLength={600}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0] resize-none"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="accent-[#c7cbb0]"
              />
              Make this collection public
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="button-outline">Cancel</button>
              <button type="submit" disabled={creating} className="button">
                {creating ? 'Creating...' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
