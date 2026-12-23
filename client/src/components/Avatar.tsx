const sizes = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-20 h-20 text-xl',
  xl: 'w-28 h-28 text-3xl',
};

export default function Avatar({
  src,
  name,
  size = 'md',
  className = '',
}: {
  src?: string | null;
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover border border-white/15 bg-[#20211c] shrink-0 ${className}`}
      />
    );
  }
  return (
    <div
      className={`${sizes[size]} rounded-full border border-[#c7cbb0]/30 bg-[#23251d] text-[#d6d9c2] font-semibold flex items-center justify-center shrink-0 ${className}`}
      aria-label={name}
    >
      {initial}
    </div>
  );
}
