import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Quote } from 'lucide-react';
import { TESTIMONIALS, type VideoTestimonial } from '../../data/testimonials';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Poster with a play button; the video itself only loads once someone presses play (it is ~27 MB). */
const VideoPlayer = ({ item }: { item: VideoTestimonial }) => {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-foundation-dark shadow-[0_30px_70px_-34px_rgba(12,35,24,0.6)]">
      {playing ? (
        <video
          className="absolute inset-0 h-full w-full bg-black object-contain"
          src={item.video}
          poster={item.poster}
          controls
          autoPlay
          playsInline
          preload="auto"
          aria-label={`Video: ${item.name}, ${item.role}`}
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${item.name}, ${item.role}`}
          className="group absolute inset-0 block h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ochre-gold/70"
        >
          <img
            src={item.poster}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-foundation-dark/70 via-foundation-dark/10 to-transparent" aria-hidden="true" />
          <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-warm-ivory text-foundation-green shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)] transition-transform duration-300 group-hover:scale-110 sm:h-24 sm:w-24">
            <span className="absolute inset-0 animate-ping rounded-full bg-warm-ivory/40 motion-reduce:hidden" aria-hidden="true" />
            <Play className="relative ml-1 h-8 w-8 fill-current sm:h-9 sm:w-9" aria-hidden="true" />
          </span>
          <span className="absolute bottom-4 left-5 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-warm-ivory">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-green" aria-hidden="true" /> Watch · 2 min
          </span>
        </button>
      )}
    </div>
  );
};

const Featured = ({ item }: { item: VideoTestimonial }) => (
  <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
    <motion.div
      className="relative lg:col-span-7"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <span
        className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border border-ochre-gold/50"
        aria-hidden="true"
      />
      <div className="relative">
        <VideoPlayer item={item} />
      </div>
    </motion.div>

    <motion.div
      className="lg:col-span-5"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
    >
      <Quote className="h-9 w-9 text-ochre-gold" aria-hidden="true" />
      <p className="mt-4 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#85650F]">Founder story</p>
      <h3 className="mt-2 font-serif text-3xl font-bold leading-tight text-foundation-dark sm:text-4xl">{item.name}</h3>
      <p className="mt-1 font-sans text-base font-semibold text-heritage-sage">{item.role}</p>
      <p className="mt-4 font-sans text-sm leading-relaxed text-stone-slate sm:text-base">{item.summary}</p>
      {item.storyHref && (
        <Link
          to={item.storyHref}
          className="mt-6 inline-flex items-center gap-2 border-b-2 border-foundation-green pb-0.5 font-mono text-xs font-bold uppercase tracking-wider text-foundation-green transition-colors hover:text-brand-green"
        >
          Read the full story
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </motion.div>
  </div>
);

const VideoTestimonials = () => {
  const [first, ...others] = TESTIMONIALS;
  if (!first) return null;
  return (
    <section className="w-full border-b border-subtle-border bg-warm-ivory py-16 sm:py-20" aria-labelledby="testimonials-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="mb-10 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-foundation-green">In their words</span>
          </div>
          <h2 id="testimonials-heading" className="mt-3 font-serif text-3xl font-bold tracking-tight text-foundation-dark sm:text-4xl">
            Hear it from the founders
          </h2>
        </div>

        <Featured item={first} />

        {others.length > 0 && (
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((t) => (
              <li key={t.id}>
                <VideoPlayer item={t} />
                <p className="mt-3 font-serif text-lg font-bold text-foundation-dark">{t.name}</p>
                <p className="text-sm text-stone-slate">{t.role}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default VideoTestimonials;
