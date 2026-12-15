import { ImageSourcePropType } from 'react-native';
import { resolveAssetUrl } from './api';

const LOCAL_ASSETS: Record<string, ImageSourcePropType> = {
  '/assets/images/logo.png': require('../../assets/images/logo.png'),
  '/assets/images/hero-landing.jpg': require('../../assets/images/hero-landing.jpg'),
  '/assets/images/hero-boardroom-default.jpg': require('../../assets/images/hero-boardroom-default.jpg'),
  '/assets/images/hero-buyers-qsr.jpg': require('../../assets/images/hero-buyers-qsr.jpg'),
  '/assets/images/hero-sellers-analytics.jpg': require('../../assets/images/hero-sellers-analytics.jpg'),
  '/assets/images/hero-franchisors-enterprise.jpg': require('../../assets/images/hero-franchisors-enterprise.jpg'),
  '/assets/images/hero-consultants-advisory.jpg': require('../../assets/images/hero-consultants-advisory.jpg'),
  '/assets/images/hero-corporate-towers.jpg': require('../../assets/images/hero-corporate-towers.jpg'),
  '/assets/images/hero-resources-research.jpg': require('../../assets/images/hero-resources-research.jpg'),
  '/assets/images/listing-automotive.jpg': require('../../assets/images/listing-automotive.jpg'),
  '/assets/images/listing-cleaning.jpg': require('../../assets/images/listing-cleaning.jpg'),
  '/assets/images/listing-fitness.jpg': require('../../assets/images/listing-fitness.jpg'),
  '/assets/images/listing-senior-care.jpg': require('../../assets/images/listing-senior-care.jpg'),
};

const CATEGORY_FALLBACK: Record<string, string> = {
  'Food & Beverage': '/assets/images/hero-buyers-qsr.jpg',
  'Fitness & Wellness': '/assets/images/listing-fitness.jpg',
  'Automotive Services': '/assets/images/listing-automotive.jpg',
  'Commercial & Home Services': '/assets/images/listing-cleaning.jpg',
  'Health & Medical': '/assets/images/listing-senior-care.jpg',
  'B2B Services': '/assets/images/hero-boardroom-default.jpg',
  'Retail & Specialized': '/assets/images/hero-landing.jpg',
};

/**
 * Resolves any website /assets/images/* path to a bundled local asset first (instant zero-404 rendering),
 * falling back cleanly to external URLs if a listing carries a custom uploaded URI.
 */
export function resolveMobileImageSource(
  rawUrl?: string,
  category?: string
): ImageSourcePropType {
  if (rawUrl) {
    const clean = rawUrl.split('?')[0];
    if (LOCAL_ASSETS[clean]) return LOCAL_ASSETS[clean];
    for (const key of Object.keys(LOCAL_ASSETS)) {
      const basename = key.split('/').pop() || '';
      if (basename && clean.endsWith(basename)) {
        return LOCAL_ASSETS[key];
      }
    }
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      return { uri: rawUrl };
    }
    const remote = resolveAssetUrl(clean);
    if (remote) {
      return LOCAL_ASSETS[CATEGORY_FALLBACK[category || ''] || '/assets/images/hero-boardroom-default.jpg'];
    }
  }
  const fallbackKey = CATEGORY_FALLBACK[category || ''] || '/assets/images/hero-boardroom-default.jpg';
  return LOCAL_ASSETS[fallbackKey];
}
