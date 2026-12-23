export type UserRole = 'USER' | 'ADMIN';
export type PhotoVisibility = 'PUBLIC' | 'PRIVATE';
export type ReportStatus = 'PENDING' | 'REVIEWED' | 'RESOLVED' | 'DISMISSED';
export type ChallengeStatus = 'active' | 'upcoming' | 'completed';

export interface UserSummary {
  id: number;
  username: string;
  fullName: string | null;
  avatar: string | null;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
  role?: UserRole;
  isSuspended?: boolean;
  createdAt?: string;
  isFollowing?: boolean;
  _count?: {
    photos?: number;
    followers?: number;
    following?: number;
    collections?: number;
    comments?: number;
  };
  photos?: Array<{ id: number; imageUrl: string; title: string }>;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  fullName: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  avatar: string | null;
  role: UserRole;
  isSuspended: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    photos: number;
    followers: number;
    following: number;
    collections: number;
  };
}

export interface UserProfile extends UserSummary {
  isOwner: boolean;
  isFollowing: boolean;
  _count: {
    photos: number;
    followers: number;
    following: number;
    collections: number;
  };
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  _count?: { photos: number };
}

export interface CommentItem {
  id: number;
  content: string;
  createdAt: string;
  updatedAt?: string;
  userId: number;
  photoId: number;
  user: {
    id: number;
    username: string;
    fullName: string | null;
    avatar: string | null;
  };
}

export interface Photo {
  id: number;
  userId: number;
  categoryId: number | null;
  title: string;
  description: string | null;
  imageUrl: string;
  publicId: string;
  tags: string | null;
  width: number | null;
  height: number | null;
  views: number;
  isFeatured: boolean;
  visibility: PhotoVisibility;
  createdAt: string;
  updatedAt: string;
  user: UserSummary;
  category: { id: number; name: string; slug: string } | null;
  _count: { likes: number; comments: number; reports?: number };
  isLiked?: boolean;
}

export interface PhotoDetail extends Photo {
  comments: CommentItem[];
  related: Photo[];
  isFollowingAuthor: boolean;
  isOwner: boolean;
}

export interface CollectionItem {
  id: number;
  userId: number;
  name: string;
  description: string | null;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  user?: UserSummary;
  _count: { photos: number };
  photos?: Array<{ photo: { id: number; imageUrl: string; title: string } }>;
}

export interface CollectionDetail extends Omit<CollectionItem, 'photos'> {
  isOwner: boolean;
  photos: Photo[];
}

export interface Challenge {
  id: number;
  title: string;
  theme: string;
  description: string;
  coverImage: string | null;
  startDate: string;
  endDate: string;
  status: ChallengeStatus;
  createdAt: string;
  _count: { entries: number };
  entries?: Array<{
    id?: number;
    photo: { id: number; imageUrl: string; title: string };
  }>;
}

export interface ChallengeEntry {
  id: number;
  challengeId: number;
  photoId: number;
  userId: number;
  createdAt: string;
  user: UserSummary;
  photo: Photo;
}

export interface ChallengeDetail extends Omit<Challenge, 'entries'> {
  entries: ChallengeEntry[];
}

export interface ReportItem {
  id: number;
  reason: string;
  status: ReportStatus;
  adminNote: string | null;
  createdAt: string;
  reporter: { id: number; username: string; email: string };
  photo: {
    id: number;
    title: string;
    imageUrl: string;
    visibility: PhotoVisibility;
    user: { id: number; username: string };
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore?: boolean;
}

export interface CommunityStats {
  photographers: number;
  photographs: number;
  collections: number;
  activeChallenges: number;
}

export interface AdminStats {
  totalUsers: number;
  totalPhotos: number;
  totalComments: number;
  activeChallenges: number;
  pendingReports: number;
  totalCollections: number;
}
