import type { Photo } from '../types';
import PhotoCard from './PhotoCard';

export default function MasonryGrid({
  photos,
  columns = 'default',
  onSaveClick,
  onLikeChange,
}: {
  photos: Photo[];
  columns?: 'default' | 'compact';
  onSaveClick?: (photo: Photo) => void;
  onLikeChange?: (photoId: number, liked: boolean, likesCount: number) => void;
}) {
  const colClass =
    columns === 'compact'
      ? 'columns-1 sm:columns-2 lg:columns-4 gap-5'
      : 'columns-1 sm:columns-2 lg:columns-3 gap-6';

  return (
    <div className={colClass}>
      {photos.map((photo) => (
        <PhotoCard
          key={photo.id}
          photo={photo}
          onSaveClick={onSaveClick}
          onLikeChange={onLikeChange}
        />
      ))}
    </div>
  );
}
