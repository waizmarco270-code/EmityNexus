import React, { useEffect, useState } from 'react';

const SplashCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    const onMouseDown = () => setClicked(true);
    const onMouseUp = () => setClicked(false);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 pointer-events-none z-[9999] hidden md:block"
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      <div className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-neon-blue transition-all duration-100 ${clicked ? 'w-4 h-4 bg-neon-blue/50' : 'w-8 h-8 bg-transparent'}`} />
      <div className="absolute -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-white rounded-full" />
    </div>
  );
};

export default SplashCursor;