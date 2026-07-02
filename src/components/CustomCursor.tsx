import React, { useEffect, useState, useRef } from 'react';

export const CustomCursor: React.FC = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [hoverText, setHoverText] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      targetPos.current = { x: e.clientX, y: e.clientY };
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Butter-smooth interpolation (lerp) loop
    let animId: number;
    const lerp = () => {
      const ease = 0.12; // lower = smoother trail
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * ease;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * ease;
      
      setPosition({ x: currentPos.current.x, y: currentPos.current.y });
      animId = requestAnimationFrame(lerp);
    };
    lerp();

    // Listen to hover states on interactive items
    const setupHoverListeners = () => {
      const elements = document.querySelectorAll('a, button, select, input, textarea, .portfolio-card, .tool-card');
      
      elements.forEach((el) => {
        el.addEventListener('mouseenter', (e) => {
          setIsHovered(true);
          const target = e.currentTarget as HTMLElement;
          if (target.classList.contains('portfolio-card')) {
            setHoverText('VIEW');
          } else if (target.tagName === 'A' && target.getAttribute('href')?.startsWith('#')) {
            setHoverText('GO');
          } else {
            setHoverText('');
          }
        });

        el.addEventListener('mouseleave', () => {
          setIsHovered(false);
          setHoverText('');
        });
      });
    };

    // Trigger after DOM settles
    const timer = setTimeout(setupHoverListeners, 1000);

    // Watch for DOM changes to re-bind listeners
    const observer = new MutationObserver(setupHoverListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animId);
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* Outer Ring Trail */}
      <div 
        className={`fixed top-0 left-0 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 flex items-center justify-center font-mono text-[9px] font-bold tracking-wider ${
          isHovered 
            ? 'w-14 h-14 bg-accentBlue/25 border border-accentBlue text-white scale-110 shadow-[0_0_20px_rgba(59,130,246,0.3)]' 
            : 'w-8 h-8 border border-white/40 scale-100'
        }`}
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`
        }}
      >
        {hoverText}
      </div>
      
      {/* Center Dot */}
      <div 
        className={`fixed top-0 left-0 w-1.5 h-1.5 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 bg-accentPink transition-transform duration-200 ${
          isHovered ? 'scale-0' : 'scale-100'
        }`}
        style={{
          left: `${targetPos.current.x}px`,
          top: `${targetPos.current.y}px`
        }}
      />
    </>
  );
};
