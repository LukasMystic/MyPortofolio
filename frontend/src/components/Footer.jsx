import React from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';

const Footer = () => {
  const { content } = useContent();
  const cv = content?.cv;
  if (!cv) return null;
  const linkedIn = cv.linkedIn && (cv.linkedIn.startsWith('http') ? cv.linkedIn : `https://${cv.linkedIn}`);

  return (
    <footer className="border-t rule bg-surface/60 dark:bg-surface-dark/40">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-5 py-10 text-[13px] muted sm:px-8 md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} {cv.fullName}. Built with React and Tailwind CSS.</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/projects" className="hover:text-ink dark:hover:text-ink-dark">Projects</Link>
          <Link to="/contact" className="hover:text-ink dark:hover:text-ink-dark">Contact</Link>
          <Link to="/games" className="hover:text-ink dark:hover:text-ink-dark">Game</Link>
          <a href={`mailto:${cv.email}`} className="hover:text-ink dark:hover:text-ink-dark">Email</a>
          {linkedIn && <a href={linkedIn} target="_blank" rel="noopener noreferrer" className="hover:text-ink dark:hover:text-ink-dark">LinkedIn</a>}
          {cv.github && <a href={cv.github} target="_blank" rel="noopener noreferrer" className="hover:text-ink dark:hover:text-ink-dark">GitHub</a>}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
