import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Camera, FolderHeart, Images, Trophy, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CardRowSkeleton, PhotoGridSkeleton } from '../components/LoadingSkeleton';
import MasonryGrid from '../components/MasonryGrid';
import SaveToCollectionModal from '../components/SaveToCollectionModal';
import UserCard from '../components/UserCard';
import api, { formatCount } from '../services/api';
import type { Category, CommunityStats, Photo, UserSummary } from '../types';

export default function Home() {
  const [featured, setFeatured] = useState<Photo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [photographers, setPhotographers] = useState<UserSummary[]>([]);
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveTarget, setSaveTarget] = useState<Photo | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<Photo[]>('/photos/featured?limit=8'),
      api.get<Category[]>('/categories'),
      api.get<UserSummary[]>('/users/featured?limit=4'),
      api.get<CommunityStats>('/photos/stats'),
    ])
      .then(([featRes, catRes, userRes, statRes]) => {
        setFeatured(featRes.data);
        setCategories(catRes.data);
        setPhotographers(userRes.data);
        setStats(statRes.data);
      })
      .catch(() => {
        // Leave graceful empty states if API is temporarily unreachable
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[620px] h-[min(780px,calc(100vh-74px))] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(12,14,12,0.95) 0%, rgba(12,14,12,0.75) 45%, rgba(12,14,12,0.18) 100%), linear-gradient(0deg, #111210 0%, transparent 28%), url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=2200&q=85')`,
          }}
        />
        <div className="relative max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 py-16">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-[10px] tracking-[2.4px] text-[#b6b99f] font-bold uppercase">
              <span className="w-8 h-px bg-[#b6b99f]" />
              A Community for Photographers
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-[78px] font-medium leading-[1.03] tracking-[-2.5px] sm:tracking-[-3.5px] mt-6 mb-5 text-[#eeeae2]">
              A Space for Every{' '}
              <em className="font-serif-editorial italic font-medium text-[#c7cbb0]">
                Perspective.
              </em>
            </h1>
            <p className="text-base sm:text-[17px] text-[#c2c1b8] leading-relaxed max-w-lg">
              Share your photographs, discover independent visual storytellers, curate collections, and enter seasonal community challenges.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-8">
              <Link to="/explore" className="button">
                Explore Photography <ArrowUpRight size={16} />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 text-sm text-[#eeeae2] hover:border-[#c7cbb0] hover:text-[#c7cbb0] transition"
              >
                Join the Community <ArrowDownRight size={16} />
              </Link>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#a6a69c] mt-12">
              <Camera size={14} className="text-[#c7cbb0]" />
              <span>Curated editorial photography · Zero noise</span>
            </div>
          </div>
        </div>
      </section>

      {/* Community Stats */}
      <section className="border-y border-white/[0.08] bg-[#141512]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-1.5">
            <Users size={18} className="text-[#c7cbb0]" />
            <p className="text-3xl font-medium tracking-tight text-[#eeeae2]">
              {stats ? formatCount(stats.photographers) : '—'}
            </p>
            <p className="text-xs text-[#8f9086] uppercase tracking-wider">Photographers</p>
          </div>
          <div className="space-y-1.5">
            <Images size={18} className="text-[#c7cbb0]" />
            <p className="text-3xl font-medium tracking-tight text-[#eeeae2]">
              {stats ? formatCount(stats.photographs) : '—'}
            </p>
            <p className="text-xs text-[#8f9086] uppercase tracking-wider">Photographs</p>
          </div>
          <div className="space-y-1.5">
            <FolderHeart size={18} className="text-[#c7cbb0]" />
            <p className="text-3xl font-medium tracking-tight text-[#eeeae2]">
              {stats ? formatCount(stats.collections) : '—'}
            </p>
            <p className="text-xs text-[#8f9086] uppercase tracking-wider">Collections</p>
          </div>
          <div className="space-y-1.5">
            <Trophy size={18} className="text-[#c7cbb0]" />
            <p className="text-3xl font-medium tracking-tight text-[#eeeae2]">
              {stats ? formatCount(stats.activeChallenges) : '—'}
            </p>
            <p className="text-xs text-[#8f9086] uppercase tracking-wider">Active Challenges</p>
          </div>
        </div>
      </section>

      {/* Featured Photography */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="section-kicker">A Few Frames to Inspire</span>
            <h2 className="text-4xl sm:text-5xl font-medium tracking-[-1.8px] mt-3">
              Featured{' '}
              <em className="font-serif-editorial italic text-[#c7cbb0]">perspectives.</em>
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm text-[#c7cbb0] hover:text-white transition"
          >
            View all photographs <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading ? (
          <PhotoGridSkeleton count={8} />
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#161714] p-12 text-center text-neutral-400">
            No featured photographs yet. Be the first to upload a frame.
          </div>
        ) : (
          <MasonryGrid
            photos={featured}
            columns="compact"
            onSaveClick={(photo) => setSaveTarget(photo)}
          />
        )}
      </section>

      {/* Popular Categories */}
      {categories.length > 0 && (
        <section className="border-t border-white/[0.08] bg-[#141512]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="section-kicker">Browse by Craft</span>
                <h2 className="text-4xl sm:text-5xl font-medium tracking-[-1.8px] mt-3">
                  Popular{' '}
                  <em className="font-serif-editorial italic text-[#c7cbb0]">categories.</em>
                </h2>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 text-sm text-[#c7cbb0] hover:text-white transition"
              >
                Explore all <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/explore?category=${cat.slug}`}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#1e1f1a] border border-white/10"
                >
                  {cat.coverImage && (
                    <img
                      src={cat.coverImage}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="text-base font-medium text-[#eeeae2] group-hover:text-[#c7cbb0] transition">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-neutral-300 mt-0.5">
                      {cat._count?.photos ?? 0} frames
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Photographers */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="section-kicker">Voices Behind the Lens</span>
            <h2 className="text-4xl sm:text-5xl font-medium tracking-[-1.8px] mt-3">
              Featured{' '}
              <em className="font-serif-editorial italic text-[#c7cbb0]">photographers.</em>
            </h2>
          </div>
        </div>
        {loading ? (
          <CardRowSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {photographers.map((creator) => (
              <UserCard key={creator.id} creator={creator} showPreview />
            ))}
          </div>
        )}
      </section>

      {/* Join Banner */}
      <section className="bg-[#c4c8ad] text-[#171812]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <span className="text-[10px] tracking-[2.4px] font-bold uppercase text-[#505540]">
              Your Perspective Belongs Here
            </span>
            <h2 className="text-5xl sm:text-6xl font-medium tracking-[-2.5px] leading-[1.03] mt-4">
              See something.
              <br />
              <em className="font-serif-editorial italic text-[#4c513e]">Share something.</em>
            </h2>
            <p className="text-sm text-[#4f5345] mt-4 max-w-md">
              Build your portfolio, follow fellow artists, collect inspiration, and join open photography challenges.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#171812] text-[#f1f0e8] text-sm font-semibold hover:bg-[#2b2d22] transition"
            >
              Join the community <ArrowUpRight size={16} />
            </Link>
            <Link
              to="/challenges"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#171812]/30 text-[#171812] text-sm font-semibold hover:bg-[#171812]/10 transition"
            >
              View challenges
            </Link>
          </div>
        </div>
      </section>

      {saveTarget && (
        <SaveToCollectionModal photo={saveTarget} onClose={() => setSaveTarget(null)} />
      )}
    </>
  );
}
