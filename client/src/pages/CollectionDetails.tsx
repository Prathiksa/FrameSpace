import { useEffect, useState } from 'react';
import { ArrowLeft, Edit3, Globe, Lock, Trash2, X } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import PhotoCard from '../components/PhotoCard';
import { useToast } from '../context/ToastContext';
import api, { getApiErrorMessage } from '../services/api';
import type { CollectionDetail } from '../types';

export default function CollectionDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [collection, setCollection] = useState<CollectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get<CollectionDetail>(`/collections/${id}`)
      .then((res) => {
        setCollection(res.data);
        setName(res.data.name);
        setDescription(res.data.description || '');
        setIsPublic(res.data.isPublic);
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Collection not found.')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collection) return;
    setSaving(true);
    try {
      const res = await api.patch(`/collections/${collection.id}`, {
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });
      setCollection((prev) => (prev ? { ...prev, ...res.data } : prev));
      setEditOpen(false);
      toast('Collection updated.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!collection || !window.confirm('Delete this collection?')) return;
    try {
      await api.delete(`/collections/${collection.id}`);
      toast('Collection deleted.');
      navigate('/collections');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleRemovePhoto = async (photoId: number) => {
    if (!collection) return;
    try {
      await api.delete(`/collections/${collection.id}/photos/${photoId}`);
      setCollection((prev) =>
        prev
          ? {
              ...prev,
              photos: prev.photos.filter((p) => p.id !== photoId),
              _count: { photos: Math.max(0, prev._count.photos - 1) },
            }
          : prev,
      );
      toast('Removed from collection.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  if (loading) {
    return (
      <main className="page-shell flex justify-center py-24">
        <div className="w-7 h-7 rounded-full border-2 border-[#c7cbb0]/30 border-t-[#c7cbb0] animate-spin" />
      </main>
    );
  }

  if (error || !collection) {
    return (
      <main className="page-shell text-center space-y-4">
        <h1 className="text-3xl font-medium">{error || 'Collection not found'}</h1>
        <Link to="/explore" className="button-outline"><ArrowLeft size={14} /> Explore</Link>
      </main>
    );
  }

  return (
    <main className="page-shell space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-[#8f9086]">
            {collection.isPublic ? <Globe size={13} /> : <Lock size={13} className="text-[#c7cbb0]" />}
            <span>{collection.isPublic ? 'Public collection' : 'Private collection'}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-medium tracking-[-1.8px]">{collection.name}</h1>
          {collection.description && (
            <p className="text-sm text-[#a5a69b] max-w-2xl">{collection.description}</p>
          )}
          {collection.user && (
            <Link to={`/profile/${collection.user.username}`} className="inline-flex items-center gap-2 pt-1 text-xs text-[#c7cbb0] hover:underline">
              <Avatar src={collection.user.avatar} name={collection.user.fullName || collection.user.username} size="xs" />
              Curated by @{collection.user.username}
            </Link>
          )}
        </div>

        {collection.isOwner && (
          <div className="flex gap-2">
            <button onClick={() => setEditOpen(true)} className="button-outline">
              <Edit3 size={14} /> Edit
            </button>
            <button onClick={handleDelete} className="button-outline border-red-500/30 text-red-300 hover:border-red-400">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>

      {collection.photos.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#161714] p-16 text-center space-y-3">
          <p className="text-neutral-300">No photographs in this collection yet.</p>
          <Link to="/explore" className="button-outline">Discover photographs</Link>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
          {collection.photos.map((photo) => (
            <div key={photo.id} className="relative break-inside-avoid">
              <PhotoCard photo={photo} />
              {collection.isOwner && (
                <button
                  onClick={() => handleRemovePhoto(photo.id)}
                  className="mb-4 -mt-3 text-[11px] text-[#8f9086] hover:text-red-300 transition"
                >
                  Remove from collection
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleUpdate}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#171815] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Edit collection</h3>
              <button type="button" onClick={() => setEditOpen(false)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Name</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Description</span>
              <textarea
                rows={3}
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
              Public collection
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditOpen(false)} className="button-outline">Cancel</button>
              <button type="submit" disabled={saving} className="button">
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
