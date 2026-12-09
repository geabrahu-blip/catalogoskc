import React, { useState, useEffect } from 'react';
import { FaTimes, FaCartPlus, FaArrowLeft, FaMinus, FaPlus } from 'react-icons/fa';
import { detectProductGender } from '../utils/catalogFilters';

export default function ProductModal({ product, onClose, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [product, onClose]);

  if (!product) return null;

  const imageUrl = product.image || 'https://via.placeholder.com/600x600?text=Sin+Imagen';
  const comparePriceNum = Number(product.comparePrice) || 0;
  const sellingPriceNum = Number(product.sellingPrice) || 0;
  const priceBsNum = Number(product.priceBs) || 0;

  const hasDiscount = comparePriceNum > 0 && comparePriceNum > sellingPriceNum;
  const discountPercentage = hasDiscount
    ? Math.round(((comparePriceNum - sellingPriceNum) / comparePriceNum) * 100)
    : 0;
  const currentPrice = sellingPriceNum > 0 ? sellingPriceNum : priceBsNum;

  const genderKey = detectProductGender(product);
  const genderLabel =
    genderKey === 'mujer' ? 'Mujer' : genderKey === 'varon' ? 'Varón' : genderKey === 'unisex' ? 'Unisex' : '';

  const hasDetails = product.skinType || product.benefits || product.keyIngredients || product.usage;

  const handleConfirmAdd = (e) => {
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(product, true, quantity);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-[#2d0719]/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom-Sheet (mobile) / Centered Modal (desktop) */}
      <div
        className="relative z-10 w-full sm:max-w-lg max-h-[92dvh] sm:max-h-[88vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-skc-purple/20 vs-animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-white flex-none">
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        {/* Sticky Top Navigation Bar */}
        <div className="flex-none flex items-center justify-between px-4 py-2.5 border-b border-gray-100 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-skc-wine-deep hover:text-skc-purple px-2.5 py-1.5 rounded-full bg-skc-background hover:bg-skc-purple/10 transition-colors"
          >
            <FaArrowLeft className="text-xs" />
            <span>Volver al catálogo</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors"
            aria-label="Cerrar detalles del producto"
          >
            <FaTimes className="text-base" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Large Product Image */}
          <div className="relative w-full h-72 sm:h-80 bg-[#faf4f7] flex items-center justify-center overflow-hidden">
            {hasDiscount && (
              <span className="absolute top-3 left-3 z-10 bg-gradient-to-r from-[#b91c1c] to-[#881337] text-white text-xs font-black px-3 py-1 rounded-full shadow-md tracking-wide">
                -{discountPercentage}% OFERTA
              </span>
            )}
            <img
              src={imageUrl}
              alt={product.name}
              className="w-full h-full object-contain p-3"
              decoding="async"
            />
          </div>

          {/* Product Meta & Description */}
          <div className="p-4 sm:p-6 space-y-4">
            <div>
              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {product.presentation && (
                  <span className="text-[11px] font-bold text-skc-wine-deep bg-skc-background border border-skc-purple/20 px-2.5 py-0.5 rounded-full">
                    {product.presentation}
                  </span>
                )}
                {product.category && (
                  <span className="text-[11px] font-semibold text-gray-700 bg-gray-100 px-2.5 py-0.5 rounded-full">
                    {product.category}
                  </span>
                )}
                {genderLabel && (
                  <span className="text-[11px] font-bold text-skc-wine bg-amber-50 border border-skc-gold/50 px-2.5 py-0.5 rounded-full">
                    {genderLabel}
                  </span>
                )}
              </div>

              {product.brand && (
                <p className="text-xs font-extrabold text-skc-copper uppercase tracking-wider mb-0.5">
                  {product.brand}
                </p>
              )}

              <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
                {product.name}
              </h2>
            </div>

            {hasDetails && (
              <div className="bg-skc-background/70 rounded-2xl p-4 border border-skc-purple/10 space-y-2.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-skc-wine-deep">
                  Detalles del Producto
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  {product.skinType && (
                    <li>
                      <span className="font-bold text-skc-wine-deep mr-1">Tipo de piel:</span>
                      <span>{product.skinType}</span>
                    </li>
                  )}
                  {product.benefits && (
                    <li>
                      <span className="font-bold text-skc-wine-deep mr-1">Beneficios:</span>
                      <span>{product.benefits}</span>
                    </li>
                  )}
                  {product.keyIngredients && (
                    <li>
                      <span className="font-bold text-skc-wine-deep mr-1">Ingredientes clave:</span>
                      <span>{product.keyIngredients}</span>
                    </li>
                  )}
                  {product.usage && (
                    <li>
                      <span className="font-bold text-skc-wine-deep mr-1">Modo de uso:</span>
                      <span>{product.usage}</span>
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom Bar: Price + Quantity + Add to Cart */}
        <div className="flex-none bg-white border-t border-gray-200 px-4 py-3.5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              {hasDiscount && (
                <span className="text-xs text-gray-400 line-through font-medium block leading-none mb-0.5">
                  Bs. {(comparePriceNum * quantity).toFixed(2)}
                </span>
              )}
              <span className="text-2xl font-black text-skc-wine-deep leading-none">
                Bs. {(currentPrice * quantity).toFixed(2)}
              </span>
            </div>

            {/* Quantity selector */}
            <div className="flex items-center bg-skc-background border border-skc-purple/20 rounded-full p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full bg-white text-skc-wine-deep flex items-center justify-center shadow-sm hover:bg-gray-50 active:scale-90 transition"
                aria-label="Disminuir cantidad"
              >
                <FaMinus className="text-xs" />
              </button>
              <span className="w-9 text-center font-black text-sm text-skc-wine-deep">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-full bg-white text-skc-wine-deep flex items-center justify-center shadow-sm hover:bg-gray-50 active:scale-90 transition"
                aria-label="Aumentar cantidad"
              >
                <FaPlus className="text-xs" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmAdd}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#7a1642] via-[#6e123b] to-[#4a0c2a] hover:opacity-95 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg border border-skc-gold/40 active:scale-[0.99] transition"
          >
            <FaCartPlus className="text-lg text-skc-gold-light" />
            <span>Añadir al carrito</span>
          </button>
        </div>
      </div>
    </div>
  );
}
