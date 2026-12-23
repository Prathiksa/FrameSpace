import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Lock, Globe, UploadCloud, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import api, { getApiErrorMessage } from '../services/api';
import type { Category, Photo, PhotoVisibility } from '../types';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_MB = 10;

export default function Upload() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState('');
  const [visibility, setVisibility] = useState<PhotoVisibility>('PUBLIC');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<Category[]>('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFilePick = (picked: File | null) => {
    setError('');
    if (!picked) return;
    if (!ALLOWED_TYPES.includes(picked.type)) {
      setError('Please select a JPEG, PNG, WebP, or AVIF image.');
      return;
    }
    if (picked.size > MAX_MB * 1024 * 1024) {
      setError(`Image file must be ${MAX_MB} MB or smaller.`);
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!file) {
      setError('Please choose a photograph to upload.');
      return;
    }
    if (title.trim().length < 2) {
      setError('Please enter a title (at least 2 characters).');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title.trim());
    if (description.trim()) formData.append('description', description.trim());
    if (categoryId) formData.append('categoryId', categoryId);
    if (tags.trim()) formData.append('tags', tags.trim());
    formData.append('visibility', visibility);

    setSubmitting(true);
    try {
      const res = await api.post<Photo>('/photos', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast('Photograph published to FrameSpace!');
      navigate(`/photos/${res.data.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell max-w-5xl">
      <div className="mb-10">
        <span className="section-kicker">Publish Your Work</span>
        <h1 className="text-4xl sm:text-5xl font-medium tracking-[-1.8px] mt-2">
          Upload a{' '}
          <em className="font-serif-editorial italic text-[#c7cbb0]">photograph.</em>
        </h1>
        <p className="text-sm text-[#a5a69b] mt-2">
          Images are optimized and securely stored on Cloudinary. Supported formats: JPEG, PNG, WebP, AVIF (max {MAX_MB} MB).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Dropzone / Preview */}
        <div className="lg:col-span-6">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
          />
          {preview ? (
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#161714]">
              <img src={preview} alt="Preview" className="w-full max-h-[540px] object-contain bg-black" />
              <button
                type="button"
                onClick={() => {
                  if (preview) URL.revokeObjectURL(preview);
                  setFile(null);
                  setPreview(null);
                  if (fileRef.current) fileRef.current.value = '';
                }}
                aria-label="Remove image"
                className="absolute right-3 top-3 w-9 h-9 rounded-full bg-black/75 border border-white/25 text-white flex items-center justify-center hover:bg-red-600 transition"
              >
                <X size={16} />
              </button>
              <div className="px-4 py-3 border-t border-white/10 text-xs text-neutral-400 flex items-center justify-between">
                <span className="truncate">{file?.name}</span>
                <span>{file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : ''}</span>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFilePick(e.dataTransfer.files?.[0] ?? null);
              }}
              className="aspect-[4/5] rounded-2xl border-2 border-dashed border-white/20 hover:border-[#c7cbb0]/60 bg-[#161714] flex flex-col items-center justify-center text-center p-8 cursor-pointer transition gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-[#22241d] border border-[#c7cbb0]/30 flex items-center justify-center text-[#c7cbb0]">
                <ImagePlus size={28} />
              </div>
              <div className="space-y-1">
                <p className="text-base font-medium text-[#eeeae2]">
                  Drop your photograph here
                </p>
                <p className="text-xs text-[#8f9086]">or click to browse from your device</p>
              </div>
            </div>
          )}
        </div>

        {/* Metadata form */}
        <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#161714] p-6 sm:p-8 space-y-5">
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
            <span>Title *</span>
            <input
              required
              minLength={2}
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Morning Fog Over Spiti"
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0]"
            />
          </label>

          <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
            <span>Description</span>
            <textarea
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share the story, location, light, or camera notes behind this frame..."
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0] resize-none"
            />
          </label>

          <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
            <span>Category</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0]"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-xs text-[#c5c5ba]">
            <span>Tags (comma-separated)</span>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="alpine, morning, monochrome, 35mm"
              maxLength={500}
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-[#c7cbb0]"
            />
          </label>

          <div className="space-y-2">
            <span className="text-xs text-[#c5c5ba]">Visibility</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setVisibility('PUBLIC')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-medium transition ${
                  visibility === 'PUBLIC'
                    ? 'border-[#c7cbb0] bg-[#c7cbb0]/15 text-[#eeeae2]'
                    : 'border-white/15 text-[#8f9086] hover:border-white/30'
                }`}
              >
                <Globe size={14} /> Public
              </button>
              <button
                type="button"
                onClick={() => setVisibility('PRIVATE')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-medium transition ${
                  visibility === 'PRIVATE'
                    ? 'border-[#c7cbb0] bg-[#c7cbb0]/15 text-[#eeeae2]'
                    : 'border-white/15 text-[#8f9086] hover:border-white/30'
                }`}
              >
                <Lock size={14} /> Private
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="button w-full py-3.5">
            <UploadCloud size={17} />
            {submitting ? 'Uploading to Cloudinary...' : 'Publish photograph'}
          </button>
        </div>
      </form>
    </main>
  );
}
