import { useRef } from 'react';

import LeadershipTeam from '../../components/LeadershipTeam';
import CollapsingCards from '../../components/CollapsingCards';
import WorldMapExplorer from '../../components/home/WorldMapExplorer';
import SilkWeave from '../../components/home/mapBackdrops/SilkWeave';
import ReportsBookshelf from '../../components/reports/ReportsBookshelf';
import ImpactGrowth from '../../components/impact/ImpactGrowth';
import RotatingPartners from '../../components/home/RotatingPartners';
import SupportAreas from '../../components/home/SupportAreas';
import PortfolioRecognition from '../../components/home/PortfolioRecognition';
import VideoTestimonials from '../../components/home/VideoTestimonials';
import VenturesCarousel from '../../components/home/VenturesCarousel';
import SilkHeroBackground from '../../components/home/SilkHeroBackground';
import CopyChips from '../../components/home/heroCopy/CopyChips';
import BadgeRibbon from '../../components/home/partnerBadges/BadgeRibbon';
import { HERO_PARTNERS } from '../../data/heroPartners';
import AboutRoots from '../../components/about/AboutRoots';
import IncubationCallBanner from '../../components/home/IncubationCallBanner';

const Home = () => {
  const heroTextRef = useRef<HTMLDivElement>(null);
  return (
    <div className="w-full">
      
{/**/}
<section className="relative isolate w-full border-b border-subtle-border overflow-hidden bg-warm-alabaster">{/**/}

{/**/}
<div className="relative min-h-[calc(100vh-5rem)] flex items-center py-12 px-6 lg:px-12 overflow-hidden">
  <SilkHeroBackground textRef={heroTextRef} />
  {/**/}
  <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center">
    {/* Text block the silk keeps clear of (measured by the engine) */}
    <CopyChips textRef={heroTextRef} partnerSlot={<BadgeRibbon partners={HERO_PARTNERS} />} />

    {/**/}
    {/**/}
    <div className="w-full max-w-4xl mt-10 text-left rounded-2xl shadow-[0_40px_90px_-40px_rgba(19,51,36,0.28),0_2px_6px_-3px_rgba(19,51,36,0.08)]">
      <WorldMapExplorer Backdrop={SilkWeave} />
    </div>

    {/**/}
    <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-stone-slate">
      <span className="flex items-center gap-1.5 font-medium">
        <span className="w-2 h-2 rounded-full bg-status-verified"></span>
        Focus on rural &amp; difficult areas
      </span>
      <span className="text-stone-300 hidden sm:inline">•</span>
      <span className="text-forest-leaf font-semibold">TISS &amp; BMCWS</span>
    </div>
  </div>
</div></section>
{/**/}
{/**/}
      <IncubationCallBanner />
      <RotatingPartners />
{/**/}
      <LeadershipTeam />
{/**/}
<VenturesCarousel />
{/**/}
{/* Events */}
<section className="w-full bg-white py-16 border-b border-subtle-border">
  <div className="max-w-7xl mx-auto px-6 lg:px-12">
    <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-subtle-border pb-6 mb-8 gap-4">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-green"></span>
          <span className="text-xs font-mono font-bold text-foundation-green tracking-widest uppercase">Incubation Stories</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-serif font-bold text-foundation-dark tracking-tight">Featured Ventures</h2>
      </div>
      <a href="/events" className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-foundation-green hover:text-brand-green transition-colors">
        View all events
        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
      </a>
    </div>

    <CollapsingCards
      cards={[
        { number: '01', slug: 'sahayatha-healthcare', image: '/ventures/sahayatha.jpg', title: 'Sahayatha Healthcare', loc: 'Coimbatore', tag: 'HealthTech', logo: false, desc: 'Affordable, community-focused healthcare bringing quality medical services to underserved patients.' },
        { number: '02', slug: 'forschmedx-trachease', image: '/ventures/forschmedx.jpg', title: 'ForschMedX — TrachEase', loc: 'Punjab / Mumbai', tag: 'MedTech', logo: false, desc: 'A medical device venture improving tracheostomy care for patients and clinicians.' },
        { number: '03', slug: 'even-cargo', image: '/ventures/evencargo.jpg', title: 'Even Cargo', loc: 'Delhi', tag: 'Logistics', logo: false, desc: 'A women-only e-commerce logistics company, training women from marginalised communities as delivery professionals.' },
        { number: '04', slug: 'xen-farms', image: '/ventures/xen-logo.png', title: 'XEN Farms', loc: 'Rural India', tag: 'AgriTech', logo: true, desc: 'Natural farming, technology and market access that raise productivity while rebuilding soil health — reaching 5,000+ farmers across 80 crops.' },
      ]}
    />
  </div>
</section>
<PortfolioRecognition />
{/**/}
<VideoTestimonials />
{/**/}
<SupportAreas />
{/**/}
<AboutRoots />
{/**/}
{/* Impact */}
<ImpactGrowth />
{/**/}
<section className="w-full bg-white py-16 border-b border-subtle-border">
<div className="max-w-7xl mx-auto px-6 lg:px-12">
<div className="bg-foundation-dark text-warm-ivory rounded-xl border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
<div className="flex items-center gap-5">
<div className="w-12 h-12 rounded-xl bg-foundation-green text-brand-green flex items-center justify-center shrink-0 border border-brand-green/30">
<span className="material-symbols-outlined text-[26px]">celebration</span>
</div>
<div>
<h3 className="text-xl font-serif font-bold text-warm-ivory">Photo Gallery</h3>
<p className="text-xs sm:text-sm text-warm-sand/80 mt-0.5 font-sans">
              Photographs from TISS Incube Foundation's events, ventures, field work and programmes.
            </p>
</div>
</div>
<a className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-green hover:bg-status-verified text-foundation-dark text-xs font-mono font-bold tracking-wider uppercase shrink-0 transition-all shadow-md" href="/gallery">
<span className="">Open the Gallery</span>
<span className="material-symbols-outlined text-[16px]">arrow_forward</span>
</a>
</div>
</div>
</section>
{/**/}
<ReportsBookshelf />
{/**/}
<section className="w-full bg-foundation-green text-warm-ivory py-16">
<div className="max-w-7xl mx-auto px-6 lg:px-12">
<div className="border border-brand-green/30 bg-foundation-dark/60 p-8 sm:p-12 rounded-2xl flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl">
<div className="max-w-2xl">
<div className="inline-flex items-center gap-2 mb-3 text-brand-green text-xs font-mono font-semibold tracking-widest uppercase">
<span className="w-2 h-2 rounded-full bg-status-verified"></span>
            Applications Open
          </div>
<h2 className="text-3xl sm:text-4xl font-serif font-bold text-warm-ivory leading-tight">
            Ready to build your social enterprise?
          </h2>
<p className="text-warm-sand/80 text-xs sm:text-sm mt-3 leading-relaxed font-sans">
            We invite rural and social entrepreneurs to apply for incubation, mentorship, and support from TISS Incube Foundation.
          </p>
</div>
<div className="flex flex-col sm:flex-row items-center gap-3.5 w-full lg:w-auto shrink-0 font-mono text-xs">
<a className="w-full sm:w-auto px-6 py-3.5 rounded-lg bg-brand-green hover:bg-status-verified text-foundation-dark font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md" href="https://docs.google.com/forms/d/e/1FAIpQLSdh6Y12LkpMjNVRetQnPYi8HPBeGmgis8siEsYx5dMCSUPyPA/viewform" rel="noopener noreferrer" target="_blank">
<span className="">Apply for Incubation</span>
<span className="material-symbols-outlined text-[16px]">open_in_new</span>
</a>
<a className="w-full sm:w-auto px-5 py-3.5 rounded-lg bg-white/10 hover:bg-white/20 text-warm-ivory font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all border border-white/15" href="#contact">
<span className="">Contact Us</span>
<span className="material-symbols-outlined text-[16px]">mail</span>
</a>
</div>
</div>
</div>
</section>

    </div>
  );
};

export default Home;
