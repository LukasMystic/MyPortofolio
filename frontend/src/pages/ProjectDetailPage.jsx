import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';
import ProjectCard, { TrackTag } from '../components/ProjectCard';
import ProjectGallery from '../components/ProjectGallery';
import { useMotionPreference } from '../context/MotionPreference';
import { motion } from 'framer-motion';
import { Parallax, Reveal, SplitWords, Stagger, StaggerItem } from '../components/motion';
import { EASE } from '../components/motionTokens';
import { trackOf } from '../utils/track';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const ProjectContent = ({ description }) => {
    const contentRef = useRef(null);

    useEffect(() => {
        if (!contentRef.current) return;

        // Process media embeds (YouTube, etc.) - no changes here
        const processMediaEmbeds = () => {
            const mediaElements = contentRef.current.querySelectorAll('oembed[url]');
            mediaElements.forEach(embed => {
                const url = embed.getAttribute('url');
                if (url.includes('youtube.com/watch') || url.includes('youtu.be/')) {
                    const videoId = extractYouTubeId(url);
                    if (videoId) {
                        const iframe = document.createElement('div');
                        iframe.className = 'relative w-full aspect-video my-6 rounded-lg overflow-hidden shadow-lg';
                        iframe.innerHTML = `<iframe class="absolute inset-0 w-full h-full" src="https://www.youtube.com/embed/${videoId}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
                        embed.replaceWith(iframe);
                    }
                }
            });
        };

        // Process text alignment from CKEditor - no changes here
        const processTextAlignment = () => {
            const elementsWithStyles = contentRef.current.querySelectorAll('[style*="text-align"]');
            elementsWithStyles.forEach(element => {
                const style = element.getAttribute('style');
                if (style) {
                    if (style.includes('text-align: center')) element.classList.add('text-center');
                    else if (style.includes('text-align: right')) element.classList.add('text-right');
                    else if (style.includes('text-align: justify')) element.classList.add('text-justify');
                    else if (style.includes('text-align: left')) element.classList.add('text-left');
                }
            });
            const centerElements = contentRef.current.querySelectorAll('.ck-align-center');
            centerElements.forEach(el => el.classList.add('text-center'));
            const rightElements = contentRef.current.querySelectorAll('.ck-align-right');
            rightElements.forEach(el => el.classList.add('text-right'));
        };
        
        // --- MODIFIED: Process image alignment AND captions ---
        const processImagesAndCaptions = () => {
  if (!contentRef.current) return;

  // 1) Wrap orphan <img> (p > img or direct img) into a <figure class="image"> if not wrapped
  const orphanImgs = contentRef.current.querySelectorAll('p > img, .project-content.prose > img, .project-content img:not(figure img)');
  orphanImgs.forEach(img => {
    if (img.closest('figure')) return;
    const p = img.closest('p');
    // if it's inside a paragraph, move it to a new figure right after the paragraph
    const wrapper = document.createElement('figure');
    wrapper.className = 'image';
    if (p) {
      p.parentNode.insertBefore(wrapper, p.nextSibling);
      wrapper.appendChild(img);
      // remove empty paragraph if you want:
      if (p.textContent.trim() === '') p.remove();
    } else {
      img.parentNode.insertBefore(wrapper, img);
      wrapper.appendChild(img);
    }
  });

  // 2) Force inline styles for every image inside contentRef to override anything else
  const allImgs = contentRef.current.querySelectorAll('img');
  allImgs.forEach(img => {
    // remove only float declarations from style attr (keeps widths etc)
    const rawStyle = img.getAttribute('style') || '';
    const cleanedStyle = rawStyle.replace(/(?:^|;)\s*float\s*:\s*(left|right|none)\s*;?/gi, '');
    img.setAttribute('style', cleanedStyle);

    // Now set the desired imperative styles (these are inline and will beat most conflicts)
    img.style.display = 'block';
    img.style.marginLeft = 'auto';
    img.style.marginRight = 'auto';
    img.style.float = 'none';
    img.style.maxWidth = '100%';
    img.style.width = img.getAttribute('width') ? img.getAttribute('width') + 'px' : 'auto';
    img.style.clear = 'both';
    img.style.verticalAlign = 'middle';

    // remove deprecated align attributes if present
    if (img.hasAttribute('align')) img.removeAttribute('align');
  });

  // 3) Style figcaptions (class additions already in your code, but keep inline fallback)
  const figures = contentRef.current.querySelectorAll('figure.image');
  figures.forEach(figure => {
    const caption = figure.querySelector('figcaption');
    if (caption) {
      caption.classList.add(
        'text-center',
        'text-sm',
        'text-slate-500',
        'dark:text-slate-400',
        'mt-2',
        'italic'
      );
      // ensure inline too
      caption.style.textAlign = 'center';
      caption.style.marginTop = '0.5rem';
      caption.style.fontStyle = 'italic';
    }
    // also ensure the figure block is centered
    figure.style.display = 'block';
    figure.style.textAlign = 'center';
    figure.style.width = '100%';
    figure.style.margin = '0 auto';
  });
};


        // Process tables and lists (no changes here)
        const processTables = () => {
            const tables = contentRef.current.querySelectorAll('table');
            tables.forEach(table => {
                const figure = table.closest('figure.table'); 
                if (figure) {
                    if (figure.classList.contains('ck-align-center')) {
                       figure.style.display = 'flex';
                       figure.style.justifyContent = 'center';
                    } else if (figure.classList.contains('ck-align-right')) {
                       figure.style.float = 'right';
                    } else if (figure.classList.contains('ck-align-left')) {
                       figure.style.float = 'left';
                    }
                }
                if (!table.parentElement.classList.contains('table-container')) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'table-container overflow-x-auto my-6 rounded-lg border border-slate-200 dark:border-slate-700';
                    table.parentNode.insertBefore(wrapper, table);
                    wrapper.appendChild(table);
                }
                table.className = 'min-w-full divide-y divide-slate-200 dark:divide-slate-700';
                const thead = table.querySelector('thead');
                if (thead) {
                    thead.className = 'bg-slate-50 dark:bg-slate-800';
                    thead.querySelectorAll('th').forEach(th => {
                        th.className = 'px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider border border-slate-200 dark:border-slate-700';
                    });
                }
                const tbody = table.querySelector('tbody');
                if (tbody) {
                    tbody.className = 'bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-700';
                    tbody.querySelectorAll('tr').forEach((row, index) => {
                        row.className = index % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50 dark:bg-slate-800';
                        row.querySelectorAll('td').forEach(td => {
                            td.className = 'px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700';
                        });
                    });
                }
            });
        };
        const processLists = () => {
            const unorderedLists = contentRef.current.querySelectorAll('ul');
            unorderedLists.forEach(ul => {
                ul.classList.add('list-disc', 'list-inside', 'pl-5', 'space-y-2', 'my-4');
            });
            const orderedLists = contentRef.current.querySelectorAll('ol');
            orderedLists.forEach(ol => {
                ol.classList.add('list-decimal', 'list-inside', 'pl-5', 'space-y-2', 'my-4');
            });
        };
        // Put this inside the same useEffect where you already run processors
const processLinks = () => {
  if (!contentRef.current) return;
  const isDark = document.documentElement.classList.contains('dark');
  const linkColor = isDark ? '#8A8CFF' : '#4646D8';   // research indigo
  const hoverColor = isDark ? '#A9AAFF' : '#2F2FB0';

  const links = contentRef.current.querySelectorAll('a');
  links.forEach(a => {
    // make them open in new tab safely (optional but often desired)
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');

    // remove any inline "color" styles that might conflict
    a.style.removeProperty('color');

    // force the visible hyperlink styles inline (these beat CSS specificity)
    a.style.color = linkColor;
    a.style.textDecoration = 'underline';
    a.style.fontWeight = '600';
    a.style.transition = 'color 0.15s ease-in-out';

    // ensure hover color — use simple event handlers (safe and effective)
    // remove duplicates if any (idempotent-ish)
    a.onmouseenter = () => { a.style.color = hoverColor; };
    a.onmouseleave = () => { a.style.color = linkColor; };
  });
};

        // --- Call all processing functions ---
        processMediaEmbeds();
        processTextAlignment();
        processImagesAndCaptions(); // <-- Use the updated function name
        processTables();
        processLists(); 
        processLinks();

    }, [description]);

    const extractYouTubeId = (url) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    return (
        <>
          <div
  ref={contentRef}
  className={
    "project-content article-body"
  }
  dangerouslySetInnerHTML={{ __html: description }}
/>

        </>
    );
};
// Helper function to clean HTML and remove unwanted characters
const cleanHtmlContent = (htmlString) => {
    if (!htmlString) return '';
    const withoutTags = htmlString.replace(/<[^>]*>/g, '');
    return withoutTags
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
};

// Role, team, stack and links: the facts a reader scans before the write-up.
const ProjectFacts = ({ project }) => {
  const rows = [
    project.role && ['Role', project.role],
    project.team && ['Team', project.team],
  ].filter(Boolean);
  if (!rows.length && !project.stack?.length && !project.links?.length) return null;
  return (
    <Stagger as="dl" className="space-y-4 border-t rule pt-5 text-[15px] lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
      {rows.map(([k, v]) => (
        <StaggerItem key={k}>
          <dt className="text-[13px] muted">{k}</dt>
          <dd className="mt-0.5 font-medium">{v}</dd>
        </StaggerItem>
      ))}
      {project.stack?.length > 0 && (
        <StaggerItem>
          <dt className="text-[13px] muted">Built with</dt>
          <dd className="mt-1.5 flex flex-wrap gap-1.5">
            {project.stack.map((t) => (
              <span key={t} className="rounded-full bg-surface px-2.5 py-1 text-[13px] dark:bg-surface-dark">{t}</span>
            ))}
          </dd>
        </StaggerItem>
      )}
      {project.links?.length > 0 && (
        <StaggerItem>
          <dt className="sr-only">Links</dt>
          <dd className="flex flex-wrap gap-2">
            {project.links.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn-quiet magnetic !px-4 !py-2 text-[14px]">{l.label}</a>
            ))}
          </dd>
        </StaggerItem>
      )}
    </Stagger>
  );
};

// A short gameplay or demo clip. Plays muted on loop, unless the visitor prefers reduced motion.
const ProjectVideo = ({ video, title }) => {
  const { reduced: reduce } = useMotionPreference(); // the header switch, which starts from the system setting
  return (
    <video
      className="aspect-video w-full bg-black object-cover"
      src={video.url}
      poster={video.poster}
      autoPlay={!reduce}
      muted
      loop
      playsInline
      controls
      preload="metadata"
      aria-label={`${title} gameplay clip`}
    />
  );
};

const ProjectDetailPage = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [relatedProjects, setRelatedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProject = async () => {
      setLoading(true);
      setError(false);
      try {
        const { data: currentProject } = await axios.get(`${API_BASE_URL}/api/projects/${id}`);
        setProject(currentProject);
        const { data: allProjects } = await axios.get(`${API_BASE_URL}/api/projects`);
        const others = allProjects.filter((p) => p._id !== currentProject._id);
        // Prefer more work from the same track.
        const same = others.filter((p) => trackOf(p) === trackOf(currentProject));
        setRelatedProjects([...same, ...others.filter((p) => !same.includes(p))].slice(0, 3));
      } catch (err) {
        setError(true);
        console.error('Failed to fetch project:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  if (loading) return <div className="flex min-h-[70vh] items-center justify-center"><LoadingSpinner /></div>;

  if (error || !project) {
    return (
      <div className="mx-auto max-w-page px-5 py-24 sm:px-8">
        <h1 className="text-4xl font-semibold tracking-display">This project isn't here</h1>
        <p className="mt-3 text-[17px] muted">It may have been renamed or removed. The full list has everything that's live.</p>
        <Link to="/projects" className="btn-primary mt-8">See all projects</Link>
      </div>
    );
  }

  const plainShortDescription = cleanHtmlContent(project.shortDescription || '');
  const date = project.createdAt
    ? new Date(project.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    : null;

  return (
    <>
      <SEO
        title={`${project.title} | Stanley Pratama Teguh`}
        description={plainShortDescription}
        type="article"
        url={`https://stanleypt.vercel.app/project/${project._id}`}
        imageUrl={project.thumbnailUrl}
      />

      <article className="mx-auto max-w-page px-5 pb-20 pt-10 sm:px-8 md:pt-14">
        <Link to="/projects" className="group inline-flex items-center gap-1.5 text-[14px] text-research dark:text-research-dark hover:underline underline-offset-4">
          <svg className="h-4 w-4 transition-transform group-hover:-translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M15 6l-6 6 6 6" /></svg>
          All projects
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
          <header className="max-w-[48rem]">
            <div className="flex items-center gap-4 text-[14px] muted">
              <TrackTag project={project} />
              {date && <span className="mt-1.5">{date}</span>}
            </div>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-display md:text-6xl"><SplitWords text={project.title} delay={0.05} /></h1>
            {plainShortDescription && (
              <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.35 }} className="mt-5 text-[21px] leading-relaxed muted">
                {plainShortDescription}
              </motion.p>
            )}
          </header>
          <ProjectFacts project={project} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.3 }}
          className="mt-12 overflow-hidden rounded-[24px] bg-surface shadow-[0_40px_80px_-40px_rgba(0,0,0,0.45)] dark:bg-surface-dark"
        >
          {project.video?.url ? (
            <ProjectVideo video={project.video} title={project.title} />
          ) : (
            <Parallax distance={22}>
              <img src={project.thumbnailUrl} alt="" className="h-auto w-full scale-[1.06]" />
            </Parallax>
          )}
        </motion.div>

        {project.gallery?.length > 0 && (
          <section aria-label="Gallery" className="mt-6">
            <ProjectGallery items={project.gallery} />
          </section>
        )}

        <Reveal className="mx-auto mt-16 max-w-[44rem]">
          <ProjectContent description={project.description} />
        </Reveal>
      </article>

      {relatedProjects.length > 0 && (
        <section aria-labelledby="more-title" className="border-t rule">
          <div className="mx-auto max-w-page px-5 py-16 sm:px-8">
            <h2 id="more-title" className="section-title mb-10"><SplitWords text="More work" inView /></h2>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProjects.map((p) => <ProjectCard key={p._id} project={p} />)}
            </div>
            <div className="mt-16 flex flex-wrap items-center gap-4 border-t rule pt-10">
              <p className="text-[19px] font-medium">Questions about this project?</p>
              <Link to="/contact" className="btn-primary magnetic">Send a message</Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default ProjectDetailPage;
