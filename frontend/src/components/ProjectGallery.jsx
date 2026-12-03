import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from './motionTokens';


const Lightbox = ({ items, index, onClose, onMove }) => {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const item = items[index];

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => {
      // Keep keyboard focus inside the viewer while it is open
      if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll('button');
        if (f.length) {
          const first = f[0]; const last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onMove]);

  const nav = 'absolute top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20';
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || 'Image viewer'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-10"
      onClick={onClose}
    >
      <figure className="flex max-h-full max-w-full flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait">
          <motion.img
            key={item.url}
            src={item.url}
            alt={item.caption || ''}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="max-h-[82vh] max-w-full rounded-xl object-contain"
          />
        </AnimatePresence>
        {item.caption && <figcaption className="mt-3 text-center text-[14px] text-white/80">{item.caption}</figcaption>}
      </figure>
      <button ref={closeRef} onClick={onClose} aria-label="Close" className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      {items.length > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); onMove(-1); }} aria-label="Previous image" className={`${nav} left-3`}>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button onClick={(e) => { e.stopPropagation(); onMove(1); }} aria-label="Next image" className={`${nav} right-3`}>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M9 6l6 6-6 6" /></svg>
          </button>
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[13px] tabular-nums text-white/60">{index + 1} / {items.length}</p>
        </>
      )}
    </motion.div>
  );
};

const ProjectGallery = ({ items = [] }) => {
  const [open, setOpen] = useState(null);
  const lastTrigger = useRef(null);
  const close = useCallback(() => {
    setOpen(null);
    lastTrigger.current?.focus();
  }, []);
  const move = useCallback((d) => setOpen((i) => (i + d + items.length) % items.length), [items.length]);
  if (!items.length) return null;
  // Mostly phone screens? Use more, narrower columns so they don't tower over the page.
  const tall = items.filter((m) => m.w && m.h && m.h / m.w > 1.4).length > items.length / 2;

  return (
    <>
      <div className={`columns-2 gap-3 sm:gap-4 [&>*]:mb-3 sm:[&>*]:mb-4 ${tall ? 'md:columns-4' : 'md:columns-3'}`}>
        {items.map((m, i) => (
          <motion.button
            key={m.url}
            type="button"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.7, ease: EASE, delay: (i % 4) * 0.08 }}
            whileHover={{ y: -6 }}
            onClick={(e) => { lastTrigger.current = e.currentTarget; setOpen(i); }}
            className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl bg-surface text-left dark:bg-surface-dark"
            aria-label={m.caption ? `Enlarge: ${m.caption}` : `Enlarge image ${i + 1}`}
          >
            <img
              src={m.url}
              alt={m.caption || ''}
              width={m.w}
              height={m.h}
              loading="lazy"
              style={m.w && m.h ? { aspectRatio: `${m.w} / ${m.h}` } : undefined}
              className="h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
            />
            {m.caption && (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2.5 pt-8 text-[13px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {m.caption}
              </span>
            )}
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {open !== null && <Lightbox key="lightbox" items={items} index={open} onClose={close} onMove={move} />}
      </AnimatePresence>
    </>
  );
};

export default ProjectGallery;
