import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import ProductSkeleton from './components/ProductSkeleton';
import ProductCarousel from './components/ProductCarousel';
import SplashLoader from './components/SplashLoader';
import Snowfall from './components/Snowfall';
import Toast from './components/Toast';
import { db } from './firebase';
import { collection, getDocs, query, doc, getDoc } from 'firebase/firestore';
import { normalizeText } from './utils/textUtils';
import {
  isPerfumeProduct,
  isSkincareProduct,
  detectProductGender,
  isWomenPerfume,
  getShortCategoryLabel,
} from './utils/catalogFilters';
import { getCachedCatalog, setCachedCatalog } from './services/catalogCache';

// Lazy-loaded heavy modals/drawers for faster initial bundle
const CartDrawer = lazy(() => import('./components/CartDrawer'));
const ProductModal = lazy(() => import('./components/ProductModal'));
const LocationModal = lazy(() => import('./components/LocationModal'));

const MAIN_SECTIONS = [
  { id: 'all', label: 'Todo' },
  { id: 'perfumes_mujer', label: 'Perfumes Mujer ✨', featured: true },
  { id: 'perfumes', label: 'Perfumes' },
  { id: 'skincare', label: 'Skincare' },
];

const PERFUME_GENDER_PILLS = [
  { id: 'all', label: 'Todos' },
  { id: 'mujer', label: 'Mujer' },
  { id: 'varon', label: 'Varón' },
  { id: 'unisex', label: 'Unisex' },
];

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featuredBrands, setFeaturedBrands] = useState([]);

  // Navigation & filter states
  const [activeSection, setActiveSection] = useState('all'); // 'all' | 'perfumes_mujer' | 'perfumes' | 'skincare'
  const [perfumeGenderFilter, setPerfumeGenderFilter] = useState('all'); // 'all' | 'mujer' | 'varon' | 'unisex'
  const [skincareSubcategory, setSkincareSubcategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [isViewingAllCatalog, setIsViewingAllCatalog] = useState(false);

  // Cart & modals
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Toast
  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);

  // Pagination
  const [visibleCount, setVisibleCount] = useState(20);

  // Stale-While-Revalidate (SWR) catalog load with localforage
  useEffect(() => {
    let isMounted = true;

    const loadCatalog = async () => {
      // 1. Try instant local cache first
      const cached = await getCachedCatalog();
      if (isMounted && cached) {
        setProducts(cached.products);
        setFeaturedBrands(cached.featuredBrands || []);
        setLoading(false);
      }

      // 2. Revalidate from Firestore in background (or first load)
      try {
        const hasFirebaseConfig = import.meta.env.VITE_FIREBASE_API_KEY;
        let validProducts = [];
        let fetchedFeaturedBrands = [];

        if (!hasFirebaseConfig || !db) {
          validProducts = [
            {
              id: '1',
              name: 'Sérum Ácido Hialurónico',
              brand: 'Mock Skincare',
              category: 'Sérums / Tratamientos',
              presentation: '30 ml',
              sellingPrice: 120,
              comparePrice: 150,
              image: 'https://via.placeholder.com/400x500?text=Serum',
              skinType: 'Todo tipo de piel',
              benefits: 'Hidratación profunda, rellena líneas de expresión.',
              keyIngredients: 'Ácido Hialurónico, Vitamina B5',
              usage: 'Aplicar 2-3 gotas sobre la piel húmeda antes de cremas.',
              createdAt: 1716300000000,
              lastRestockDate: 1718892000000,
            },
            {
              id: '2',
              name: 'Perfume Floral Mujer EDP',
              brand: 'Victoria Essence',
              category: 'Perfumes',
              gender: 'Mujer',
              presentation: '100 ml',
              sellingPrice: 280,
              comparePrice: 340,
              image: 'https://via.placeholder.com/400x500?text=Perfume+Mujer',
              createdAt: 1718892000000,
            },
          ];
        } else {
          // Run settings and catalog queries in parallel
          const [settingsResult, catalogSnapshot] = await Promise.all([
            getDoc(doc(db, 'settings', 'catalog_config')).catch((err) => {
              console.error('Error fetching settings:', err);
              return null;
            }),
            getDocs(query(collection(db, 'public_catalog'))),
          ]);

          if (settingsResult && settingsResult.exists()) {
            const data = settingsResult.data();
            if (Array.isArray(data.featuredBrands)) {
              fetchedFeaturedBrands = data.featuredBrands;
            }
          }

          const productsList = catalogSnapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          }));
          validProducts = productsList.filter((p) => p.name);
        }

        if (isMounted) {
          setProducts(validProducts);
          setFeaturedBrands(fetchedFeaturedBrands);
          setLoading(false);
        }

        if (validProducts.length > 0) {
          setCachedCatalog({
            products: validProducts,
            featuredBrands: fetchedFeaturedBrands,
          });
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCatalog();

    return () => {
      isMounted = false;
    };
  }, []);

  // Skincare subcategories extracted dynamically from skincare products
  const skincareSubcategories = useMemo(() => {
    const cats = new Set();
    products.forEach((p) => {
      if (isSkincareProduct(p) && p.category) {
        cats.add(p.category);
      }
    });
    return [...cats].sort();
  }, [products]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    const searchNorm = normalizeText(searchTerm);

    const list = products.filter((product) => {
      // Search overrides section if user is typing from anywhere, or combines cleanly
      if (searchNorm) {
        const nameNorm = normalizeText(product.name);
        const brandNorm = normalizeText(product.brand);
        const categoryNorm = normalizeText(product.category);
        const genderNorm = normalizeText(product.gender);
        const matchesSearch =
          nameNorm.includes(searchNorm) ||
          brandNorm.includes(searchNorm) ||
          categoryNorm.includes(searchNorm) ||
          genderNorm.includes(searchNorm);
        if (!matchesSearch) return false;
      }

      if (isViewingAllCatalog) return true;

      if (selectedBrand && product.brand !== selectedBrand) {
        return false;
      }

      if (activeSection === 'perfumes_mujer') {
        return isWomenPerfume(product);
      }

      if (activeSection === 'perfumes') {
        if (!isPerfumeProduct(product)) return false;
        if (perfumeGenderFilter !== 'all') {
          return detectProductGender(product) === perfumeGenderFilter;
        }
        return true;
      }

      if (activeSection === 'skincare') {
        if (!isSkincareProduct(product)) return false;
        if (skincareSubcategory && product.category !== skincareSubcategory) {
          return false;
        }
        return true;
      }

      return true;
    });

    if (isViewingAllCatalog || activeSection !== 'all') {
      return [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    return list;
  }, [
    products,
    searchTerm,
    isViewingAllCatalog,
    selectedBrand,
    activeSection,
    perfumeGenderFilter,
    skincareSubcategory,
  ]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  // Featured carousels for Home ("Todo")
  const womenPerfumesCarousel = useMemo(() => {
    return [...products]
      .filter((p) => isWomenPerfume(p))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 12);
  }, [products]);

  const newArrivals = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 10);
  }, [products]);

  const restockedItems = useMemo(() => {
    return [...products]
      .filter((p) => p.lastRestockDate && p.createdAt && p.lastRestockDate > p.createdAt)
      .sort((a, b) => (b.lastRestockDate || 0) - (a.lastRestockDate || 0))
      .slice(0, 10);
  }, [products]);

  const featuredBrandCarousels = useMemo(() => {
    return featuredBrands
      .map((brandName) => ({
        brandName,
        products: [...products]
          .filter((p) => p.brand === brandName)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
          .slice(0, 6),
      }))
      .filter((carousel) => carousel.products.length > 0);
  }, [featuredBrands, products]);

  const cartItemCount = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.quantity, 0),
    [cartItems]
  );

  const isPureHome =
    activeSection === 'all' && !searchTerm && !selectedBrand && !isViewingAllCatalog;

  const handleAddToCart = (product, fromDetails = false, qty = 1) => {
    const safeQty = Math.max(1, Number(qty) || 1);
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + safeQty } : item
        );
      }
      return [...prev, { ...product, quantity: safeQty }];
    });

    const message = fromDetails
      ? `¡${safeQty > 1 ? `${safeQty} unidades añadidas` : 'Producto añadido'} al carrito!`
      : '¡Producto añadido al carrito!';
    setToastMessage(message);
    setIsToastVisible(true);
  };

  const handleUpdateQuantity = (id, newQuantity) => {
    if (newQuantity < 1) return;
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: newQuantity } : item))
    );
  };

  const handleRemoveItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setIsViewingAllCatalog(false);
    setVisibleCount(20);
  };

  const handleSectionSelect = (sectionId) => {
    setActiveSection(sectionId);
    setPerfumeGenderFilter('all');
    setSkincareSubcategory('');
    setSelectedBrand('');
    setIsViewingAllCatalog(false);
    setVisibleCount(20);
  };

  const handleBrandSelect = (brand) => {
    setSelectedBrand(brand || '');
    setActiveSection('all');
    setIsViewingAllCatalog(false);
    setVisibleCount(20);
  };

  const handleViewAllCatalog = () => {
    setSearchTerm('');
    setSelectedBrand('');
    setActiveSection('all');
    setIsViewingAllCatalog(true);
    setVisibleCount(20);
  };

  const resetToHome = () => {
    setSearchTerm('');
    setSelectedBrand('');
    setActiveSection('all');
    setPerfumeGenderFilter('all');
    setSkincareSubcategory('');
    setIsViewingAllCatalog(false);
    setVisibleCount(20);
  };

  // Show 3D Christmas logo splash only on first visit when there is no cached catalog yet
  if (loading && products.length === 0) {
    return <SplashLoader />;
  }

  return (
    <div className="min-h-screen bg-skc-background font-sans text-gray-800 pb-16 relative">
      {/* Subtle 2-layer Christmas Snowfall (pointer-events-none, 60fps CSS) */}
      <Snowfall />

      {/* Header 1B: 52px bar + protruding 64px Christmas medallion + integrated Search/Location/Cart */}
      <Header
        cartItemCount={cartItemCount}
        onCartClick={() => setIsCartOpen(true)}
        onLocationClick={() => setIsLocationOpen(true)}
        onLogoClick={resetToHome}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        searchResults={searchTerm ? filteredProducts.slice(0, 5) : []}
        onProductSelect={(product) => setSelectedProduct(product)}
      />

      {/* Sticky Quick-Access Section Pills (2A) */}
      <nav
        aria-label="Secciones del catálogo"
        className="sticky top-[52px] z-30 bg-skc-background/95 backdrop-blur-md border-b border-skc-purple/15 pt-4 pb-2.5 shadow-[0_2px_10px_rgba(80,21,72,0.06)]"
      >
        <div className="container mx-auto px-3 sm:px-4">
          {/* Primary Section Pills */}
          <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
            {MAIN_SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id && !selectedBrand && !isViewingAllCatalog;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSectionSelect(sec.id)}
                  className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all flex-shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#7a1642] to-[#4a0c2a] text-skc-gold-light shadow-md border border-skc-gold/50'
                      : sec.featured
                      ? 'bg-white text-skc-wine-deep border border-skc-gold/70 shadow-sm hover:bg-amber-50'
                      : 'bg-white/90 text-gray-700 border border-skc-purple/15 hover:border-skc-purple/40'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>

          {/* Dynamic Sub-Pills for Perfumes (Gender) */}
          {activeSection === 'perfumes' && (
            <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar mt-2 pt-1.5 border-t border-skc-purple/10">
              {PERFUME_GENDER_PILLS.map((pill) => {
                const isActive = perfumeGenderFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => {
                      setPerfumeGenderFilter(pill.id);
                      setVisibleCount(20);
                    }}
                    className={`whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-bold transition-colors flex-shrink-0 ${
                      isActive
                        ? 'bg-skc-wine text-white shadow-sm'
                        : 'bg-white text-skc-wine-deep border border-skc-purple/15 hover:bg-skc-purple/10'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Dynamic Sub-Pills for Skincare (Subcategories) */}
          {activeSection === 'skincare' && skincareSubcategories.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar mt-2 pt-1.5 border-t border-skc-purple/10">
              <button
                type="button"
                onClick={() => {
                  setSkincareSubcategory('');
                  setVisibleCount(20);
                }}
                className={`whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-bold transition-colors flex-shrink-0 ${
                  skincareSubcategory === ''
                    ? 'bg-skc-wine text-white shadow-sm'
                    : 'bg-white text-skc-wine-deep border border-skc-purple/15 hover:bg-skc-purple/10'
                }`}
              >
                Todos
              </button>
              {skincareSubcategories.map((cat) => {
                const isActive = skincareSubcategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSkincareSubcategory(cat);
                      setVisibleCount(20);
                    }}
                    className={`whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-bold transition-colors flex-shrink-0 ${
                      isActive
                        ? 'bg-skc-wine text-white shadow-sm'
                        : 'bg-white text-skc-wine-deep border border-skc-purple/15 hover:bg-skc-purple/10'
                    }`}
                  >
                    {getShortCategoryLabel(cat)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Active Filter Context Bar */}
        {!isPureHome && (
          <div className="mb-4 flex items-center justify-between gap-2 bg-white rounded-xl px-3.5 py-2.5 border border-skc-purple/15 shadow-sm">
            <span className="text-skc-wine-deep font-bold text-xs sm:text-sm truncate">
              {searchTerm && `Resultados para "${searchTerm}" (${filteredProducts.length})`}
              {!searchTerm && isViewingAllCatalog && `Todo el catálogo (${filteredProducts.length})`}
              {!searchTerm && selectedBrand && `Marca: ${selectedBrand} (${filteredProducts.length})`}
              {!searchTerm &&
                !selectedBrand &&
                !isViewingAllCatalog &&
                activeSection === 'perfumes_mujer' &&
                `Perfumes de Mujer (${filteredProducts.length})`}
              {!searchTerm &&
                !selectedBrand &&
                !isViewingAllCatalog &&
                activeSection === 'perfumes' &&
                `Perfumes${
                  perfumeGenderFilter !== 'all' ? ` · ${perfumeGenderFilter.toUpperCase()}` : ''
                } (${filteredProducts.length})`}
              {!searchTerm &&
                !selectedBrand &&
                !isViewingAllCatalog &&
                activeSection === 'skincare' &&
                `Skincare${
                  skincareSubcategory ? ` · ${getShortCategoryLabel(skincareSubcategory)}` : ''
                } (${filteredProducts.length})`}
            </span>

            <button
              type="button"
              onClick={resetToHome}
              className="flex-shrink-0 inline-flex items-center gap-1 text-xs font-bold text-white bg-skc-wine hover:bg-skc-wine-deep px-3 py-1.5 rounded-full transition-colors shadow-sm"
            >
              <span>&larr;</span> Inicio
            </button>
          </div>
        )}

        {/* Home View ("Todo"): Featured Carousels */}
        {isPureHome && (
          <div className="flex flex-col gap-3">
            {/* Highlighted Carousel: Perfumes de Mujer — Especial Navidad */}
            {womenPerfumesCarousel.length > 0 && (
              <ProductCarousel
                title="🎁 Perfumes de Mujer — Especial Navidad"
                subtitle="Fragancias originales listas para regalar"
                products={womenPerfumesCarousel}
                onAddToCart={handleAddToCart}
                onViewDetails={setSelectedProduct}
                onViewAll={() => handleSectionSelect('perfumes_mujer')}
                highlight
                priorityFirstItems
              />
            )}

            <ProductCarousel
              title="✨ Novedades"
              products={newArrivals}
              onAddToCart={handleAddToCart}
              onViewDetails={setSelectedProduct}
              onViewAll={handleViewAllCatalog}
              priorityFirstItems={womenPerfumesCarousel.length === 0}
            />

            {featuredBrandCarousels.map((carousel) => (
              <ProductCarousel
                key={carousel.brandName}
                title={`✨ Novedades en ${carousel.brandName}`}
                products={carousel.products}
                brandName={carousel.brandName}
                onViewAll={handleBrandSelect}
                onAddToCart={handleAddToCart}
                onViewDetails={setSelectedProduct}
              />
            ))}

            <ProductCarousel
              title="📦 ¡Volvieron!"
              products={restockedItems}
              onAddToCart={handleAddToCart}
              onViewDetails={setSelectedProduct}
            />
          </div>
        )}

        {/* Grid View (Section, Brand, Search, or View All) */}
        {!isPureHome && (
          <>
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
                {[...Array(8)].map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
                  {visibleProducts.map((product, idx) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                      onViewDetails={setSelectedProduct}
                      priority={idx < 4}
                    />
                  ))}
                </div>

                {visibleCount < filteredProducts.length && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + 20)}
                      className="bg-gradient-to-r from-[#7a1642] to-[#4a0c2a] border border-skc-gold/40 text-skc-gold-light hover:opacity-95 font-bold py-3 px-8 rounded-full transition-opacity shadow-md text-sm"
                    >
                      Ver más productos
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 px-4 bg-white rounded-2xl shadow-sm border border-skc-purple/15">
                <p className="text-lg font-bold text-skc-wine-deep mb-1">
                  No encontramos productos en esta sección.
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Prueba con otra categoría o palabra clave.
                </p>
                <button
                  type="button"
                  onClick={resetToHome}
                  className="bg-skc-wine text-white font-bold text-xs px-5 py-2.5 rounded-full hover:bg-skc-wine-deep transition"
                >
                  Volver al inicio
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Lazy-loaded Modals & Drawers */}
      <Suspense fallback={null}>
        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
          />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {isLocationOpen && (
          <LocationModal
            isOpen={isLocationOpen}
            onClose={() => setIsLocationOpen(false)}
          />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {selectedProduct && (
          <ProductModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
          />
        )}
      </Suspense>

      <Toast
        message={toastMessage}
        isVisible={isToastVisible}
        onClose={() => setIsToastVisible(false)}
      />
    </div>
  );
}

export default App;
