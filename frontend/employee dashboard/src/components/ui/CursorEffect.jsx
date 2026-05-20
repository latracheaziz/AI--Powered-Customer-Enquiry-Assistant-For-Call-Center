/**
 * CursorEffect — renders a dot + trailing ring that follows the mouse.
 * Automatically attaches hover effects to all interactive elements.
 * Hidden on touch devices (no mouse).
 */
import { useEffect, useRef } from 'react';
import './CursorEffect.css';

export default function CursorEffect() {
  const cursorRef = useRef(null);
  const trailRef  = useRef(null);
  const pos        = useRef({ x: 0, y: 0 });
  const trail      = useRef({ x: 0, y: 0 });
  const rafId      = useRef(null);

  useEffect(() => {
    const cursor  = cursorRef.current;
    const trailEl = trailRef.current;
    if (!cursor || !trailEl) return;

    // Move the sharp dot instantly on mouse move
    const onMove = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      cursor.style.transform = `translate(${e.clientX - 6}px, ${e.clientY - 6}px)`;
    };

    // Scale up the dot when hovering interactive elements
    const onEnter = () => cursor.classList.add('cursor--hover');
    const onLeave = () => cursor.classList.remove('cursor--hover');

    // Smoothly lag the trailing ring behind the cursor (spring effect)
    const animate = () => {
      trail.current.x += (pos.current.x - trail.current.x) * 0.12;
      trail.current.y += (pos.current.y - trail.current.y) * 0.12;
      trailEl.style.transform = `translate(${trail.current.x - 18}px, ${trail.current.y - 18}px)`;
      rafId.current = requestAnimationFrame(animate);
    };

    // Attach hover listeners to all interactive elements, including dynamically added ones
    const attachHoverListeners = () => {
      document.querySelectorAll('a, button, [role="button"], .sidebar-link').forEach((el) => {
        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mouseleave', onLeave);
      });
    };

    animate();
    window.addEventListener('mousemove', onMove);
    attachHoverListeners();

    // Re-run on DOM mutations (e.g., new buttons rendered by React)
    const observer = new MutationObserver(attachHoverListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId.current);
      observer.disconnect();
    };
  }, []);

  // Don't render on touch-only devices
  if (window.matchMedia('(hover: none)').matches) return null;

  return (
    <>
      <div ref={cursorRef} className="cursor-dot" />
      <div ref={trailRef}  className="cursor-trail" />
    </>
  );
}
