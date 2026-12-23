import { useCallback, useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import { useSearchParams, Link } from 'react-router-dom';
import CategoryFilter from '../components/CategoryFilter';
import { PhotoGridSkeleton } from '../components/LoadingSkeleton';
import MasonryGrid from '../components/MasonryGrid';
import SaveToCollectionModal from '../components/SaveToCollectionModal';
import SearchBar from '../components/SearchBar';
import { useToast } from '../context/ToastContext';
import api, { getApiErrorMessage } from '../services/api';
import type { Category, PaginatedResponse, Photo } from '../types';

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = (searchParams.get('sort') === 'popular' ? 'popular' : 'newest') as
    | 'newest'
    | 'popular';
  const initialTag = searchParams.get('tag') || '';

  const [categories, setCategories] = useState<Category[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeTag, setActiveTag] = useState(initialTag);
  const [sort, setSort] = useState<'newest' | 'popular'>(initialSort);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [saveTarget, setSaveTarget] = useState<Photo | null>(null);

  useEffect(() => {
    api
      .get<Category[]>('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => undefined);
  }, []);

  const fetchPhotos = useCallback(
    async (nextPage: number, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoading(true);

      try {
        const res = await api.get<PaginatedResponse<Photo>>('/photos', {
          params: {
            page: nextPage,
            limit: 12,
            sort,
            ...(activeCategory !== 'all' ? { category: activeCategory } : {}),
            ...(activeQuery.trim() ? { q: activeQuery.trim() } : {}),
            ...(activeTag.trim() ? { tag: activeTag.trim() } : {}),
          },
        });
        setPhotos((prev) => (append ? [...prev, ...res.data.items] : res.data.items));
        setHasMore(Boolean(res.data.hasMore));
        setTotal(res.data.total);
        setPage(nextPage);
      } catch (err) {
        toast(getApiErrorMessage(err), 'error');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeCategory, activeQuery, activeTag, sort, toast],
  );

  useEffect(() => {
    const params: Record<string, string> = {};
    if (activeCategory !== 'all') params.category = activeCategory;
    if (activeQuery.trim()) params.q = activeQuery.trim();
    if (activeTag.trim()) params.tag = activeTag.trim();
    if (sort !== 'newest') params.sort = sort;
    setSearchParams(params, { replace: true });
    fetchPhotos(1, false);
  }, [activeCategory, activeQuery, activeTag, sort, fetchPhotos, setSearchParams]);

  return (
    <main className="page-shell space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="section-kicker">Discover Something New</span>
        <h1 className="text-4xl sm:text-6xl font-medium tracking-[-2px] mt-3 mb-3">
          Explore{' '}
          <em className="font-serif-editorial italic text-[#c7cbb0]">the world.</em>
        </h1>
        <p className="text-sm sm:text-base text-[#a5a69b]">
          Fresh perspectives from photographers across the FrameSpace community.
        </p>
      </div>

      <SearchBar
        value={searchInput}
        onChange={setSearchInput}
        onSubmit={() => setActiveQuery(searchInput)}
        sort={sort}
        onSortChange={setSort}
      />

      <CategoryFilter
        categories={categories}
        activeSlug={activeCategory}
        onSelect={(slug) => {
          setActiveCategory(slug);
          setActiveTag('');
        }}
      />

      {activeTag && (
        <div className="flex justify-center">
          <button
            onClick={() => setActiveTag('')}
            className="text-xs px-3.5 py-1.5 rounded-full border border-[#c7cbb0]/50 text-[#c7cbb0] hover:bg-[#c7cbb0]/10 transition"
          >
            Tag: #{activeTag} ×
          </button>
        </div>
      )}

      {!loading && (
        <p className="text-xs text-[#7d7f75] text-center">
          Showing {photos.length} of {total} {total === 1 ? 'photograph' : 'photographs'}
        </p>
      )}

      {loading ? (
        <PhotoGridSkeleton count={9} />
      ) : photos.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#161714] py-20 px-6 text-center max-w-xl mx-auto space-y-4">
          <Camera size={32} className="mx-auto text-[#6f7068]" />
          <h2 className="text-xl font-medium text-[#eeeae2]">No photographs match your filters</h2>
          <p className="text-sm text-[#8f9086]">
            Try clearing your search or choosing another category, or share a frame of your own.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setSearchInput('');
                setActiveQuery('');
                setActiveCategory('all');
                setActiveTag('');
              }}
              className="button-outline"
            >
              Reset filters
            </button>
            <Link to="/upload" className="button">
              Upload photo
            </Link>
          </div>
        </div>
      ) : (
        <>
          <MasonryGrid
            photos={photos}
            onSaveClick={(photo) => setSaveTarget(photo)}
          />
          {hasMore && (
            <div className="flex justify-center pt-6">
              <button
                onClick={() => fetchPhotos(page + 1, true)}
                disabled={loadingMore}
                className="button-outline px-8"
              >
                {loadingMore ? 'Loading...' : 'Load more photographs'}
              </button>
            </div>
          )}
        </>
      )}

      {saveTarget && (
        <SaveToCollectionModal photo={saveTarget} onClose={() => setSaveTarget(null)} />
      )}
    </main>
  );
}
