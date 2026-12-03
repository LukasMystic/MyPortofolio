import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import SEO from '../components/SEO';
import { SplitWords } from '../components/motion';
import { EASE } from '../components/motionTokens';

const DIGITS = [
  { d: '4', c: 'text-app dark:text-app-dark' },
  { d: '0', c: 'text-research dark:text-research-dark' },
  { d: '4', c: 'text-web dark:text-web-dark' },
];

const NotFoundPage = () => {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-[70vh] flex-col justify-center py-10">
      <SEO title="Page not found | Stanley Pratama Teguh" description="This page doesn't exist." />
      <p aria-hidden className="flex text-[120px] font-semibold leading-none tracking-display sm:text-[180px]">
        {DIGITS.map((x, i) => (
          <motion.span
            key={i}
            className={`inline-block ${x.c}`}
            initial={{ y: 80, opacity: 0, rotate: -12 }}
            animate={{ y: [80, 0, -14, 0], opacity: 1, rotate: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: i * 0.12 }}
            whileHover={{ y: -12, rotate: i === 1 ? 180 : 8 }}
          >
            {x.d}
          </motion.span>
        ))}
      </p>
      <h1 className="mt-6 text-4xl font-semibold tracking-display md:text-5xl">
        <SplitWords text="This page doesn't exist" delay={0.4} />
      </h1>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.8 }}>
        <p className="mt-4 max-w-prose text-[17px] leading-relaxed muted">
          Nothing lives at <code className="rounded bg-surface px-1.5 py-0.5 text-[15px] dark:bg-surface-dark">{pathname}</code>. It may have moved, or the link has a typo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn-primary magnetic">Go to the home page</Link>
          <Link to="/projects" className="btn-quiet magnetic">See all projects</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
