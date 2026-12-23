import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Edit3,
  Globe,
  MapPin,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import CollectionCard from '../components/CollectionCard';
import MasonryGrid from '../components/MasonryGrid';
import SaveToCollectionModal from '../components/SaveToCollectionModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getApiErrorMessage } from '../services/api';
import type { CollectionItem, Photo, UserProfile, UserSummary } from '../types';

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [tab, setTab] = useState<'photos' | 'collections'>('photos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveTarget, setSaveTarget] = useState<Photo | null>(null);

  // Follow list modal
  const [listModal, setListModal] = useState<{ title: string; users: UserSummary[] } | null>(null);

  // Edit profile modal
  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    setError('');
    Promise.all([
      api.get<UserProfile>(`/users/${username}`),
      api.get<Photo[]>(`/users/${username}/photos`),
      api.get<CollectionItem[]>(`/users/${username}/collections`),
    ])
      .then(([profRes, photoRes, colRes]) => {
        setProfile(profRes.data);
        setPhotos(photoRes.data);
        setCollections(colRes.data);
        setFullName(profRes.data.fullName || '');
        setBio(profRes.data.bio || '');
        setLocation(profRes.data.location || '');
        setWebsite(profRes.data.website || '');
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Photographer not found.')))
      .finally(() => setLoading(false));
  }, [username]);

  const toggleFollow = async () => {
    if (!profile) return;
    if (!user) {
      toast('Log in to follow photographers.', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = profile.isFollowing
        ? await api.delete<{ following: boolean; followersCount: number }>(`/users/${profile.id}/follow`)
        : await api.post<{ following: boolean; followersCount: number }>(`/users/${profile.id}/follow`);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              isFollowing: res.data.following,
              _count: { ...prev._count, followers: res.data.followersCount },
            }
          : prev,
      );
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const openFollowList = async (kind: 'followers' | 'following') => {
    if (!username) return;
    try {
      const res = await api.get<UserSummary[]>(`/users/${username}/${kind}`);
      setListModal({
        title: kind === 'followers' ? 'Followers' : 'Following',
        users: res.data,
      });
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch(`/users/me`, {
        fullName: fullName.trim(),
        bio: bio.trim(),
        location: location.trim(),
        website: website.trim() || undefined,
      });
      setProfile((prev) => (prev ? { ...prev, ...res.data } : prev));
      setUser((prev) => (prev ? { ...prev, ...res.data } : prev));
      setEditOpen(false);
      toast('Profile updated.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile((prev) => (prev ? { ...prev, avatar: res.data.avatar } : prev));
      setUser((prev) => (prev ? { ...prev, avatar: res.data.avatar } : prev));
      toast('Profile photo updated.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading) {
    return (
      <main className="page-shell flex justify-center py-24">
        <div className="w-7 h-7 rounded-full border-2 border-[#c7cbb0]/30 border-t-[#c7cbb0] animate-spin" />
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="page-shell text-center space-y-4">
        <span className="section-kicker">Not Found</span>
        <h1 className="text-3xl font-medium">{error || 'Photographer not found'}</h1>
        <Link to="/explore" className="button-outline">Back to Explore</Link>
      </main>
    );
  }

  const isOwner = user?.id === profile.id;

  return (
    <main className="page-shell space-y-12">
      {/* Header */}
      <section className="flex flex-col md:flex-row gap-8 items-start md:items-center pb-10 border-b border-white/10">
        <div className="relative group shrink-0">
          <Avatar src={profile.avatar} name={profile.fullName || profile.username} size="xl" />
          {isOwner && (
            <>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(e) => handleAvatarUpload(e.target.files?.[0] ?? null)}
              />
              <button
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploadingAvatar}
                title="Change profile photo"
                className="absolute inset-0 rounded-full bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition"
              >
                <Camera size={22} />
              </button>
            </>
          )}
        </div>

        <div className="flex-1 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#eeeae2]">
              {profile.fullName || profile.username}
            </h1>
            <span className="text-sm text-[#8f9086]">@{profile.username}</span>
          </div>

          {profile.bio && (
            <p className="text-sm text-[#b9bab0] max-w-2xl leading-relaxed">{profile.bio}</p>
          )}

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#9c9d93]">
            {profile.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="text-[#c7cbb0]" /> {profile.location}
              </span>
            )}
            {profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#c7cbb0] transition"
              >
                <Globe size={13} className="text-[#c7cbb0]" /> {profile.website.replace(/^https?:\/\//, '')}
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
            <span>
              <strong className="text-[#eeeae2]">{profile._count.photos}</strong>{' '}
              <span className="text-[#8f9086]">photographs</span>
            </span>
            <button onClick={() => openFollowList('followers')} className="hover:text-[#c7cbb0] transition">
              <strong className="text-[#eeeae2]">{profile._count.followers}</strong>{' '}
              <span className="text-[#8f9086]">followers</span>
            </button>
            <button onClick={() => openFollowList('following')} className="hover:text-[#c7cbb0] transition">
              <strong className="text-[#eeeae2]">{profile._count.following}</strong>{' '}
              <span className="text-[#8f9086]">following</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          {isOwner ? (
            <>
              <button onClick={() => setEditOpen(true)} className="button-outline">
                <Edit3 size={14} /> Edit profile
              </button>
              <Link to="/upload" className="button">
                <Upload size={14} /> Upload
              </Link>
            </>
          ) : (
            <button
              onClick={toggleFollow}
              className={profile.isFollowing ? 'button-outline' : 'button'}
            >
              {profile.isFollowing ? <UserCheck size={15} /> : <UserPlus size={15} />}
              {profile.isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-white/10">
        <button
          onClick={() => setTab('photos')}
          className={`pb-3.5 text-sm font-medium border-b-2 transition ${
            tab === 'photos'
              ? 'border-[#c7cbb0] text-[#eeeae2]'
              : 'border-transparent text-[#8f9086] hover:text-[#eeeae2]'
          }`}
        >
          Photographs ({photos.length})
        </button>
        <button
          onClick={() => setTab('collections')}
          className={`pb-3.5 text-sm font-medium border-b-2 transition ${
            tab === 'collections'
              ? 'border-[#c7cbb0] text-[#eeeae2]'
              : 'border-transparent text-[#8f9086] hover:text-[#eeeae2]'
          }`}
        >
          Collections ({collections.length})
        </button>
      </div>

      {tab === 'photos' ? (
        photos.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#161714] p-14 text-center space-y-3">
            <Camera size={28} className="mx-auto text-[#6f7068]" />
            <p className="text-neutral-300">No photographs uploaded yet.</p>
            {isOwner && (
              <Link to="/upload" className="button mt-2">
                Upload your first photograph
              </Link>
            )}
          </div>
        ) : (
          <MasonryGrid photos={photos} onSaveClick={(p) => setSaveTarget(p)} />
        )
      ) : collections.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#161714] p-14 text-center space-y-3">
          <p className="text-neutral-300">No collections yet.</p>
          {isOwner && (
            <Link to="/collections" className="button-outline mt-2">
              Manage collections
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => (
            <CollectionCard key={col.id} collection={col} />
          ))}
        </div>
      )}

      {saveTarget && (
        <SaveToCollectionModal photo={saveTarget} onClose={() => setSaveTarget(null)} />
      )}

      {/* Followers / Following Modal */}
      {listModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#171815] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="text-base font-medium">{listModal.title}</h3>
              <button onClick={() => setListModal(null)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-white/[0.06]">
              {listModal.users.length === 0 ? (
                <p className="p-6 text-sm text-neutral-400 text-center">No photographers here yet.</p>
              ) : (
                listModal.users.map((u) => (
                  <Link
                    key={u.id}
                    to={`/profile/${u.username}`}
                    onClick={() => setListModal(null)}
                    className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.03] transition"
                  >
                    <Avatar src={u.avatar} name={u.fullName || u.username} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#eeeae2] truncate">{u.fullName || u.username}</p>
                      <p className="text-xs text-[#8f9086] truncate">@{u.username}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#171815] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Edit profile</h3>
              <button type="button" onClick={() => setEditOpen(false)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Full name</span>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={120}
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Bio</span>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={600}
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0] resize-none"
              />
            </label>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Location</span>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={120}
                placeholder="City, Country"
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
            <label className="block space-y-1 text-xs text-[#c5c5ba]">
              <span>Website / social URL</span>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yourportfolio.com"
                className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditOpen(false)} className="button-outline">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="button">
                {saving ? 'Saving...' : 'Save profile'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
