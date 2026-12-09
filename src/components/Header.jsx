import React, { useState, useEffect, useRef } from 'react';
import { FaShoppingCart, FaSearch, FaMapMarkerAlt, FaTimes } from 'react-icons/fa';

export default function Header({
  cartItemCount,
  onCartClick,
  onLocationClick,
  onLogoClick,
  searchTerm,
  onSearchChange,
  searchResults = [],
  onProductSelect,
}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowDropdown(false);
        if (!searchTerm) {
          setIsSearchOpen(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchTerm]);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleOpenSearch = () => {
    setIsSearchOpen(true);
    if (searchTerm) setShowDropdown(true);
  };

  const handleCloseSearch = () => {
    setShowDropdown(false);
    setIsSearchOpen(false);
    if (searchTerm && onSearchChange) {
      onSearchChange({ target: { value: '' } });
    }
  };

  const handleSearchChangeLocal = (e) => {
    if (onSearchChange) onSearchChange(e);
    setShowDropdown(Boolean(e.target.value));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      setShowDropdown(false);
    } else if (e.key === 'Escape') {
      handleCloseSearch();
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-[#4a0c2a] via-[#7a1642] to-[#4a0c2a] text-white shadow-[0_4px_16px_rgba(74,12,42,0.35)] border-b border-skc-gold/30">
      <div className="container mx-auto px-3 sm:px-4 h-[52px] flex items-center justify-between relative">
        {/* Left: Search button */}
        <div className="flex items-center w-24">
          <button
            type="button"
            onClick={handleOpenSearch}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition"
            aria-label="Buscar productos"
          >
            <FaSearch className="text-lg text-white" />
          </button>
        </div>

        {/* Center: Protruding Christmas Medallion (64px) */}
        <button
          type="button"
          onClick={onLogoClick}
          title="Victoria Shop — Volver al inicio"
          aria-label="Victoria Shop — Volver al inicio"
          className="absolute left-1/2 -translate-x-1/2 top-1 z-20 w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-br from-[#f7d774] via-[#c5417b] to-[#e8be5a] shadow-[0_6px_18px_rgba(74,12,42,0.5)] hover:scale-105 active:scale-95 transition-transform"
        >
          <img
            src="/logo-victoria-navidad.jpeg"
            alt="Victoria Shop"
            className="w-full h-full rounded-full object-cover block"
            fetchPriority="high"
          />
        </button>

        {/* Right: Location + Cart */}
        <div className="flex items-center justify-end gap-1 w-24">
          <button
            type="button"
            onClick={onLocationClick}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition"
            aria-label="Ver sucursales y horarios"
            title="Nuestras sucursales"
          >
            <FaMapMarkerAlt className="text-lg text-skc-gold-light" />
          </button>

          <button
            type="button"
            onClick={onCartClick}
            className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition"
            aria-label="Ver carrito"
          >
            <FaShoppingCart className="text-lg text-white" />
            {cartItemCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center text-[10px] font-black leading-none text-skc-wine-deep bg-skc-gold-light rounded-full shadow">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>

        {/* Expandable Search Overlay */}
        {isSearchOpen && (
          <div
            ref={searchContainerRef}
            className="absolute inset-0 z-30 bg-gradient-to-r from-[#4a0c2a] via-[#7a1642] to-[#4a0c2a] px-3 sm:px-4 flex items-center"
          >
            <div className="relative w-full max-w-xl mx-auto flex items-center gap-2">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-skc-wine/70 text-sm pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Buscar perfumes, marcas, skincare..."
                  className="w-full pl-9 pr-9 py-2 rounded-full bg-white text-gray-800 text-sm shadow-inner focus:outline-none focus:ring-2 focus:ring-skc-gold"
                  value={searchTerm}
                  onChange={handleSearchChangeLocal}
                  onFocus={() => searchTerm && setShowDropdown(true)}
                  onKeyDown={handleKeyDown}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onSearchChange) onSearchChange({ target: { value: '' } });
                      setShowDropdown(false);
                      searchInputRef.current?.focus();
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                    aria-label="Limpiar búsqueda"
                  >
                    <FaTimes className="text-xs" />
                  </button>
                )}

                {/* Autocomplete Dropdown */}
                {searchTerm && showDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl overflow-hidden z-50 border border-skc-purple/15 max-h-[60vh] overflow-y-auto">
                    {searchResults.length > 0 ? (
                      searchResults.map((product) => (
                        <div
                          key={product.id}
                          onClick={() => {
                            setShowDropdown(false);
                            setIsSearchOpen(false);
                            if (onProductSelect) onProductSelect(product);
                          }}
                          className="flex items-center p-2.5 hover:bg-skc-background cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                        >
                          <div className="w-11 h-11 flex-shrink-0 bg-gray-50 rounded-lg overflow-hidden mr-3 border border-gray-100">
                            <img
                              src={product.image || 'https://via.placeholder.com/150'}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-grow min-w-0">
                            <p className="text-sm font-semibold text-gray-800 truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-skc-wine font-medium truncate">
                              {product.brand}
                              {product.sellingPrice ? ` · Bs. ${Number(product.sellingPrice).toFixed(2)}` : ''}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-sm text-gray-500">
                        No se encontraron productos.
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleCloseSearch}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center flex-shrink-0 transition"
                aria-label="Cerrar buscador"
              >
                <FaTimes className="text-sm text-white" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
