import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Check, Images, Plus, X } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PhotoCard from '../components/PhotoCard';
import SaveToCollectionModal from '../components/SaveToCollectionModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { formatDate, getApiErrorMessage } from '../services/api';
import type { ChallengeDetail, Photo } from '../types';

export default function ChallengeDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [challenge, setChallenge] = useState<ChallengeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitOpen, setSubmitOpen] = useState(false);
  const [myPhotos, setMyPhotos] = useState<Photo[]>([]);
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [saveTarget, setSaveTarget] = useState<Photo | null>(null);

  const loadChallenge = () => {
    setLoading(true);
    api
      .get<ChallengeDetail>(`/challenges/${id}`)
      .then((res) => setChallenge(res.data))
      .catch((err) => setError(getApiErrorMessage(err, 'Challenge not found.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadChallenge();
  }, [id]);

  const openSubmitModal = async () => {
    if (!user) {
      toast('Please log in to submit a photograph.', 'info');
      navigate('/login');
      return;
    }
    setSubmitOpen(true);
    try {
      const res = await api.get<Photo[]>(`/users/${user.username}/photos`);
      setMyPhotos(res.data.filter((p) => p.visibility === 'PUBLIC'));
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleSubmitEntry = async (photoId: number) => {
    if (!challenge) return;
    setSubmittingId(photoId);
    try {
      await api.post(`/challenges/${challenge.id}/entries`, { photoId });
      toast('Photograph submitted to challenge!');
      setSubmitOpen(false);
      loadChallenge();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleWithdraw = async (photoId: number) => {
    if (!challenge || !window.confirm('Withdraw this entry from the challenge?')) return;
    try {
      await api.delete(`/challenges/${challenge.id}/entries/${photoId}`);
      toast('Entry withdrawn.');
      loadChallenge();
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

  if (error || !challenge) {
    return (
      <main className="page-shell text-center space-y-4">
        <h1 className="text-3xl font-medium">{error || 'Challenge not found'}</h1>
        <Link to="/challenges" className="button-outline"><ArrowLeft size={14} /> All challenges</Link>
      </main>
    );
  }

  const submittedIds = new Set(challenge.entries.map((e) => e.photoId));

  return (
    <main className="page-shell space-y-12">
      <Link to="/challenges" className="inline-flex items-center gap-2 text-xs text-[#9e9f95] hover:text-white transition">
        <ArrowLeft size={14} /> All challenges
      </Link>

      {/* Hero card */}
      <section className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#161714]">
        {challenge.coverImage && (
          <img
            src={challenge.coverImage}
            alt={challenge.title}
            className="w-full h-72 sm:h-96 object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111210] via-[#111210]/60 to-transparent" />
        <div className="relative sm:absolute sm:inset-x-0 sm:bottom-0 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-full bg-[#c7cbb0] text-[#151611] text-[10px] font-bold uppercase tracking-wider">
                {challenge.status}
              </span>
              <span className="text-[11px] uppercase tracking-[2px] text-[#d5d7c4] font-semibold">
                {challenge.theme}
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-medium tracking-[-1.8px]">{challenge.title}</h1>
            <p className="text-sm text-[#c7c6bc] leading-relaxed">{challenge.description}</p>
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#b2b3a8] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} /> {formatDate(challenge.startDate)} – {formatDate(challenge.endDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Images size={13} /> {challenge.entries.length} entries
              </span>
            </div>
          </div>

          {challenge.status === 'active' && (
            <button onClick={openSubmitModal} className="button shrink-0">
              <Plus size={16} /> Submit entry
            </button>
          )}
        </div>
      </section>

      {/* Entries */}
      <section className="space-y-6">
        <h2 className="text-2xl font-medium">
          Participant <em className="font-serif-editorial italic text-[#c7cbb0]">entries.</em>
        </h2>
        {challenge.entries.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#161714] p-14 text-center space-y-3">
            <p className="text-neutral-300">No entries submitted yet.</p>
            {challenge.status === 'active' && (
              <button onClick={openSubmitModal} className="button-outline">
                Be the first to submit
              </button>
            )}
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
            {challenge.entries.map((entry) => {
              const canWithdraw = user && (user.id === entry.userId || user.role === 'ADMIN');
              return (
                <div key={entry.id} className="break-inside-avoid">
                  <PhotoCard
                    photo={entry.photo}
                    onSaveClick={(p) => setSaveTarget(p)}
                  />
                  {canWithdraw && (
                    <button
                      onClick={() => handleWithdraw(entry.photoId)}
                      className="mb-4 -mt-3 text-[11px] text-[#8f9086] hover:text-red-300 transition"
                    >
                      Withdraw entry
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {submitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#171815] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="text-base font-medium">Select a public photograph to submit</h3>
              <button onClick={() => setSubmitOpen(false)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 max-h-[65vh] overflow-y-auto">
              {myPhotos.length === 0 ? (
                <div className="text-center py-8 space-y-3">
                  <p className="text-sm text-neutral-400">You don’t have any public photographs yet.</p>
                  <Link to="/upload" className="button">Upload a photograph</Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {myPhotos.map((photo) => {
                    const already = submittedIds.has(photo.id);
                    return (
                      <button
                        key={photo.id}
                        disabled={already || submittingId === photo.id}
                        onClick={() => handleSubmitEntry(photo.id)}
                        className={`relative rounded-xl overflow-hidden border text-left group transition ${
                          already
                            ? 'border-[#c7cbb0]/50 opacity-60 cursor-not-allowed'
                            : 'border-white/10 hover:border-[#c7cbb0]'
                        }`}
                      >
                        <img src={photo.imageUrl} alt={photo.title} className="aspect-square w-full object-cover" />
                        <div className="p-2 bg-[#141512]">
                          <p className="text-xs text-[#eeeae2] truncate">{photo.title}</p>
                        </div>
                        {already && (
                          <span className="absolute right-2 top-2 w-6 h-6 rounded-full bg-[#c7cbb0] text-[#151611] flex items-center justify-center">
                            <Check size={13} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {saveTarget && (
        <SaveToCollectionModal photo={saveTarget} onClose={() => setSaveTarget(null)} />
      )}
    </main>
  );
}
