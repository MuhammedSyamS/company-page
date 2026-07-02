import { useState, useEffect, useRef, type FormEvent } from 'react';
import { HeroScrollSequence } from './components/HeroScrollSequence';

// Assets
import heroAbstract from './assets/hero_abstract.png';
import projectWeb from './assets/project_web.png';
import projectMobile from './assets/project_mobile.png';

/* ═══════════════════════════════════════════════════
   DEEPNET SOFT — Elegant Theme with WOW Factor
   Features: Light-to-Dark Scroll Inversion, Grain, Parallax
   ═══════════════════════════════════════════════════ */

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formEmail, setFormEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [activeService, setActiveService] = useState(0);

  // References for effects
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorFollowerRef = useRef<HTMLDivElement>(null);
  const darkSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // 1. Scroll header state & WOW Feature (Dark Mode Inversion)
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      // Check if we reached the dark section
      if (darkSectionRef.current) {
        const rect = darkSectionRef.current.getBoundingClientRect();
        // If the top of the section is somewhat in view, trigger dark mode
        if (rect.top <= window.innerHeight / 1.5) {
          document.body.classList.add('theme-dark');
        } else {
          document.body.classList.remove('theme-dark');
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // initial check

    // 2. Intersection Observer for Reveals
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -10% 0px' }
    );

    document.querySelectorAll('.reveal-fade, .reveal-stagger, .reveal-scale, .line-draw, .text-mask-wrapper').forEach((el) =>
      observer.observe(el)
    );

    // 3. Parallax Effect
    let rafId: number;
    const handleParallax = () => {
      const scrollY = window.scrollY;
      document.querySelectorAll('.parallax-img').forEach((el) => {
        const speed = (el as HTMLElement).dataset.speed || '0.1';
        const yPos = -(scrollY * parseFloat(speed));
        (el as HTMLElement).style.transform = `translateY(${yPos}px) scale(1.15)`;
      });
      rafId = requestAnimationFrame(handleParallax);
    };
    rafId = requestAnimationFrame(handleParallax);

    // 4. Custom Cursor Logic
    const moveCursor = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = `${e.clientX}px`;
        cursorRef.current.style.top = `${e.clientY}px`;
      }
      if (cursorFollowerRef.current) {
        setTimeout(() => {
          if (cursorFollowerRef.current) {
            cursorFollowerRef.current.style.left = `${e.clientX}px`;
            cursorFollowerRef.current.style.top = `${e.clientY}px`;
          }
        }, 60);
      }
    };
    window.addEventListener('mousemove', moveCursor);

    // 5. Hover state for cursor
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName.toLowerCase() === 'a' || target.tagName.toLowerCase() === 'button' || target.closest('a') || target.closest('button')) {
        document.body.classList.add('hovering-link');
      } else {
        document.body.classList.remove('hovering-link');
      }
    };
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mouseover', handleMouseOver);
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.body.classList.remove('theme-dark');
    };
  }, []);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (formEmail) setSubscribed(true);
  };

  const navLinks = [
    { label: 'What We Do', href: '#expertise' },
    { label: 'Work', href: '#work' },
    { label: 'Agency', href: '#agency' },
  ];

  return (
    <div className="min-h-screen relative font-sans antialiased selection:bg-[#D2A890] selection:text-white">

      {/* WOW Element: Cinematic Film Grain */}
      <div className="bg-grain"></div>

      {/* Custom Cursor Elements */}
      <div id="custom-cursor" ref={cursorRef} className="hidden md:block"></div>
      <div id="custom-cursor-follower" ref={cursorFollowerRef} className="hidden md:block"></div>

      {/* ═══════════════════════════════════════════
          HEADER
          ═══════════════════════════════════════════ */}
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-700 ${
          scrolled ? 'bg-[var(--color-surface-val)]/80 backdrop-blur-xl shadow-[0_1px_0_var(--color-border-val)] py-4' : 'bg-transparent py-8'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-8 flex items-center justify-between">
          
          <a href="#hero" className="flex items-center gap-3 relative z-50 group">
            <span className={`font-serif font-medium text-2xl tracking-wide transition-colors duration-1000 ${scrolled ? 'text-[var(--color-textPrimary-val)]' : 'text-white'}`}>
              Deepnet<span className="text-[#D2A890] italic">.</span>
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-12">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className={`text-[11px] tracking-[0.2em] uppercase font-semibold hover:text-[#D2A890] transition-colors relative after:absolute after:-bottom-1.5 after:left-1/2 after:-translate-x-1/2 after:w-0 after:h-[1px] after:bg-[#D2A890] hover:after:w-full after:transition-all duration-300 ${scrolled ? 'text-[var(--color-textSecondary-val)]' : 'text-white/80'}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:block">
            <a
              href="#contact"
              className={`inline-block px-8 py-3.5 bg-transparent border font-medium text-[11px] tracking-[0.2em] uppercase hover:border-[#D2A890] hover:text-[#D2A890] transition-colors duration-500 rounded-full ${scrolled ? 'text-[var(--color-textPrimary-val)] border-[var(--color-border-val)]' : 'text-white border-white/30 hover:border-white'}`}
            >
              Start a Dialogue
            </a>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden relative z-50 p-2 ${scrolled ? 'text-[var(--color-textPrimary-val)]' : 'text-white'}`}
          >
            <span className="text-xs tracking-[0.2em] uppercase font-medium">
              {mobileMenuOpen ? 'Close' : 'Menu'}
            </span>
          </button>
        </div>
      </header>

      {/* ═══════════════════════════════════════════
          HERO SECTION — Scroll-Driven Frame Animation
          ═══════════════════════════════════════════ */}
      <HeroScrollSequence />

      {/* ═══════════════════════════════════════════
          WHAT WE DO (INTERACTIVE STICKY LAYOUT)
          ═══════════════════════════════════════════ */}
      <section id="expertise" className="py-32 lg:py-48 relative transition-colors duration-1000">
        <div className="max-w-[1400px] mx-auto px-8">
          
          <div className="flex flex-col lg:flex-row gap-20">
            
            {/* Left — Sticky Title & Image Reveal */}
            <div className="w-full lg:w-5/12 lg:sticky lg:top-40 h-fit">
              <div className="text-mask-wrapper reveal-fade line-draw pb-12 mb-12">
                <span className="text-[#D2A890] text-[10px] font-bold tracking-[0.3em] uppercase block mb-6 text-mask">
                  <span>Our Disciplines</span>
                </span>
                <h2 className="font-serif text-5xl md:text-6xl text-[var(--color-textPrimary-val)] mb-6 transition-colors duration-1000">
                  <div className="text-mask"><span>What We Do</span></div>
                </h2>
                <p className="text-[var(--color-textSecondary-val)] font-light text-lg transition-colors duration-1000 max-w-sm">
                  We engineer digital brilliance across three core disciplines, blending artistry with measurable impact.
                </p>
              </div>

              {/* Dynamic Image based on activeService */}
              <div className="hidden lg:block relative w-full aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl transition-all duration-700">
                <img 
                  src={[heroAbstract, projectWeb, projectMobile][activeService]} 
                  alt="Service Visual" 
                  className="w-full h-full object-cover transition-transform duration-1000 scale-105 hover:scale-100"
                />
                <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
              </div>
            </div>

            {/* Right — Interactive Service List */}
            <div className="w-full lg:w-7/12 flex flex-col gap-6 reveal-stagger">
              {[
                {
                  title: 'Brand Elevation',
                  desc: 'Crafting timeless visual identities, meticulous design systems, and profound brand narratives that resonate deeply with discerning audiences and position you as an industry vanguard.'
                },
                {
                  title: 'Digital Elegance',
                  desc: 'Designing and engineering bespoke, high-performance web and mobile applications. We prioritize fluid micro-interactions, flawless UI/UX, and robust architecture.'
                },
                {
                  title: 'Performance Marketing',
                  desc: 'Executing data-driven, hyper-targeted digital campaigns. We leverage advanced analytics and conversion rate optimization (CRO) to maximize your Return on Ad Spend (ROAS).'
                }
              ].map((service, i) => (
                <div 
                  key={service.title} 
                  className={`group cursor-pointer p-10 md:p-14 rounded-[2rem] transition-all duration-700 border ${activeService === i ? 'bg-[var(--color-surfaceAlt-val)] border-[var(--color-border-val)] shadow-xl shadow-black/5' : 'bg-transparent border-transparent hover:bg-[var(--color-surfaceAlt-val)]/50'}`}
                  onMouseEnter={() => setActiveService(i)}
                >
                  <div className="flex items-center gap-8 mb-6">
                    <span className={`font-serif italic text-2xl transition-colors duration-500 ${activeService === i ? 'text-[#D2A890]' : 'text-[var(--color-textSecondary-val)]/40 group-hover:text-[#D2A890]/60'}`}>
                      0{i+1}
                    </span>
                    <h3 className={`font-serif text-3xl md:text-4xl transition-colors duration-500 ${activeService === i ? 'text-[var(--color-textPrimary-val)]' : 'text-[var(--color-textPrimary-val)]/60 group-hover:text-[var(--color-textPrimary-val)]'}`}>
                      {service.title}
                    </h3>
                  </div>
                  
                  <div className={`grid transition-all duration-700 ${activeService === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                    <div className="overflow-hidden">
                      <p className="text-[var(--color-textSecondary-val)] font-light text-lg leading-relaxed pt-4 pl-14 transition-colors duration-1000">
                        {service.desc}
                      </p>
                      
                      {/* Mobile Image Reveal (shows only on mobile) */}
                      <div className="lg:hidden w-full aspect-video rounded-xl overflow-hidden mt-8 ml-14">
                        <img 
                          src={[heroAbstract, projectWeb, projectMobile][i]} 
                          alt={service.title} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          WOW FEATURE SECTION: DARK MODE INVERSION
          Scrolling past here triggers `theme-dark` on body
          ═══════════════════════════════════════════ */}
      <section id="work" ref={darkSectionRef} className="py-40 border-t border-[var(--color-border-val)] transition-colors duration-1000 relative">
        <div className="max-w-[1400px] mx-auto px-8">
          
          <div className="text-center mb-24 text-mask-wrapper reveal-fade">
            <span className="text-[#D2A890] text-[10px] font-bold tracking-[0.3em] uppercase block mb-6 text-mask">
              <span>Selected Works</span>
            </span>
            <h2 className="font-serif text-4xl md:text-6xl text-[var(--color-textPrimary-val)] transition-colors duration-1000">
              <div className="text-mask"><span>Curated Success Stories</span></div>
            </h2>
            <p className="mt-6 text-[var(--color-textSecondary-val)] text-lg max-w-2xl mx-auto font-light transition-colors duration-1000">
              When the lights go down, the performance speaks for itself.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-32">
            
            <div className="group cursor-pointer reveal-fade">
              <div className="rounded-[2.5rem] overflow-hidden aspect-[4/5] mb-8 shadow-2xl shadow-black/20 parallax-wrap">
                <img 
                  src={projectWeb} 
                  alt="Luxe Fashion Rebrand" 
                  className="w-full h-full object-cover parallax-img scale-110" 
                  data-speed="0.1"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-700" />
              </div>
              <div className="px-4 text-center md:text-left">
                <span className="text-[10px] text-[#D2A890] tracking-[0.2em] font-semibold uppercase mb-4 block">Fashion & eCommerce</span>
                <h3 className="font-serif text-3xl text-[var(--color-textPrimary-val)] mb-3 transition-colors duration-1000">Aura Collection</h3>
                <p className="text-[var(--color-textSecondary-val)] font-light text-[15px] transition-colors duration-1000">+315% Increase in Organic Revenue</p>
              </div>
            </div>

            <div className="group cursor-pointer md:mt-40 reveal-fade" style={{ transitionDelay: '0.2s' }}>
              <div className="rounded-[2.5rem] overflow-hidden aspect-[4/5] mb-8 shadow-2xl shadow-black/20 parallax-wrap">
                <img 
                  src={projectMobile} 
                  alt="Beauty App UI" 
                  className="w-full h-full object-cover parallax-img scale-110" 
                  data-speed="0.15"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-700" />
              </div>
              <div className="px-4 text-center md:text-left">
                <span className="text-[10px] text-[#D2A890] tracking-[0.2em] font-semibold uppercase mb-4 block">Health & Beauty</span>
                <h3 className="font-serif text-3xl text-[var(--color-textPrimary-val)] mb-3 transition-colors duration-1000">Lumière App Launch</h3>
                <p className="text-[var(--color-textSecondary-val)] font-light text-[15px] transition-colors duration-1000">4.8x Return on Ad Spend</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CONTACT
          ═══════════════════════════════════════════ */}
      <section id="contact" className="py-40 relative overflow-hidden transition-colors duration-1000">
        
        <div className="max-w-[1400px] mx-auto px-8 relative z-10">
          <div className="glass-panel rounded-[3rem] p-12 md:p-24 shadow-2xl flex flex-col lg:flex-row items-center gap-20 reveal-scale">
            
            <div className="lg:w-1/2">
              <h2 className="font-serif text-4xl md:text-6xl text-[var(--color-textPrimary-val)] mb-8 leading-tight transition-colors duration-1000">
                Let's create something <br/>
                <i className="text-[#D2A890]">beautiful</i> together.
              </h2>
              
              <div className="flex flex-col gap-8">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--color-textSecondary-val)] block mb-2 transition-colors duration-1000">Inquiries</span>
                  <a href="mailto:hello@deepnetsoft.com" className="text-xl font-serif italic text-[var(--color-textPrimary-val)] hover:text-[#D2A890] transition-colors duration-1000">hello@deepnetsoft.com</a>
                </div>
              </div>
            </div>

            <div className="lg:w-1/2 w-full">
              <div className="bg-[var(--color-surfaceAlt-val)] p-12 rounded-[2.5rem] border border-[var(--color-border-val)] shadow-xl transition-colors duration-1000">
                <h3 className="font-serif text-2xl text-[var(--color-textPrimary-val)] mb-10 text-center transition-colors duration-1000">Start a Dialogue</h3>
                
                {subscribed ? (
                  <div className="text-center py-16">
                    <p className="font-serif text-3xl text-[#D2A890] italic mb-4">Thank you.</p>
                    <p className="text-[var(--color-textSecondary-val)] font-light transition-colors duration-1000">We will be in touch shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex flex-col gap-8">
                    <div className="relative group">
                      <input 
                        type="text" 
                        placeholder="Your Name"
                        required
                        className="w-full px-0 py-4 bg-transparent border-b border-[var(--color-border-val)] text-[var(--color-textPrimary-val)] placeholder:text-[var(--color-textSecondary-val)]/50 focus:border-[#D2A890] outline-none transition-colors duration-1000 font-light relative z-10"
                      />
                    </div>
                    <div className="relative group">
                      <input 
                        type="email" 
                        placeholder="Email Address"
                        required
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        className="w-full px-0 py-4 bg-transparent border-b border-[var(--color-border-val)] text-[var(--color-textPrimary-val)] placeholder:text-[var(--color-textSecondary-val)]/50 focus:border-[#D2A890] outline-none transition-colors duration-1000 font-light relative z-10"
                      />
                    </div>
                    <button 
                      type="submit"
                      className="w-full mt-6 py-5 bg-[#D2A890] text-white rounded-full uppercase tracking-[0.2em] text-[11px] font-semibold hover:bg-[#b58d76] transition-colors duration-500 shadow-lg shadow-[#D2A890]/20"
                    >
                      Submit Request
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          FOOTER
          ═══════════════════════════════════════════ */}
      <footer className="pt-24 pb-12 border-t border-[var(--color-border-val)] transition-colors duration-1000">
        <div className="max-w-[1400px] mx-auto px-8 text-center reveal-fade">
          <span className="font-serif font-medium text-3xl tracking-wide text-[var(--color-textPrimary-val)] block mb-6 transition-colors duration-1000">
            Deepnet<span className="text-[#D2A890] italic">.</span>
          </span>
          <p className="text-[11px] text-[var(--color-textSecondary-val)] font-light tracking-wide uppercase transition-colors duration-1000">
            &copy; {new Date().getFullYear()} Deepnet. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}
