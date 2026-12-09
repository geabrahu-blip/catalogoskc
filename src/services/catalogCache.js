import localforage from 'localforage';

const CACHE_KEY = 'victoria_catalog_swr_v1';

const catalogStore = localforage.createInstance({
  name: 'victoria-shop-catalog',
  storeName: 'catalog_cache',
});

export async function getCachedCatalog() {
  try {
    const cached = await catalogStore.getItem(CACHE_KEY);
    if (cached && Array.isArray(cached.products) && cached.products.length > 0) {
      return cached;
    }
    return null;
  } catch (err) {
    console.warn('Error reading catalog cache:', err);
    return null;
  }
}

export async function setCachedCatalog({ products, featuredBrands }) {
  try {
    await catalogStore.setItem(CACHE_KEY, {
      products,
      featuredBrands,
      updatedAt: Date.now(),
    });
  } catch (err) {
    console.warn('Error writing catalog cache:', err);
  }
}
