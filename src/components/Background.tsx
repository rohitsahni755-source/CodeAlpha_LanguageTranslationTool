import { useEffect, useRef } from 'react';
import type { Theme } from '../hooks/useTheme';

interface BackgroundProps {
  theme: Theme;
}

export default function Background({ theme }: BackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
      hue: number;
    }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createParticles = () => {
      particles = [];
      const count = Math.min(60, Math.floor((canvas.width * canvas.height) / 20000));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          size: Math.random() * 2 + 0.5,
          opacity: Math.random() * 0.4 + 0.1,
          hue: [180, 270, 330][Math.floor(Math.random() * 3)],
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const lightness = theme === 'light' ? '50%' : '70%';

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, ${lightness}, ${p.opacity * (theme === 'light' ? 0.6 : 1)})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const dx = p.x - particles[j].x;
          const dy = p.y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(particles[j].x, particles[j].y);
            const alpha = 0.04 * (1 - dist / 130) * (theme === 'light' ? 0.8 : 1);
            ctx.strokeStyle = `hsla(${p.hue}, 100%, ${lightness}, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(animate);
    };

    resize();
    createParticles();
    animate();

    const handleResize = () => {
      resize();
      createParticles();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-0"
        style={{ opacity: theme === 'light' ? 0.3 : 0.6 }}
      />
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, ${theme === 'light' ? 'rgba(0,240,255,0.06)' : 'rgba(0,240,255,0.08)'} 0%, transparent 70%)`,
            filter: 'blur(80px)',
          }}
        />
        <div
          className="absolute top-1/3 -right-20 w-96 h-96 rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, ${theme === 'light' ? 'rgba(168,85,247,0.06)' : 'rgba(168,85,247,0.08)'} 0%, transparent 70%)`,
            filter: 'blur(80px)',
            animationDelay: '2s',
          }}
        />
        <div
          className="absolute -bottom-20 left-1/3 w-80 h-80 rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, ${theme === 'light' ? 'rgba(255,45,149,0.04)' : 'rgba(255,45,149,0.06)'} 0%, transparent 70%)`,
            filter: 'blur(80px)',
            animationDelay: '4s',
          }}
        />
      </div>
    </>
  );
}
