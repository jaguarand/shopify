import * as FileSystem from 'expo-file-system/legacy';

const cacheFile = `${FileSystem.documentDirectory}product-cache.json`;
const recentlyViewedLimit = 20;

async function readCache() {
  try {
    const info = await FileSystem.getInfoAsync(cacheFile);
    if (!info.exists) {
      return { products: [], recentlyViewed: [], updatedAt: null };
    }

    const raw = await FileSystem.readAsStringAsync(cacheFile);
    return JSON.parse(raw);
  } catch {
    return { products: [], recentlyViewed: [], updatedAt: null };
  }
}

async function writeCache(cache) {
  await FileSystem.writeAsStringAsync(cacheFile, JSON.stringify(cache));
}

export async function getCachedProducts() {
  const cache = await readCache();
  return Array.isArray(cache.products) ? cache.products : [];
}

export async function cacheProducts(products) {
  const cache = await readCache();
  await writeCache({
    ...cache,
    products,
    updatedAt: new Date().toISOString()
  });
}

export async function cacheViewedProduct(product) {
  const cache = await readCache();
  const previous = Array.isArray(cache.recentlyViewed) ? cache.recentlyViewed : [];
  const recentlyViewed = [
    product,
    ...previous.filter((item) => item.id !== product.id)
  ].slice(0, recentlyViewedLimit);
  const cachedProducts = Array.isArray(cache.products) ? cache.products : [];
  const products = [
    product,
    ...cachedProducts.filter((item) => item.id !== product.id)
  ];

  await writeCache({
    ...cache,
    products,
    recentlyViewed,
    updatedAt: new Date().toISOString()
  });
}
