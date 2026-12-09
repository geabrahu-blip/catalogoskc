import React, { useEffect } from 'react';
import { FaMapMarkerAlt, FaClock, FaTimes, FaPhoneAlt } from 'react-icons/fa';

export default function LocationModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Nuestras Sucursales"
    >
      <div
        className="bg-gradient-to-br from-skc-wine via-skc-purple-dark to-skc-wine-deep border border-white/20 rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto vs-animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-skc-wine-deep/95 backdrop-blur px-5 py-4 border-b border-white/10 flex justify-between items-center z-10">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <FaMapMarkerAlt className="text-skc-gold-light" />
            Nuestras Sucursales
          </h2>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
            aria-label="Cerrar ubicaciones"
          >
            <FaTimes className="text-lg" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-6 p-5 sm:p-6">
          {/* Sucursal Centro */}
          <div className="flex flex-col md:flex-row gap-5 border-b border-white/10 pb-6">
            <div className="w-full md:w-1/2">
              <img
                src="/sucursal-centro-v2.jpeg"
                alt="Victoria Shop - Sucursal Centro"
                className="w-full h-44 md:h-full object-cover rounded-xl border border-white/15"
                loading="lazy"
              />
            </div>
            <div className="w-full md:w-1/2 flex flex-col space-y-3 justify-center">
              <h3 className="text-lg sm:text-xl font-bold text-skc-gold-light">Sucursal Centro</h3>

              <div className="flex flex-col gap-2.5 text-white">
                <div className="flex items-start gap-3 bg-white/10 p-3 rounded-xl border border-white/15">
                  <FaClock className="mt-1 text-base text-skc-gold-light flex-shrink-0" />
                  <div>
                    <p className="font-bold text-sm">Horarios de Atención</p>
                    <p className="text-xs sm:text-sm text-gray-200">Lunes a Sábado: 09:30 - 19:30</p>
                    <p className="text-xs sm:text-sm text-gray-200">Domingo: Cerrado</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/15">
                  <FaPhoneAlt className="text-base text-skc-gold-light flex-shrink-0" />
                  <a href="tel:63144471" className="font-bold text-sm hover:underline">
                    63144471
                  </a>
                </div>
              </div>

              <a
                href="https://maps.app.goo.gl/kjwQV9D9CyJW3T5y8"
                target="_blank"
                rel="noopener noreferrer"
                className="text-center bg-skc-gold hover:bg-skc-gold-light text-skc-wine-deep font-bold py-2.5 px-4 rounded-xl transition-colors text-sm shadow"
              >
                Abrir en Google Maps
              </a>
            </div>
          </div>

          {/* Sucursal Norte */}
          <div className="flex flex-col md:flex-row gap-5">
            <div className="w-full md:w-1/2">
              <img
                src="/sucursal-norte-v2.jpg"
                alt="Victoria Shop - Sucursal Norte"
                className="w-full h-44 md:h-full object-cover rounded-xl border border-white/15"
                loading="lazy"
              />
            </div>
            <div className="w-full md:w-1/2 flex flex-col space-y-3 justify-center">
              <h3 className="text-lg sm:text-xl font-bold text-skc-gold-light">Sucursal Norte</h3>

              <div className="flex flex-col gap-2.5 text-white">
                <div className="flex items-start gap-3 bg-white/10 p-3 rounded-xl border border-white/15">
                  <FaClock className="mt-1 text-base text-skc-gold-light flex-shrink-0" />
                  <div>
                    <p className="font-bold text-sm">Horarios de Atención</p>
                    <p className="text-xs sm:text-sm text-gray-200">Martes a Domingo: 09:30 - 19:30</p>
                    <p className="text-xs sm:text-sm text-gray-200">Lunes: Cerrado</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/15">
                  <FaPhoneAlt className="text-base text-skc-gold-light flex-shrink-0" />
                  <a href="tel:63144471" className="font-bold text-sm hover:underline">
                    63144471
                  </a>
                </div>
              </div>

              <a
                href="https://maps.app.goo.gl/t2jfDuZRuqwrjD9X8?g_st=aw"
                target="_blank"
                rel="noopener noreferrer"
                className="text-center bg-skc-gold hover:bg-skc-gold-light text-skc-wine-deep font-bold py-2.5 px-4 rounded-xl transition-colors text-sm shadow"
              >
                Abrir en Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
