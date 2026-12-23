import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Edit3,
  Eye,
  Flag,
  Globe,
  Lock,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import CommentSection from '../components/CommentSection';
import LikeButton from '../components/LikeButton';
import MasonryGrid from '../components/MasonryGrid';
import SaveToCollectionModal from '../components/SaveToCollectionModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { formatCount, formatDate, getApiErrorMessage } from '../services/api';
import type { Category, Photo, PhotoDetail, PhotoVisibility } from '../types';

export default function PhotoDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [photo, setPhoto] = useState<PhotoDetail | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [following, setFollowing] = useState(false);
  const [saveTarget, setSaveTarget] = useState<Photo | null>(null);

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editVisibility, setEditVisibility] = useState<PhotoVisibility>('PUBLIC');
  const [savingEdit, setSavingEdit] = useState(false);

  // Report modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get<PhotoDetail>(`/photos/${id}`)
      .then((res) => {
        setPhoto(res.data);
        setFollowing(res.data.isFollowingAuthor);
        setEditTitle(res.data.title);
        setEditDesc(res.data.description || '');
        setEditCategoryId(res.data.categoryId ? String(res.data.categoryId) : '');
        setEditTags(res.data.tags || '');
        setEditVisibility(res.data.visibility);
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Photograph not found.')))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    api
      .get<Category[]>('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => undefined);
  }, []);

  const canManage = Boolean(photo && user && (user.id === photo.userId || user.role === 'ADMIN'));

  const handleFollow = async () => {
    if (!photo) return;
    if (!user) {
      toast('Log in to follow photographers.', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = following
        ? await api.delete<{ following: boolean }>(`/users/${photo.userId}/follow`)
        : await api.post<{ following: boolean }>(`/users/${photo.userId}/follow`);
      setFollowing(res.data.following);
      toast(res.data.following ? `Following @${photo.user.username}` : `Unfollowed @${photo.user.username}`);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) return;
    setSavingEdit(true);
    try {
      const res = await api.patch<Photo>(`/photos/${photo.id}`, {
        title: editTitle.trim(),
        description: editDesc.trim(),
        categoryId: editCategoryId ? Number(editCategoryId) : null,
        tags: editTags.trim(),
        visibility: editVisibility,
      });
      setPhoto((prev) => (prev ? { ...prev, ...res.data } : prev));
      setEditOpen(false);
      toast('Photograph updated.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!photo) return;
    if (!window.confirm('Delete this photograph permanently?')) return;
    try {
      await api.delete(`/photos/${photo.id}`);
      toast('Photograph deleted.');
      navigate(`/profile/${photo.user.username}`);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo || !reportReason.trim()) return;
    setSubmittingReport(true);
    try {
      await api.post('/reports', { photoId: photo.id, reason: reportReason.trim() });
      setReportOpen(false);
      setReportReason('');
      toast('Report submitted for moderation review.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <main className="page-shell flex justify-center py-24">
        <div className="w-7 h-7 rounded-full border-2 border-[#c7cbb0]/30 border-t-[#c7cbb0] animate-spin" />
      </main>
    );
  }

  if (error || !photo) {
    return (
      <main className="page-shell text-center space-y-4">
        <span className="section-kicker">Unavailable</span>
        <h1 className="text-3xl font-medium">{error || 'Photograph not found'}</h1>
        <Link to="/explore" className="button-outline">
          <ArrowLeft size={15} /> Back to Explore
        </Link>
      </main>
    );
  }

  const tagList = photo.tags
    ? photo.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  return (
    <main className="page-shell space-y-16">
      <div className="space-y-6">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-xs text-[#9e9f95] hover:text-[#eeeae2] transition"
        >
          <ArrowLeft size={14} /> Back to Explore
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main image */}
          <div className="lg:col-span-8 rounded-2xl overflow-hidden bg-[#0a0b09] border border-white/10 shadow-2xl">
            <img
              src={photo.imageUrl}
              alt={photo.title}
              className="w-full max-h-[78vh] object-contain mx-auto"
            />
          </div>

          {/* Info panel */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Author */}
            <div className="rounded-2xl border border-white/10 bg-[#161714] p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <Link to={`/profile/${photo.user.username}`} className="flex items-center gap-3 min-w-0">
                  <Avatar src={photo.user.avatar} name={photo.user.fullName || photo.user.username} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#eeeae2] truncate">
                      {photo.user.fullName || photo.user.username}
                    </p>
                    <p className="text-xs text-[#8f9086] truncate">@{photo.user.username}</p>
                  </div>
                </Link>
                {user?.id !== photo.userId && (
                  <button
                    onClick={handleFollow}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                      following
                        ? 'border-white/20 text-[#d6d5ca]'
                        : 'border-[#c7cbb0] bg-[#c7cbb0] text-[#151611]'
                    }`}
                  >
                    {following ? <UserCheck size={13} /> : <UserPlus size={13} />}
                    {following ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {photo.category && (
                    <Link
                      to={`/explore?category=${photo.category.slug}`}
                      className="px-2.5 py-1 rounded-full border border-white/15 text-[10px] tracking-wider uppercase text-[#c7cbb0] hover:border-[#c7cbb0] transition"
                    >
                      {photo.category.name}
                    </Link>
                  )}
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/10 text-[10px] text-[#9c9d93]">
                    {photo.visibility === 'PUBLIC' ? <Globe size={10} /> : <Lock size={10} />}
                    {photo.visibility === 'PUBLIC' ? 'Public' : 'Private'}
                  </span>
                </div>
                <h1 className="text-2xl font-medium tracking-tight text-[#eeeae2]">
                  {photo.title}
                </h1>
                {photo.description && (
                  <p className="text-sm text-[#b4b5ab] mt-3 leading-relaxed whitespace-pre-wrap">
                    {photo.description}
                  </p>
                )}
              </div>

              {tagList.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tagList.map((tag) => (
                    <Link
                      key={tag}
                      to={`/explore?tag=${encodeURIComponent(tag)}`}
                      className="px-2.5 py-1 rounded-full bg-[#20211c] text-[11px] text-[#b4b5ab] hover:text-[#c7cbb0] transition"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-5 text-xs text-[#8f9086] pt-3 border-t border-white/[0.07]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={13} /> {formatDate(photo.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye size={13} /> {formatCount(photo.views)} views
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <LikeButton
                  photoId={photo.id}
                  initialLiked={Boolean(photo.isLiked)}
                  initialCount={photo._count.likes}
                />
                <button
                  onClick={() => {
                    if (!user) {
                      toast('Log in to save photographs.', 'info');
                      navigate('/login');
                      return;
                    }
                    setSaveTarget(photo);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm border border-white/20 text-[#eeeae2] hover:border-[#c7cbb0] transition"
                >
                  <Bookmark size={15} /> Save
                </button>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-white/[0.07]">
                {canManage && (
                  <>
                    <button
                      onClick={() => setEditOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#c7cbb0] hover:text-white px-3 py-1.5 rounded-full border border-white/15 transition"
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                    <button
                      onClick={handleDelete}
                      className="inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-red-200 px-3 py-1.5 rounded-full border border-red-500/30 transition"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </>
                )}
                {user && !canManage && (
                  <button
                    onClick={() => setReportOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#8f9086] hover:text-red-300 transition ml-auto"
                  >
                    <Flag size={13} /> Report
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Comments */}
      <div className="max-w-3xl">
        <CommentSection
          photoId={photo.id}
          comments={photo.comments}
          onCommentsChange={(comments) =>
            setPhoto((prev) => (prev ? { ...prev, comments } : prev))
          }
        />
      </div>

      {/* Related photographs */}
      {photo.related.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-white/[0.08]">
          <div>
            <span className="section-kicker">Keep Exploring</span>
            <h2 className="text-3xl font-medium tracking-tight mt-2">
              Related <em className="font-serif-editorial italic text-[#c7cbb0]">frames.</em>
            </h2>
          </div>
          <MasonryGrid
            photos={photo.related}
            columns="compact"
            onSaveClick={(p) => setSaveTarget(p)}
          />
        </section>
      )}

      {saveTarget && (
        <SaveToCollectionModal photo={saveTarget} onClose={() => setSaveTarget(null)} />
      )}

      {/* Edit Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#171815] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Edit photograph</h3>
              <button type="button" onClick={() => setEditOpen(false)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Title</span>
              <input
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Description</span>
              <textarea
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0] resize-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs text-[#c5c5ba]">
                <span>Category</span>
                <select
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                  className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
                >
                  <option value="">None</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1 text-xs text-[#c5c5ba]">
                <span>Visibility</span>
                <select
                  value={editVisibility}
                  onChange={(e) => setEditVisibility(e.target.value as PhotoVisibility)}
                  className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
                >
                  <option value="PUBLIC">Public</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Tags</span>
              <input
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditOpen(false)} className="button-outline">
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="button">
                {savingEdit ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleReport}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#171815] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Report photograph</h3>
              <button type="button" onClick={() => setReportOpen(false)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-neutral-400">
              Let our moderators know why this photograph may violate community guidelines.
            </p>
            <textarea
              required
              minLength={5}
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Describe the issue..."
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0] resize-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReportOpen(false)} className="button-outline">
                Cancel
              </button>
              <button type="submit" disabled={submittingReport} className="button">
                {submittingReport ? 'Submitting...' : 'Submit report'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
