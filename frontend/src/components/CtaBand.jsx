import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Reveal } from './motion';

// A big, slowly moving line of type above the footer that invites people to get in touch.
const CtaBand = () => {
  const { pathname } = useLocation();
  if (pathname === '/contact' || pathname.startsWith('/admin') || pathname === '/login') return null;
  const phrase = 'Let’s build something together';
  return (
    <section aria-labelledby="cta-title" className="overflow-hidden border-t rule py-20 md:py-28">
      <h2 id="cta-title" className="sr-only">{phrase}</h2>
      <div aria-hidden className="group flex w-max select-none">
        <div className="marquee flex shrink-0 items-center gap-10 pr-10 text-[64px] font-semibold leading-none tracking-display md:text-[120px]">
          {[0, 1, 2, 3].map((i) => (
            <React.Fragment key={i}>
              <span className={i % 2 ? 'text-transparent [-webkit-text-stroke:1.5px_currentColor] text-ink/40 dark:text-ink-dark/40' : ''}>{phrase}</span>
              <span className={['text-app dark:text-app-dark', 'text-research dark:text-research-dark', 'text-web dark:text-web-dark', 'text-app dark:text-app-dark'][i]}>✦</span>
            </React.Fragment>
          ))}
        </div>
      </div>
      <Reveal className="mx-auto mt-12 flex max-w-page flex-wrap items-center gap-4 px-5 sm:px-8">
        <p className="text-[19px] font-medium">Have an app, a paper or a role in mind?</p>
        <Link to="/contact" className="btn-primary magnetic">Send a message</Link>
      </Reveal>
    </section>
  );
};

export default CtaBand;
