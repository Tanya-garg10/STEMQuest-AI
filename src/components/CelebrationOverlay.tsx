import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star, Sparkles, Trophy, X } from 'lucide-react';
import { CelebrationEvent, Language } from '../types';
import { BadgeEmblem } from './AvatarArt';

interface CelebrationOverlayProps {
  event: CelebrationEvent | null;
  language: Language;
  onDismiss: () => void;
}

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  event,
  language,
  onDismiss,
}) => {
  return (
    <AnimatePresence>
      {event && (
        <motion.div
          key={event.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebration-title"
          onClick={onDismiss}
        >
          <motion.div
            initial={{ scale: 0.88, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-2xl border border-violet-100 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Subtle celebratory burst rings */}
            <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-amber-200/40" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-violet-200/40" />

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close reward popup"
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ rotate: -10, scale: 0.7 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', delay: 0.08, stiffness: 280 }}
              className="relative mx-auto mb-5 flex items-center justify-center"
            >
              {event.badgeId ? (
                <BadgeEmblem badgeId={event.badgeId} earned className="w-20 h-20" />
              ) : (
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600 via-sky-500 to-amber-400 text-white flex items-center justify-center shadow-lg">
                  {event.isLevelUp ? (
                    <Sparkles className="w-10 h-10" />
                  ) : (
                    <Trophy className="w-10 h-10" />
                  )}
                </div>
              )}
            </motion.div>

            <h2
              id="celebration-title"
              className="relative font-display font-bold text-2xl text-slate-900 text-balance"
            >
              {event.title}
            </h2>
            <p className="relative mt-2 text-slate-600 text-base leading-relaxed">
              {event.subtitle}
            </p>

            {(event.xp > 0 || event.stars > 0) && (
              <div className="relative mt-5 flex items-center justify-center gap-6 py-3 px-4 rounded-2xl bg-violet-50 border border-violet-100">
                {event.xp > 0 && (
                  <div className="flex items-center gap-1.5 font-mono tabular-nums font-semibold text-violet-800">
                    <Sparkles className="w-4 h-4 text-violet-600" />
                    <span>+{event.xp} XP</span>
                  </div>
                )}
                {event.stars > 0 && (
                  <div className="flex items-center gap-1.5 font-mono tabular-nums font-semibold text-amber-700">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    <span>+{event.stars} {language === 'hi' ? 'तारे' : event.stars === 1 ? 'Star' : 'Stars'}</span>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onDismiss}
              className="relative mt-6 w-full py-3.5 rounded-2xl font-semibold text-white bg-violet-700 hover:bg-violet-800 transition-colors cursor-pointer"
            >
              {language === 'hi' ? 'आगे बढ़ें!' : 'Keep Exploring!'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
