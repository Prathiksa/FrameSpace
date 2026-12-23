import { useState } from 'react';
import { MapPin, UserCheck, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getApiErrorMessage } from '../services/api';
import type { UserSummary } from '../types';
import Avatar from './Avatar';

export default function UserCard({
  creator,
  showPreview = false,
}: {
  creator: UserSummary;
  showPreview?: boolean;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [following, setFollowing] = useState(Boolean(creator.isFollowing));
  const [followersCount, setFollowersCount] = useState(creator._count?.followers ?? 0);
  const [busy, setBusy] = useState(false);

  const isMe = user?.id === creator.id;

  const toggleFollow = async () => {
    if (!user) {
      toast('Please log in to follow photographers.', 'info');
      navigate('/login');
      return;
    }
    if (busy || isMe) return;
    setBusy(true);
    try {
      const res = following
        ? await api.delete<{ following: boolean; followersCount: number }>(`/users/${creator.id}/follow`)
        : await api.post<{ following: boolean; followersCount: number }>(`/users/${creator.id}/follow`);
      setFollowing(res.data.following);
      setFollowersCount(res.data.followersCount);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#161714] p-5 flex flex-col gap-4 hover:border-white/25 transition">
      {showPreview && creator.photos && creator.photos.length > 0 && (
        <Link to={`/profile/${creator.username}`} className="grid grid-cols-3 gap-1.5 rounded-lg overflow-hidden">
          {creator.photos.slice(0, 3).map((p) => (
            <img
              key={p.id}
              src={p.imageUrl}
              alt={p.title}
              className="aspect-square w-full object-cover bg-[#23241e]"
              loading="lazy"
            />
          ))}
        </Link>
      )}
      <div className="flex items-center justify-between gap-3">
        <Link to={`/profile/${creator.username}`} className="flex items-center gap-3 min-w-0">
          <Avatar src={creator.avatar} name={creator.fullName || creator.username} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#eeeae2] truncate">
              {creator.fullName || creator.username}
            </p>
            <p className="text-xs text-[#8f9086] truncate">@{creator.username}</p>
          </div>
        </Link>
        {!isMe && (
          <button
            onClick={toggleFollow}
            disabled={busy}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
              following
                ? 'border-white/20 text-[#d6d5ca] hover:border-red-400/50 hover:text-red-200'
                : 'border-[#c7cbb0] bg-[#c7cbb0] text-[#151611] hover:bg-[#e1e3d2]'
            }`}
          >
            {following ? <UserCheck size={13} /> : <UserPlus size={13} />}
            {following ? 'Following' : 'Follow'}
          </button>
        )}
      </div>
      {creator.location && (
        <p className="flex items-center gap-1.5 text-xs text-[#8f9086]">
          <MapPin size={12} /> {creator.location}
        </p>
      )}
      <div className="flex items-center gap-4 text-xs text-[#a5a69b] pt-2 border-t border-white/[0.06]">
        <span><strong className="text-[#eeeae2]">{creator._count?.photos ?? 0}</strong> frames</span>
        <span><strong className="text-[#eeeae2]">{followersCount}</strong> followers</span>
      </div>
    </div>
  );
}
