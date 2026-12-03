import React, { useState } from 'react';
import axios from 'axios';
import { useContent } from '../context/ContentContext';
import SEO from '../components/SEO';
import { AnimatePresence, motion } from 'framer-motion';
import { SplitWords, Stagger, StaggerItem } from '../components/motion';
import { EASE } from '../components/motionTokens';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const fieldClass =
  'mt-2 block w-full rounded-xl transition-[box-shadow,background-color,transform] duration-300 focus:-translate-y-0.5 focus:shadow-[0_12px_30px_-18px_rgba(70,70,216,0.6)] border-0 bg-surface px-4 py-3 text-[17px] text-ink ring-1 ring-inset ring-transparent placeholder:text-graphite/70 focus:bg-paper focus:outline-none focus:ring-2 focus:ring-research dark:bg-surface-dark dark:text-ink-dark dark:focus:bg-black dark:focus:ring-research-dark';

const ContactPage = () => {
  const { content } = useContent();
  const cv = content?.cv;
  const [formData, setFormData] = useState({ name: '', email: '', message: '', honeypot: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [response, setResponse] = useState({ message: '', type: '' });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setResponse({ message: '', type: '' });
    try {
      const { data } = await axios.post(`${API_BASE_URL}/api/contact`, formData);
      setResponse({ message: data.message || 'I usually reply within a day or two.', type: 'success' });
      setFormData({ name: '', email: '', message: '', honeypot: '' });
    } catch (err) {
      setResponse({
        message: err.response?.data?.message || `The message didn't send. Check your connection and try again, or email ${cv?.email || 'me'} directly.`,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-page px-5 pb-24 pt-14 sm:px-8 md:pt-20">
      <SEO
        title={`Contact | ${cv?.fullName || 'Portfolio'}`}
        description={`Get in touch with ${cv?.fullName || ''} about iOS development, machine learning research or collaboration.`}
        name={cv?.fullName}
        type="website"
        url="https://stanleypt.vercel.app/contact"
        imageUrl={cv?.profilePictureUrl}
      />

      <div className="grid gap-16 md:grid-cols-[1fr_minmax(0,34rem)]">
        <div>
          <h1 className="text-5xl font-semibold tracking-display md:text-7xl"><SplitWords text="Say hello" /></h1>
          <p className="mt-5 max-w-prose text-[19px] leading-relaxed muted">
            Questions about an app, a paper or working together? Write to me here or by email. All fields are required.
          </p>
          {cv && (
            <Stagger as="dl" className="mt-10 space-y-5 text-[15px]">
              <StaggerItem>
                <dt className="muted">Email</dt>
                <dd><a className="text-[19px] font-medium hover:underline underline-offset-4 break-all" href={`mailto:${cv.email}`}>{cv.email}</a></dd>
              </StaggerItem>
              {cv.linkedIn && (
                <StaggerItem>
                  <dt className="muted">LinkedIn</dt>
                  <dd><a className="link" href={cv.linkedIn.startsWith('http') ? cv.linkedIn : `https://${cv.linkedIn}`} target="_blank" rel="noopener noreferrer">stanley-pratama-teguh</a></dd>
                </StaggerItem>
              )}
              {cv.github && (
                <StaggerItem>
                  <dt className="muted">GitHub</dt>
                  <dd><a className="link" href={cv.github} target="_blank" rel="noopener noreferrer">LukasMystic</a></dd>
                </StaggerItem>
              )}
            </Stagger>
          )}
        </div>

        <AnimatePresence mode="wait">
        {response.type === 'success' ? (
          <motion.div
            key="sent"
            role="status"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="flex flex-col items-start justify-center rounded-[28px] bg-surface p-10 dark:bg-surface-dark"
          >
            <svg className="h-16 w-16 text-web dark:text-web-dark" viewBox="0 0 52 52" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <motion.circle cx="26" cy="26" r="24" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: EASE }} />
              <motion.path d="M15 27l7 7 15-16" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: EASE, delay: 0.45 }} />
            </svg>
            <h2 className="mt-6 text-3xl font-semibold tracking-heading">Message sent</h2>
            <p className="mt-2 text-[17px] muted">{response.message}</p>
            <button type="button" onClick={() => setResponse({ message: '', type: '' })} className="btn-quiet magnetic mt-8">Send another message</button>
          </motion.div>
        ) : (
        <motion.form key="form" exit={{ opacity: 0, y: -10 }} onSubmit={handleSubmit} className="space-y-5" aria-describedby={response.type === 'error' ? 'form-error' : undefined}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-[14px] font-medium">
              Name
              <input className={fieldClass} name="name" value={formData.name} onChange={handleChange} required autoComplete="name" />
            </label>
            <label className="block text-[14px] font-medium">
              Email
              <input className={fieldClass} type="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="email" />
            </label>
          </div>
          <label className="block text-[14px] font-medium">
            Message
            <textarea className={`${fieldClass} min-h-[11rem] resize-y`} name="message" value={formData.message} onChange={handleChange} required rows={7} />
          </label>
          <div className="hidden" aria-hidden="true">
            <label htmlFor="honeypot">Leave this empty</label>
            <input type="text" name="honeypot" id="honeypot" value={formData.honeypot} onChange={handleChange} tabIndex="-1" autoComplete="off" />
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="btn-primary magnetic min-w-[9.5rem] disabled:opacity-70">
              {isSubmitting && (
                <motion.span aria-hidden className="h-4 w-4 rounded-full border-2 border-current border-t-transparent" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
              )}
              {isSubmitting ? 'Sending…' : 'Send message'}
            </button>
            <AnimatePresence>
              {response.type === 'error' && (
                <motion.p
                  id="form-error"
                  role="alert"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="text-[15px] text-rose-700 dark:text-rose-400"
                >
                  {response.message}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.form>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ContactPage;
