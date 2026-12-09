import React from 'react';

export default function SplashLoader() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_#7a1642_0%,_#4a0c2a_70%,_#34081e_100%)] text-white vs-perspective"
      role="status"
      aria-label="Cargando Victoria Shop"
    >
      <div className="w-[140px] h-[140px] rounded-full p-1 bg-gradient-to-br from-[#f7d774] via-[#c5417b] to-[#f7d774] shadow-[0_0_35px_rgba(247,215,116,0.35),0_12px_28px_rgba(0,0,0,0.4)] vs-animate-spin3d">
        <img
          src="/logo-victoria-navidad.jpeg"
          alt="Victoria Shop"
          className="w-full h-full rounded-full object-cover block"
          fetchPriority="high"
        />
      </div>
      <p className="mt-5 text-xs font-bold tracking-[0.2em] uppercase text-[#f7d774]">
        Victoria Shop
      </p>
      <p className="mt-1.5 text-[11px] text-white/75 tracking-wide">
        Cargando catálogo...
      </p>
    </div>
  );
}
