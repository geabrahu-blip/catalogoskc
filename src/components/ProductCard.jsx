import React from 'react';
import { FaPlus } from 'react-icons/fa';

export default function ProductCard({ product, onAddToCart, onViewDetails, priority = false }) {
  const imageUrl = product.image || 'https://via.placeholder.com/400x500?text=Sin+Imagen';

  const comparePriceNum = Number(product.comparePrice) || 0;
  const sellingPriceNum = Number(product.sellingPrice) || 0;
  const priceBsNum = Number(product.priceBs) || 0;

  const hasDiscount = comparePriceNum > 0 && comparePriceNum > sellingPriceNum;
  const discountPercentage = hasDiscount
    ? Math.round(((comparePriceNum - sellingPriceNum) / comparePriceNum) * 100)
    : 0;

  const currentPrice = sellingPriceNum > 0 ? sellingPriceNum : priceBsNum;

  return (
    <article
      onClick={() => onViewDetails && onViewDetails(product)}
      className="group bg-white rounded-2xl shadow-[0_3px_14px_rgba(80,21,72,0.08)] hover:shadow-[0_8px_24px_rgba(80,21,72,0.16)] border border-skc-purple/15 overflow-hidden flex flex-col h-full cursor-pointer transition-all duration-200 active:scale-[0.99]"
    >
      {/* Full-bleed 4:5 Product Image */}
      <div className="relative w-full aspect-[4/5] bg-[#faf4f7] overflow-hidden flex-shrink-0">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
        />

        {/* Discount badge */}
        {hasDiscount && (
          <span className="absolute top-2 left-2 z-10 bg-gradient-to-r from-[#b91c1c] to-[#881337] text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md tracking-wide">
            -{discountPercentage}%
          </span>
        )}

        {/* Presentation pill overlaid neatly on photo */}
        {product.presentation && (
          <span className="absolute bottom-2 left-2 z-10 bg-white/90 backdrop-blur-sm text-skc-wine-deep text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm border border-skc-purple/10">
            {product.presentation}
          </span>
        )}
      </div>

      {/* Compact Info Body */}
      <div className="p-2.5 sm:p-3 flex flex-col flex-grow">
        {product.brand && (
          <p className="text-[10px] font-extrabold text-skc-copper uppercase tracking-wider truncate mb-0.5">
            {product.brand}
          </p>
        )}

        <h3 className="text-[13px] sm:text-sm leading-snug font-bold text-gray-900 line-clamp-2 mb-2 flex-grow">
          {product.name}
        </h3>

        {/* Price (no redundant "PRECIO" label) + Circular Wine/Gold "+" Button */}
        <div className="flex items-end justify-between gap-2 mt-auto pt-1">
          <div className="flex flex-col min-w-0">
            {hasDiscount && (
              <span className="text-[11px] text-gray-400 line-through font-medium leading-none mb-0.5">
                Bs. {comparePriceNum.toFixed(2)}
              </span>
            )}
            <span
              className={`text-[17px] sm:text-[19px] font-black leading-none tracking-tight ${
                hasDiscount ? 'text-[#9f1239]' : 'text-skc-wine-deep'
              }`}
            >
              Bs. {currentPrice.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart && onAddToCart(product, false, 1);
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#7a1642] to-[#4a0c2a] hover:from-[#8f1c4f] hover:to-[#5c0f32] text-skc-gold-light border border-skc-gold/40 flex items-center justify-center shadow-md active:scale-90 transition flex-shrink-0"
            aria-label={`Añadir ${product.name} al carrito`}
          >
            <FaPlus className="text-sm" />
          </button>
        </div>
      </div>
    </article>
  );
}
