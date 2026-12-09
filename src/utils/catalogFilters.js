import { normalizeText } from './textUtils';

const PERFUME_KEYWORDS = ['perfum', 'fraganc', 'colonia', 'eau de', 'edp', 'edt', 'parfum', 'body mist', 'splash'];
const WOMEN_KEYWORDS = ['mujer', 'dama', 'femme', 'woman', 'women', 'for her', 'ella', 'lady', 'girl', 'femenino'];
const MEN_KEYWORDS = ['varon', 'hombre', 'homme', 'man', 'men', 'pour homme', 'for him', 'caballero', 'masculino'];
const UNISEX_KEYWORDS = ['unisex'];

export function isPerfumeProduct(product) {
  if (!product) return false;
  const catNorm = normalizeText(product.category);
  const nameNorm = normalizeText(product.name);
  return PERFUME_KEYWORDS.some((kw) => catNorm.includes(kw) || nameNorm.includes(kw));
}

export function isSkincareProduct(product) {
  if (!product) return false;
  return !isPerfumeProduct(product);
}

/**
 * Returns 'mujer' | 'varon' | 'unisex' | ''
 * Uses product.gender first, then falls back to keyword matching on name/category/brand.
 */
export function detectProductGender(product) {
  if (!product) return '';

  const explicit = normalizeText(product.gender);
  if (explicit) {
    if (WOMEN_KEYWORDS.some((kw) => explicit.includes(kw))) return 'mujer';
    if (MEN_KEYWORDS.some((kw) => explicit.includes(kw))) return 'varon';
    if (UNISEX_KEYWORDS.some((kw) => explicit.includes(kw))) return 'unisex';
  }

  const haystack = `${normalizeText(product.name)} ${normalizeText(product.category)} ${normalizeText(product.brand)}`;
  if (UNISEX_KEYWORDS.some((kw) => haystack.includes(kw))) return 'unisex';
  if (WOMEN_KEYWORDS.some((kw) => haystack.includes(kw))) return 'mujer';
  if (MEN_KEYWORDS.some((kw) => haystack.includes(kw))) return 'varon';

  return '';
}

export function isWomenPerfume(product) {
  return isPerfumeProduct(product) && detectProductGender(product) === 'mujer';
}

export function getShortCategoryLabel(category) {
  if (!category) return '';
  const slashIdx = category.indexOf('/');
  return slashIdx > 0 ? category.slice(0, slashIdx).trim() : category.trim();
}
