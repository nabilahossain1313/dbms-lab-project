import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const campusImages = [
  '/campus-gate.png',
  '/campus-admin.png',
  '/campus-garden.png',
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % campusImages.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, []);

  const renderLogo = (className = '') => (
    <Link
      to="/"
      aria-label="NexGen home"
      className={`inline-flex rounded-xl bg-white p-2 ${className}`}
    >
      <img src="/nexgen-logo.png" alt="NexGen" className="h-full w-full object-contain" />
    </Link>
  );

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-gray-50">
      <section className="relative hidden min-h-[420px] overflow-hidden text-white lg:flex lg:flex-col lg:justify-between p-8 sm:p-12">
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
        <div className="relative z-10 flex items-start justify-between gap-4">
          {renderLogo('h-20 w-20')}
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
        <div className="relative z-10 max-w-xl">
          <h1 className="mb-4 text-4xl font-bold">Welcome to NexGen ERP</h1>
          <p className="text-lg text-white/90">
            One platform for students, teachers, and administrators.
          </p>
        </div>
        <p className="relative z-10 text-sm text-white/90">
          © {new Date().getFullYear()} NexGen ERP
        </p>
      </section>
      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <div className="mb-6 lg:hidden">{renderLogo('h-16 w-16')}</div>
          <h2 className="mb-1 text-2xl font-bold text-gray-900">{title}</h2>
          {subtitle && <p className="mb-6 text-gray-500">{subtitle}</p>}
          {children}
          {footer && <div className="mt-6 text-center text-sm text-gray-600">{footer}</div>}
        </div>
      </section>
    </div>
  );
}