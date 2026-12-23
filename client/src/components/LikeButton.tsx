import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { formatCount, getApiErrorMessage } from '../services/api';

export default function LikeButton({
  photoId,
  initialLiked,
  initialCount,
  onChange,
}: {
  photoId: number;
  initialLiked: boolean;
  initialCount: number;
  onChange?: (liked: boolean, count: number) => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!user) {
      toast('Log in to like photographs.', 'info');
      navigate('/login');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const res = liked
        ? await api.delete<{ liked: boolean; likesCount: number }>(`/photos/${photoId}/like`)
        : await api.post<{ liked: boolean; likesCount: number }>(`/photos/${photoId}/like`);
      setLiked(res.data.liked);
      setCount(res.data.likesCount);
      onChange?.(res.data.liked, res.data.likesCount);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border transition ${
        liked
          ? 'bg-[#c7cbb0] text-[#151611] border-[#c7cbb0]'
          : 'bg-transparent text-[#eeeae2] border-white/20 hover:border-[#c7cbb0]'
      }`}
    >
      <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
      <span>{liked ? 'Liked' : 'Like'}</span>
      <span className={liked ? 'opacity-70' : 'text-neutral-400'}>{formatCount(count)}</span>
    </button>
  );
}
