import { useEffect, useRef } from 'react';
import './CursorEffect.css';

export default function CursorEffect() {
  const cursorRef = useRef(null);
  const trailRef = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const trail = useRef({ x: 0, y: 0 });
  const raf = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const trailEl = trailRef.current;
    if (!cursor || !trailEl) return;

    const onMove = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      cursor.style.transform = `translate(${e.clientX - 6}px, ${e.clientY - 6}px)`;
    };

    const onEnterLink = () => cursor.classList.add('cursor--hover');
    const onLeaveLink = () => cursor.classList.remove('cursor--hover');

    const animate = () => {
      trail.current.x += (pos.current.x - trail.current.x) * 0.12;
      trail.current.y += (pos.current.y - trail.current.y) * 0.12;
      trailEl.style.transform = `translate(${trail.current.x - 18}px, ${trail.current.y - 18}px)`;
      raf.current = requestAnimationFrame(animate);
    };

    animate();
    window.addEventListener('mousemove', onMove);

    // Add hover class on interactive elements
    const addHover = () => {
      document.querySelectorAll('a, button, [role="button"], .sidebar-link').forEach((el) => {
        el.addEventListener('mouseenter', onEnterLink);
        el.addEventListener('mouseleave', onLeaveLink);
      });
    };
    addHover();
    const observer = new MutationObserver(addHover);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf.current);
      observer.disconnect();
    };
  }, []);

  // Hide on touch devices
  if (window.matchMedia('(hover: none)').matches) return null;

  return (
    <>
      <div ref={cursorRef} className="cursor-dot" />
      <div ref={trailRef} className="cursor-trail" />
    </>
  );
}
