import { Search, SlidersHorizontal, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  sort,
  onSortChange,
  placeholder = 'Search photographs, photographers, or tags...',
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  sort?: 'newest' | 'popular';
  onSortChange?: (sort: 'newest' | 'popular') => void;
  placeholder?: string;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col sm:flex-row gap-3 w-full max-w-3xl mx-auto"
    >
      <div className="flex-1 flex items-center gap-3 px-4 rounded-full border border-white/15 bg-[#171815] focus-within:border-[#c7cbb0]/70 transition">
        <Search size={17} className="text-[#8f9086] shrink-0" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent border-0 outline-none py-3 text-sm text-[#eeeae2] placeholder:text-[#6f7068]"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              onSubmit();
            }}
            className="text-[#8f9086] hover:text-white transition"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>
      {sort && onSortChange && (
        <div className="flex items-center gap-2 px-4 rounded-full border border-white/15 bg-[#171815] shrink-0">
          <SlidersHorizontal size={14} className="text-[#8f9086]" />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as 'newest' | 'popular')}
            aria-label="Sort photographs"
            className="bg-transparent text-sm text-[#eeeae2] py-3 outline-none cursor-pointer pr-2"
          >
            <option value="newest" className="bg-[#181916]">Newest</option>
            <option value="popular" className="bg-[#181916]">Most Popular</option>
          </select>
        </div>
      )}
    </form>
  );
}
