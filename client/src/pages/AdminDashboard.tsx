import { useCallback, useEffect, useState } from 'react';
import {
  Flag,
  Images,
  MessageSquare,
  Plus,
  Shield,
  Star,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import api, { formatDate, getApiErrorMessage } from '../services/api';
import type {
  AdminStats,
  Challenge,
  PaginatedResponse,
  Photo,
  ReportItem,
  ReportStatus,
  UserSummary,
} from '../types';

type Tab = 'users' | 'photos' | 'reports' | 'challenges';

export default function AdminDashboard() {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('users');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [reportFilter, setReportFilter] = useState<string>('');
  const [query, setQuery] = useState('');

  // New challenge form
  const [chTitle, setChTitle] = useState('');
  const [chTheme, setChTheme] = useState('');
  const [chDesc, setChDesc] = useState('');
  const [chCover, setChCover] = useState('');
  const [chStart, setChStart] = useState('');
  const [chEnd, setChEnd] = useState('');
  const [creatingCh, setCreatingCh] = useState(false);

  const loadStats = useCallback(() => {
    api.get<AdminStats>('/admin/stats').then((res) => setStats(res.data)).catch(() => undefined);
  }, []);

  const loadUsers = useCallback(() => {
    api
      .get<PaginatedResponse<UserSummary>>('/admin/users', { params: { q: query || undefined } })
      .then((res) => setUsers(res.data.items))
      .catch((err) => toast(getApiErrorMessage(err), 'error'));
  }, [query, toast]);

  const loadPhotos = useCallback(() => {
    api
      .get<PaginatedResponse<Photo>>('/admin/photos', { params: { q: query || undefined } })
      .then((res) => setPhotos(res.data.items))
      .catch((err) => toast(getApiErrorMessage(err), 'error'));
  }, [query, toast]);

  const loadReports = useCallback(() => {
    api
      .get<PaginatedResponse<ReportItem>>('/admin/reports', {
        params: { status: reportFilter || undefined },
      })
      .then((res) => setReports(res.data.items))
      .catch((err) => toast(getApiErrorMessage(err), 'error'));
  }, [reportFilter, toast]);

  const loadChallenges = useCallback(() => {
    api
      .get<Challenge[]>('/challenges')
      .then((res) => setChallenges(res.data))
      .catch((err) => toast(getApiErrorMessage(err), 'error'));
  }, [toast]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (tab === 'users') loadUsers();
    if (tab === 'photos') loadPhotos();
    if (tab === 'reports') loadReports();
    if (tab === 'challenges') loadChallenges();
  }, [tab, loadUsers, loadPhotos, loadReports, loadChallenges]);

  const toggleUserSuspend = async (u: UserSummary) => {
    try {
      await api.patch(`/admin/users/${u.id}`, { isSuspended: !u.isSuspended });
      toast(u.isSuspended ? `Restored @${u.username}` : `Suspended @${u.username}`);
      loadUsers();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const toggleUserRole = async (u: UserSummary) => {
    const nextRole = u.role === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      await api.patch(`/admin/users/${u.id}`, { role: nextRole });
      toast(`Updated @${u.username} role to ${nextRole}`);
      loadUsers();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const toggleFeatured = async (p: Photo) => {
    try {
      await api.patch(`/admin/photos/${p.id}`, { isFeatured: !p.isFeatured });
      toast(p.isFeatured ? 'Removed from featured.' : 'Marked as featured.');
      loadPhotos();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const deletePhoto = async (id: number) => {
    if (!window.confirm('Delete this photograph permanently?')) return;
    try {
      await api.delete(`/admin/photos/${id}`);
      toast('Photograph removed.');
      loadPhotos();
      loadStats();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const updateReportStatus = async (id: number, status: ReportStatus) => {
    try {
      await api.patch(`/admin/reports/${id}`, { status });
      toast(`Report marked ${status}.`);
      loadReports();
      loadStats();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const createChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCh(true);
    try {
      await api.post('/challenges', {
        title: chTitle.trim(),
        theme: chTheme.trim(),
        description: chDesc.trim(),
        coverImage: chCover.trim() || undefined,
        startDate: new Date(chStart).toISOString(),
        endDate: new Date(chEnd).toISOString(),
      });
      setChTitle('');
      setChTheme('');
      setChDesc('');
      setChCover('');
      setChStart('');
      setChEnd('');
      toast('Challenge created!');
      loadChallenges();
      loadStats();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setCreatingCh(false);
    }
  };

  const deleteChallenge = async (id: number) => {
    if (!window.confirm('Delete this challenge and all its entries?')) return;
    try {
      await api.delete(`/challenges/${id}`);
      toast('Challenge deleted.');
      loadChallenges();
      loadStats();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <main className="page-shell space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="section-kicker flex items-center gap-1.5">
            <Shield size={12} /> Moderation Console
          </span>
          <h1 className="text-4xl font-medium tracking-[-1.5px] mt-2">
            Admin <em className="font-serif-editorial italic text-[#c7cbb0]">dashboard.</em>
          </h1>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Users', value: stats?.totalUsers, icon: Users },
          { label: 'Photographs', value: stats?.totalPhotos, icon: Images },
          { label: 'Comments', value: stats?.totalComments, icon: MessageSquare },
          { label: 'Active Challenges', value: stats?.activeChallenges, icon: Trophy },
          { label: 'Pending Reports', value: stats?.pendingReports, icon: Flag },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-white/10 bg-[#161714] p-5 space-y-2">
            <Icon size={17} className="text-[#c7cbb0]" />
            <p className="text-3xl font-medium">{value ?? '—'}</p>
            <p className="text-xs text-[#8f9086]">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div className="flex gap-2 flex-wrap">
          {(['users', 'photos', 'reports', 'challenges'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setQuery('');
              }}
              className={`px-4 py-2 rounded-full text-xs capitalize transition border ${
                tab === t
                  ? 'bg-[#c7cbb0] text-[#151611] border-[#c7cbb0] font-semibold'
                  : 'border-white/15 text-[#a9aa9e] hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {(tab === 'users' || tab === 'photos') && (
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${tab}...`}
            className="rounded-full bg-[#171815] border border-white/15 px-4 py-2 text-xs text-white outline-none focus:border-[#c7cbb0] w-full sm:w-64"
          />
        )}

        {tab === 'reports' && (
          <select
            value={reportFilter}
            onChange={(e) => setReportFilter(e.target.value)}
            className="rounded-full bg-[#171815] border border-white/15 px-4 py-2 text-xs text-white outline-none"
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="REVIEWED">Reviewed</option>
            <option value="RESOLVED">Resolved</option>
            <option value="DISMISSED">Dismissed</option>
          </select>
        )}
      </div>

      {/* Users Table */}
      {tab === 'users' && (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#161714]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#8f9086]">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Photos</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <Link to={`/profile/${u.username}`} className="font-medium text-[#eeeae2] hover:text-[#c7cbb0]">
                      @{u.username}
                    </Link>
                    <p className="text-xs text-[#8f9086]">{(u as any).email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{u.role}</td>
                  <td className="px-4 py-3 text-xs">{u._count?.photos ?? 0}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className={u.isSuspended ? 'text-red-300' : 'text-[#c7cbb0]'}>
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button onClick={() => toggleUserRole(u)} className="text-xs px-3 py-1 rounded-full border border-white/15 hover:border-[#c7cbb0]">
                      {u.role === 'ADMIN' ? 'Demote' : 'Make Admin'}
                    </button>
                    <button onClick={() => toggleUserSuspend(u)} className="text-xs px-3 py-1 rounded-full border border-red-500/30 text-red-300 hover:bg-red-500/10">
                      {u.isSuspended ? 'Restore' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Photos Table */}
      {tab === 'photos' && (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#161714]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#8f9086]">
              <tr>
                <th className="px-4 py-3">Photograph</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {photos.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <Link to={`/photos/${p.id}`} className="flex items-center gap-3 hover:text-[#c7cbb0]">
                      <img src={p.imageUrl} alt={p.title} className="w-12 h-10 rounded object-cover" />
                      <span className="font-medium truncate max-w-[200px]">{p.title}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-xs">@{p.user.username}</td>
                  <td className="px-4 py-3 text-xs">{p.visibility}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleFeatured(p)}
                      className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border ${
                        p.isFeatured
                          ? 'bg-[#c7cbb0] text-[#151611] border-[#c7cbb0]'
                          : 'border-white/15 text-neutral-400'
                      }`}
                    >
                      <Star size={11} /> {p.isFeatured ? 'Featured' : 'Feature'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => deletePhoto(p.id)} className="text-red-300 hover:text-red-200 p-1.5" aria-label="Delete photo">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reports */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#161714] p-12 text-center text-sm text-neutral-400">
              No reports found.
            </div>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="rounded-xl border border-white/10 bg-[#161714] p-5 flex flex-col sm:flex-row gap-4 justify-between">
                <div className="flex gap-4">
                  <Link to={`/photos/${r.photo.id}`}>
                    <img src={r.photo.imageUrl} alt={r.photo.title} className="w-20 h-16 rounded-lg object-cover shrink-0" />
                  </Link>
                  <div className="space-y-1">
                    <Link to={`/photos/${r.photo.id}`} className="text-sm font-semibold hover:text-[#c7cbb0]">
                      {r.photo.title}
                    </Link>
                    <p className="text-xs text-[#8f9086]">
                      Reported by @{r.reporter.username} · {formatDate(r.createdAt)}
                    </p>
                    <p className="text-sm text-[#d1d0c6] pt-1">{r.reason}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-start gap-2 shrink-0">
                  <select
                    value={r.status}
                    onChange={(e) => updateReportStatus(r.id, e.target.value as ReportStatus)}
                    className="rounded-full bg-[#111210] border border-white/15 px-3 py-1.5 text-xs text-white"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="REVIEWED">REVIEWED</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="DISMISSED">DISMISSED</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Challenges */}
      {tab === 'challenges' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={createChallenge} className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#161714] p-6 space-y-4">
            <h3 className="text-base font-medium flex items-center gap-2">
              <Plus size={16} className="text-[#c7cbb0]" /> Create challenge
            </h3>
            <input
              required
              placeholder="Title"
              value={chTitle}
              onChange={(e) => setChTitle(e.target.value)}
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
            />
            <input
              required
              placeholder="Theme"
              value={chTheme}
              onChange={(e) => setChTheme(e.target.value)}
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
            />
            <textarea
              required
              minLength={10}
              rows={3}
              placeholder="Description"
              value={chDesc}
              onChange={(e) => setChDesc(e.target.value)}
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0] resize-none"
            />
            <input
              placeholder="Cover image URL (optional)"
              value={chCover}
              onChange={(e) => setChCover(e.target.value)}
              className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7cbb0]"
            />
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-[#8f9086] space-y-1">
                <span>Start date</span>
                <input
                  required
                  type="date"
                  value={chStart}
                  onChange={(e) => setChStart(e.target.value)}
                  className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2 text-xs text-white"
                />
              </label>
              <label className="text-xs text-[#8f9086] space-y-1">
                <span>End date</span>
                <input
                  required
                  type="date"
                  value={chEnd}
                  onChange={(e) => setChEnd(e.target.value)}
                  className="w-full rounded-lg bg-[#111210] border border-white/15 px-3 py-2 text-xs text-white"
                />
              </label>
            </div>
            <button type="submit" disabled={creatingCh} className="button w-full">
              {creatingCh ? 'Creating...' : 'Publish challenge'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {challenges.map((c) => (
              <div key={c.id} className="rounded-xl border border-white/10 bg-[#161714] p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <Link to={`/challenges/${c.id}`} className="text-sm font-semibold hover:text-[#c7cbb0]">
                    {c.title}
                  </Link>
                  <p className="text-xs text-[#8f9086] mt-0.5">
                    {c.status.toUpperCase()} · {formatDate(c.startDate)} – {formatDate(c.endDate)} · {c._count.entries} entries
                  </p>
                </div>
                <button
                  onClick={() => deleteChallenge(c.id)}
                  className="text-red-300 hover:text-red-200 p-1.5"
                  aria-label="Delete challenge"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
