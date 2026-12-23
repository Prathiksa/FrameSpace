import type { Category } from '../types';

export default function CategoryFilter({
  categories,
  activeSlug,
  onSelect,
}: {
  categories: Category[];
  activeSlug: string;
  onSelect: (slug: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar sm:flex-wrap sm:justify-center">
      <button
        onClick={() => onSelect('all')}
        className={`shrink-0 px-4 py-2 rounded-full text-xs border transition ${
          activeSlug === 'all'
            ? 'bg-[#c7cbb0] text-[#151611] border-[#c7cbb0] font-semibold'
            : 'bg-transparent text-[#a9aa9e] border-white/15 hover:border-white/35 hover:text-[#eeeae2]'
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.slug)}
          className={`shrink-0 px-4 py-2 rounded-full text-xs border transition flex items-center gap-1.5 ${
            activeSlug === cat.slug
              ? 'bg-[#c7cbb0] text-[#151611] border-[#c7cbb0] font-semibold'
              : 'bg-transparent text-[#a9aa9e] border-white/15 hover:border-white/35 hover:text-[#eeeae2]'
          }`}
        >
          <span>{cat.name}</span>
          {cat._count && (
            <span className={activeSlug === cat.slug ? 'opacity-70' : 'text-[#6f7068]'}>
              {cat._count.photos}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
