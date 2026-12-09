import React, { useRef, useEffect, useState } from 'react';
import ProductCard from './ProductCard';

export default function ProductCarousel({
  title,
  subtitle,
  products,
  onAddToCart,
  onViewDetails,
  brandName,
  onViewAll,
  highlight = false,
  priorityFirstItems = false,
}) {
  const carouselRef = useRef(null);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);

  useEffect(() => {
    if (!isAutoScrolling || !carouselRef.current || !products || products.length <= 2) return;

    const intervalId = setInterval(() => {
      const carousel = carouselRef.current;
      if (!carousel) return;

      const firstChild = carousel.children[0];
      if (!firstChild) return;

      const itemWidth = firstChild.offsetWidth + 12;

      if (carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 10) {
        carousel.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        carousel.scrollBy({ left: itemWidth, behavior: 'smooth' });
      }
    }, 5500);

    return () => clearInterval(intervalId);
  }, [isAutoScrolling, products]);

  const handleInteraction = () => {
    setIsAutoScrolling(false);
  };

  if (!products || products.length === 0) return null;

  return (
    <section
      className={`w-full my-2 md:my-4 ${
        highlight
          ? 'bg-gradient-to-br from-[#7a1642]/10 via-[#fdf2f7] to-[#e8be5a]/15 rounded-2xl p-3 sm:p-4 border border-skc-gold/35 shadow-sm'
          : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg md:text-xl font-black text-skc-wine-deep tracking-tight truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-skc-wine/75 font-medium truncate">
              {subtitle}
            </p>
          )}
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={() => onViewAll(brandName || null)}
            className="flex-shrink-0 text-xs font-bold text-skc-wine-deep bg-white hover:bg-skc-wine-deep hover:text-white border border-skc-purple/25 px-3 py-1.5 rounded-full transition-colors shadow-sm"
          >
            Ver todos
          </button>
        )}
      </div>

      <div
        ref={carouselRef}
        className="flex overflow-x-auto gap-3 pb-2 snap-x snap-mandatory hide-scrollbar"
        onTouchStart={handleInteraction}
        onMouseDown={handleInteraction}
      >
        {products.map((product, idx) => (
          <div
            key={product.id}
            className="w-[44vw] sm:w-[210px] md:w-[230px] flex-shrink-0 snap-start"
          >
            <ProductCard
              product={product}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
              priority={priorityFirstItems && idx < 4}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
