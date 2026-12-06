import { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { UI_TEXT } from '../i18n/translations';
import type { Language, VideoComment } from '../types/slive';

interface CommentSheetProps {
  lang: Language;
  open: boolean;
  comments: VideoComment[];
  totalCount: number;
  onClose: () => void;
  onSubmitComment: (text: string) => void;
}

export function CommentSheet({
  lang,
  open,
  comments,
  totalCount,
  onClose,
  onSubmitComment,
}: CommentSheetProps) {
  const [draft, setDraft] = useState('');
  const t = UI_TEXT[lang];
  const fy = t.forYou;

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSubmitComment(trimmed);
    setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="comment-sheet-title"
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#131924] border border-white/10 shadow-2xl max-h-[75dvh] flex flex-col overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-4 pt-3 pb-3 border-b border-white/[0.08]">
          <div className="sm:hidden w-10 h-1.5 bg-slate-700 rounded-full mx-auto mb-2.5" />
          <div className="flex items-center justify-between gap-3">
            <h3
              id="comment-sheet-title"
              className="text-sm font-semibold text-white tabular-nums truncate"
            >
              {fy.viewerComments} ({totalCount})
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cta.closeDetail}
              className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain px-4 py-3 space-y-3.5">
          {comments.map((c) => (
            <div key={c.id} className="text-sm min-w-0">
              <div className="flex items-center gap-2 text-xs min-w-0">
                <span className="font-semibold text-slate-100 truncate">{c.user}</span>
                <span className="text-slate-500 shrink-0" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-400 shrink-0 tabular-nums">
                  {lang === 'en' ? (c.timeEn ?? c.time) : c.time}
                </span>
              </div>
              <p className="mt-0.5 text-slate-300 leading-relaxed break-words">
                {lang === 'en' ? (c.textEn ?? c.text) : c.text}
              </p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="shrink-0 p-4 border-t border-white/[0.08] bg-[#131924] flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={fy.commentPlaceholder}
            className="flex-1 min-w-0 min-h-[44px] rounded-xl bg-[#0B0F17] border border-white/10 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
          />
          <button
            type="submit"
            aria-label={fy.send}
            className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#051314] font-semibold text-sm flex items-center justify-center shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
