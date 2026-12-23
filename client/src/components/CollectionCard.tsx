import { Globe, Images, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CollectionItem } from '../types';

export default function CollectionCard({ collection }: { collection: CollectionItem }) {
  const thumbs = collection.photos?.slice(0, 4).map((p) => p.photo) ?? [];

  return (
    <Link
      to={`/collections/${collection.id}`}
      className="group block rounded-xl border border-white/10 bg-[#161714] overflow-hidden hover:border-[#c7cbb0]/50 transition"
    >
      <div className="aspect-[16/10] bg-[#1e1f1a] grid grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden">
        {thumbs.length === 0 ? (
          <div className="col-span-2 row-span-2 flex flex-col items-center justify-center text-[#5c5e54] gap-2">
            <Images size={24} />
            <span className="text-xs">Empty collection</span>
          </div>
        ) : thumbs.length === 1 ? (
          <img src={thumbs[0].imageUrl} alt={thumbs[0].title} className="col-span-2 row-span-2 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        ) : (
          Array.from({ length: 4 }).map((_, idx) => {
            const p = thumbs[idx];
            return p ? (
              <img
                key={p.id}
                src={p.imageUrl}
                alt={p.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                loading="lazy"
              />
            ) : (
              <div key={idx} className="bg-[#23241f]" />
            );
          })
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#eeeae2] truncate group-hover:text-[#c7cbb0] transition">
            {collection.name}
          </h3>
          <span className="text-[#8f9086] shrink-0 pt-0.5" title={collection.isPublic ? 'Public' : 'Private'}>
            {collection.isPublic ? <Globe size={13} /> : <Lock size={13} className="text-[#c7cbb0]" />}
          </span>
        </div>
        {collection.description && (
          <p className="text-xs text-[#8f9086] mt-1 line-clamp-2">{collection.description}</p>
        )}
        <p className="text-[11px] text-[#707268] mt-3">
          {collection._count.photos} {collection._count.photos === 1 ? 'photograph' : 'photographs'}
          {collection.user ? ` · by ${collection.user.username}` : ''}
        </p>
      </div>
    </Link>
  );
}
