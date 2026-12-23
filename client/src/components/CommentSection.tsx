import { useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getApiErrorMessage, timeAgo } from '../services/api';
import type { CommentItem } from '../types';
import Avatar from './Avatar';

export default function CommentSection({
  photoId,
  comments,
  onCommentsChange,
}: {
  photoId: number;
  comments: CommentItem[];
  onCommentsChange: (next: CommentItem[]) => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      const res = await api.post<CommentItem>(`/photos/${photoId}/comments`, {
        content: trimmed,
      });
      onCommentsChange([res.data, ...comments]);
      setContent('');
      toast('Comment added.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: number) => {
    try {
      await api.delete(`/comments/${commentId}`);
      onCommentsChange(comments.filter((c) => c.id !== commentId));
      toast('Comment removed.');
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-[#eeeae2]">
          Comments <span className="text-neutral-500 text-sm ml-1">({comments.length})</span>
        </h3>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-3 items-start">
          <Avatar src={user.avatar} name={user.fullName || user.username} size="sm" />
          <div className="flex-1 space-y-2">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={2}
              maxLength={1000}
              placeholder="Share a thoughtful critique or note..."
              className="w-full rounded-xl bg-[#171815] border border-white/15 px-4 py-2.5 text-sm text-[#eeeae2] placeholder:text-[#6f7068] outline-none focus:border-[#c7cbb0]/70 resize-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#c7cbb0] text-[#151611] text-xs font-semibold hover:bg-[#e1e3d2] disabled:opacity-40 transition"
              >
                <Send size={13} /> {submitting ? 'Posting...' : 'Post comment'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-white/10 bg-[#161714] px-4 py-3 text-sm text-neutral-400">
          <Link to="/login" className="text-[#c7cbb0] hover:underline">Log in</Link> to join the conversation.
        </div>
      )}

      {comments.length === 0 ? (
        <p className="text-sm text-[#7e8076] py-4">No comments yet. Be the first to share your perspective.</p>
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => {
            const canDelete = user && (user.id === comment.userId || user.role === 'ADMIN');
            return (
              <li
                key={comment.id}
                className="flex gap-3 p-4 rounded-xl bg-[#161714] border border-white/[0.07]"
              >
                <Link to={`/profile/${comment.user.username}`}>
                  <Avatar
                    src={comment.user.avatar}
                    name={comment.user.fullName || comment.user.username}
                    size="sm"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Link
                        to={`/profile/${comment.user.username}`}
                        className="text-sm font-medium text-[#eeeae2] hover:text-[#c7cbb0] truncate"
                      >
                        {comment.user.fullName || comment.user.username}
                      </Link>
                      <span className="text-xs text-[#6f7068] shrink-0">
                        {timeAgo(comment.createdAt)}
                      </span>
                    </div>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        aria-label="Delete comment"
                        className="text-[#6f7068] hover:text-red-400 transition p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-[#c6c5bc] mt-1.5 whitespace-pre-wrap leading-relaxed">
                    {comment.content}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
