import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Reveal } from './motion';
import { useMotionPreference } from '../context/MotionPreference';

// A big, slowly moving line of type above the footer that invites people to get in touch.
// With animations off it becomes one still headline that wraps to the screen, so it never
// sits cut off at the edge (phones with Reduce Motion on see this version).
const CtaBand = () => {
  const { pathname } = useLocation();
  const { reduced } = useMotionPreference();
  if (pathname === '/contact' || pathname.startsWith('/admin') || pathname === '/login') return null;
  const phrase = 'Let’s build something together';
  const type = 'font-semibold leading-[0.95] tracking-display';
  return (
    <section aria-labelledby="cta-title" className="overflow-hidden border-t rule py-16 sm:py-20 md:py-28">
      {reduced ? (
        <h2 id="cta-title" className={`mx-auto max-w-page px-5 text-[44px] sm:px-8 sm:text-[64px] lg:text-[96px] ${type}`}>
          {phrase}<span className="text-app dark:text-app-dark">.</span>
        </h2>
      ) : (
        <>
          <h2 id="cta-title" className="sr-only">{phrase}</h2>
          <div aria-hidden className="group flex w-max select-none">
            <div className={`marquee flex shrink-0 items-center gap-6 pr-6 text-[48px] sm:gap-10 sm:pr-10 sm:text-[72px] lg:text-[120px] ${type}`}>
              {[0, 1, 2, 3].map((i) => (
                <React.Fragment key={i}>
                  <span className={i % 2 ? 'text-transparent [-webkit-text-stroke:1.5px_currentColor] text-ink/40 dark:text-ink-dark/40' : ''}>{phrase}</span>
                  <span className={['text-app dark:text-app-dark', 'text-research dark:text-research-dark', 'text-web dark:text-web-dark', 'text-app dark:text-app-dark'][i]}>✦</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </>
      )}
      <Reveal className="mx-auto mt-10 flex max-w-page flex-col items-start gap-4 px-5 sm:mt-12 sm:flex-row sm:flex-wrap sm:items-center sm:px-8">
        <p className="text-[19px] font-medium">Have an app, a paper or a role in mind?</p>
        <Link to="/contact" className="btn-primary magnetic">Send a message</Link>
      </Reveal>
    </section>
  );
};

export default CtaBand;
