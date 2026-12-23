import { useState } from 'react';
import { Bookmark, Heart, Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { formatCount, getApiErrorMessage } from '../services/api';
import type { Photo } from '../types';

export default function PhotoCard({
  photo,
  onSaveClick,
  onLikeChange,
}: {
  photo: Photo;
  onSaveClick?: (photo: Photo) => void;
  onLikeChange?: (photoId: number, liked: boolean, likesCount: number) => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(Boolean(photo.isLiked));
  const [likesCount, setLikesCount] = useState(photo._count.likes);
  const [busy, setBusy] = useState(false);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Please log in to like photographs.', 'info');
      navigate('/login');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const res = liked
        ? await api.delete<{ liked: boolean; likesCount: number }>(`/photos/${photo.id}/like`)
        : await api.post<{ liked: boolean; likesCount: number }>(`/photos/${photo.id}/like`);
      setLiked(res.data.liked);
      setLikesCount(res.data.likesCount);
      onLikeChange?.(photo.id, res.data.liked, res.data.likesCount);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Please log in to save photographs to collections.', 'info');
      navigate('/login');
      return;
    }
    onSaveClick?.(photo);
  };

  const isTall =
    photo.width && photo.height ? photo.height / photo.width > 1.05 : photo.id % 3 === 0;

  return (
    <article className="group break-inside-avoid mb-5">
      <Link to={`/photos/${photo.id}`} className="block">
        <div className="relative overflow-hidden rounded-xl bg-[#1c1d18] shadow-lg shadow-black/30">
          <img
            src={photo.imageUrl}
            alt={photo.title}
            loading="lazy"
            className={`w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
              isTall ? 'aspect-[4/5]' : 'aspect-[4/3]'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {photo.visibility === 'PRIVATE' && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 border border-white/20 text-[10px] font-medium text-neutral-200 backdrop-blur-sm">
              <Lock size={10} /> Private
            </span>
          )}

          <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={handleLike}
              disabled={busy}
              aria-label={liked ? 'Unlike photograph' : 'Like photograph'}
              className={`w-9 h-9 rounded-full border backdrop-blur-sm flex items-center justify-center transition ${
                liked
                  ? 'bg-[#c7cbb0] border-[#c7cbb0] text-[#151611]'
                  : 'bg-black/55 border-white/30 text-white hover:bg-black/80'
              }`}
            >
              <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
            </button>
            {onSaveClick && (
              <button
                onClick={handleSave}
                aria-label="Save to collection"
                className="w-9 h-9 rounded-full border border-white/30 bg-black/55 text-white hover:bg-black/80 backdrop-blur-sm flex items-center justify-center transition"
              >
                <Bookmark size={15} />
              </button>
            )}
          </div>

          {photo.category && (
            <span className="absolute left-3 bottom-3 px-2.5 py-1 rounded-full bg-black/55 border border-white/15 text-[10px] tracking-wider uppercase text-[#eeeae2] backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
              {photo.category.name}
            </span>
          )}
        </div>
      </Link>

      <div className="flex items-start justify-between gap-2 pt-2.5 px-0.5">
        <div className="min-w-0">
          <Link
            to={`/photos/${photo.id}`}
            className="block text-[13px] font-medium text-[#eeeae2] truncate hover:text-[#c7cbb0] transition"
          >
            {photo.title}
          </Link>
          <Link
            to={`/profile/${photo.user.username}`}
            className="block text-[11px] text-[#8f9086] truncate hover:text-[#d5d4ca] transition"
          >
            by {photo.user.fullName || photo.user.username}
          </Link>
        </div>
        <button
          onClick={handleLike}
          className={`inline-flex items-center gap-1 text-[11px] shrink-0 pt-0.5 transition ${
            liked ? 'text-[#c7cbb0]' : 'text-[#8f9086] hover:text-[#eeeae2]'
          }`}
          aria-label="Likes count"
        >
          <Heart size={12} fill={liked ? 'currentColor' : 'none'} />
          <span>{formatCount(likesCount)}</span>
        </button>
      </div>
    </article>
  );
}
