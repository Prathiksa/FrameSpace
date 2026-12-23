import { useEffect, useState } from 'react';
import { Calendar, Images, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { formatDate } from '../services/api';
import type { Challenge } from '../types';

const STATUS_BADGE = {
  active: 'bg-[#c7cbb0] text-[#151611]',
  upcoming: 'bg-white/10 text-[#eeeae2] border border-white/20',
  completed: 'bg-[#22231e] text-[#9b9c92] border border-white/10',
};

export default function Challenges() {
  const [filter, setFilter] = useState<'all' | 'active' | 'upcoming' | 'completed'>('all');
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get<Challenge[]>('/challenges', {
        params: filter === 'all' ? {} : { status: filter },
      })
      .then((res) => setChallenges(res.data))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <main className="page-shell space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <span className="section-kicker">Community Prompts</span>
        <h1 className="text-4xl sm:text-6xl font-medium tracking-[-2px] mt-3 mb-3">
          Photography{' '}
          <em className="font-serif-editorial italic text-[#c7cbb0]">challenges.</em>
        </h1>
        <p className="text-sm sm:text-base text-[#a5a69b]">
          Explore themed visual prompts, submit your best frames, and see how fellow photographers interpret the same story.
        </p>
      </div>

      <div className="flex justify-center flex-wrap gap-2">
        {(['all', 'active', 'upcoming', 'completed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-full text-xs capitalize border transition ${
              filter === status
                ? 'bg-[#c7cbb0] text-[#151611] border-[#c7cbb0] font-semibold'
                : 'border-white/15 text-[#a9aa9e] hover:border-white/35 hover:text-white'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-6 h-6 rounded-full border-2 border-[#c7cbb0]/30 border-t-[#c7cbb0] animate-spin" />
        </div>
      ) : challenges.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#161714] p-16 text-center space-y-2">
          <Trophy size={28} className="mx-auto text-[#6f7068]" />
          <p className="text-neutral-300">No {filter === 'all' ? '' : filter} challenges right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((ch) => (
            <Link
              key={ch.id}
              to={`/challenges/${ch.id}`}
              className="group rounded-2xl border border-white/10 bg-[#161714] overflow-hidden hover:border-[#c7cbb0]/50 transition flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#1e1f1a] overflow-hidden">
                {ch.coverImage && (
                  <img
                    src={ch.coverImage}
                    alt={ch.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    loading="lazy"
                  />
                )}
                <span
                  className={`absolute left-3 top-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${STATUS_BADGE[ch.status]}`}
                >
                  {ch.status}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[2px] text-[#b6b99f] font-semibold">
                    {ch.theme}
                  </p>
                  <h2 className="text-xl font-medium text-[#eeeae2] mt-1 group-hover:text-[#c7cbb0] transition">
                    {ch.title}
                  </h2>
                </div>
                <p className="text-xs text-[#a5a69b] line-clamp-2 leading-relaxed flex-1">
                  {ch.description}
                </p>
                <div className="flex items-center justify-between text-[11px] text-[#8f9086] pt-3 border-t border-white/[0.07]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={12} /> {formatDate(ch.startDate)} – {formatDate(ch.endDate)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Images size={12} /> {ch._count.entries}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
