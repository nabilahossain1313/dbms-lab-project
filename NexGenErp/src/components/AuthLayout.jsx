import { useEffect, useState } from 'react';
import Brand from './Brand.jsx';

const campusImages = ['/campus-gate.png', '/campus-admin.png', '/campus-garden.png'];

export default function AuthLayout({ title, subtitle, children }) {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % campusImages.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <section className="relative hidden min-h-screen overflow-hidden text-white lg:flex lg:flex-col lg:justify-between">
        {campusImages.map((image, index) => (
          <img
            key={image}
            src={image}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
              index === activeImage ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-900/25 to-slate-950/80" />
        <div className="relative z-10 flex items-start justify-between p-10">
          <Brand className="h-20 w-20 rounded-xl bg-white p-2" />
          <div role="group" aria-label="Campus photo controls" className="flex gap-2 pt-2">
            {campusImages.map((image, index) => (
              <button
                key={image}
                type="button"
                aria-label={`Show campus photo ${index + 1}`}
                aria-pressed={index === activeImage}
                onClick={() => setActiveImage(index)}
                className={`h-2.5 rounded-full transition-all ${
                  index === activeImage ? 'w-8 bg-white' : 'w-2.5 bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>
        <div className="relative z-10 max-w-2xl px-10 pb-12">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">Welcome to NexGen ERP</h1>
          <p className="text-lg text-white/90">
            One platform for students, teachers, and administrators.
          </p>
        </div>
        <p className="relative z-10 px-10 pb-8 text-sm text-white/90">
          © {new Date().getFullYear()} NexGen ERP
        </p>
      </section>
      <section className="flex min-h-screen items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-7 shadow-xl sm:p-10">
          <Brand className="mb-6 h-16 w-16 rounded-lg bg-white p-1 lg:hidden" />
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h2>
          {subtitle && <p className="mb-7 mt-2 text-slate-600">{subtitle}</p>}
          {children}
        </div>
      </section>
    </main>
  );
}
