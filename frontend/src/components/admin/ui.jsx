// Building blocks for the admin pages, in the site's own style (see DESIGN.md):
// quiet panels, hairline borders, the ink button for the main action.
import React, { useEffect, useRef } from 'react';

export const inputClass =
  'w-full rounded-xl bg-white px-3.5 py-2.5 text-[15px] text-ink ring-1 ring-inset ring-hairline ' +
  'placeholder:text-graphite/70 focus:outline-none focus:ring-2 focus:ring-research ' +
  'dark:bg-black dark:text-ink-dark dark:ring-hairline-dark dark:placeholder:text-graphite-dark/70 dark:focus:ring-research-dark';

export const Field = ({ label, hint, htmlFor, children, className = '', required }) => (
  <div className={className}>
    <label htmlFor={htmlFor} className="mb-1.5 block text-[14px] font-medium text-ink dark:text-ink-dark">
      {label}
      {required && <span className="muted font-normal"> (required)</span>}
    </label>
    {children}
    {hint && <p className="mt-1.5 text-[13px] leading-snug muted">{hint}</p>}
  </div>
);

export const Input = ({ className = '', ...props }) => <input {...props} className={`${inputClass} ${className}`} />;
export const TextArea = ({ className = '', ...props }) => <textarea {...props} className={`${inputClass} leading-relaxed ${className}`} />;
export const Select = ({ className = '', children, ...props }) => (
  <select {...props} className={`${inputClass} ${className}`}>{children}</select>
);

export const Panel = ({ id, title, description, actions, children, className = '' }) => (
  <section
    id={id}
    aria-labelledby={id && title ? `${id}-title` : undefined}
    className={`scroll-mt-24 rounded-[20px] bg-white p-6 ring-1 ring-hairline dark:bg-surface-dark dark:ring-hairline-dark md:p-8 ${className}`}
  >
    {(title || actions) && (
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          {title && <h2 id={id ? `${id}-title` : undefined} className="text-[22px] font-semibold tracking-heading">{title}</h2>}
          {description && <p className="mt-1 max-w-prose text-[15px] muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    )}
    {children}
  </section>
);

export const PageHeader = ({ eyebrow, title, description, actions }) => (
  <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
    <div>
      {eyebrow && <p className="text-[14px] font-medium muted">{eyebrow}</p>}
      <h1 className="mt-1 text-4xl font-semibold tracking-display md:text-5xl">{title}</h1>
      {description && <p className="mt-3 max-w-prose text-[17px] muted">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </header>
);

export const smallQuiet = 'btn-quiet !px-3.5 !py-1.5 text-[14px]';
export const smallDanger =
  'btn !px-3.5 !py-1.5 text-[14px] text-red-700 ring-1 ring-inset ring-hairline hover:bg-red-50 ' +
  'dark:text-red-400 dark:ring-hairline-dark dark:hover:bg-red-950/40';

export const EmptyState = ({ children }) => (
  <p className="rounded-2xl bg-surface px-5 py-8 text-center text-[15px] muted dark:bg-black">{children}</p>
);

// A short message in the corner. Success is announced politely, errors right away.
export const Toast = ({ message, type = 'success', onClear }) => {
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(onClear, 4000);
    return () => clearTimeout(t);
  }, [message, onClear]);
  return (
    <div aria-live={type === 'error' ? 'assertive' : 'polite'} className="pointer-events-none fixed bottom-6 left-1/2 z-[70] -translate-x-1/2">
      {message && (
        <div
          role={type === 'error' ? 'alert' : 'status'}
          className={`pointer-events-auto rounded-full px-5 py-2.5 text-[14px] font-medium shadow-lg ${
            type === 'error' ? 'bg-red-700 text-white' : 'bg-ink text-white dark:bg-ink-dark dark:text-black'
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
};

// A dialog that closes on Esc or the backdrop, keeps focus inside and returns it afterwards.
export const Modal = ({ title, onClose, children }) => {
  const box = useRef(null);
  // Kept in a ref so a new onClose on each render doesn't re-run the effect and steal focus.
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const opener = document.activeElement;
    const first = box.current?.querySelector('input, textarea, select, button');
    first?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !box.current) return;
      const els = [...box.current.querySelectorAll('a[href], button, input, textarea, select')].filter((el) => !el.disabled);
      if (!els.length) return;
      const [a, b] = [els[0], els[els.length - 1]];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); opener?.focus?.(); };
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && close.current()}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="modal-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[20px] bg-white p-6 shadow-2xl ring-1 ring-hairline dark:bg-surface-dark dark:ring-hairline-dark md:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id="modal-title" className="text-[22px] font-semibold tracking-heading">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-xl muted hover:bg-surface dark:hover:bg-black">&times;</button>
        </div>
        {children}
      </div>
    </div>
  );
};

