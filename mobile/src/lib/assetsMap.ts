import type { ImageSourcePropType } from 'react-native';
import { resolveAssetUrl } from './api';

const LOCAL_ASSETS: Record<string, ImageSourcePropType> = {
  '/assets/images/logo.png': require('../../assets/images/logo.png'),
  '/assets/images/hero-landing.jpg': require('../../assets/images/hero-landing.jpg'),
  '/assets/images/hero-corporate-towers.jpg': require('../../assets/images/hero-corporate-towers.jpg'),
  '/assets/images/hero-sellers-analytics.jpg': require('../../assets/images/hero-sellers-analytics.jpg'),
  '/assets/images/hero-sellers-room.jpg': require('../../assets/images/hero-sellers-room.jpg'),
  '/assets/images/hero-sellers-studio.jpg': require('../../assets/images/hero-sellers-studio.jpg'),
  '/assets/images/hero-buyers-qsr.jpg': require('../../assets/images/hero-buyers-qsr.jpg'),
  '/assets/images/hero-franchisors-enterprise.jpg': require('../../assets/images/hero-franchisors-enterprise.jpg'),
  '/assets/images/hero-consultants-advisory.jpg': require('../../assets/images/hero-consultants-advisory.jpg'),
  '/assets/images/hero-resources-research.jpg': require('../../assets/images/hero-resources-research.jpg'),
  '/assets/images/hero-boardroom-default.jpg': require('../../assets/images/hero-boardroom-default.jpg'),
  '/assets/images/listing-automotive.jpg': require('../../assets/images/listing-automotive.jpg'),
  '/assets/images/listing-cleaning.jpg': require('../../assets/images/listing-cleaning.jpg'),
  '/assets/images/listing-fitness.jpg': require('../../assets/images/listing-fitness.jpg'),
  '/assets/images/listing-senior-care.jpg': require('../../assets/images/listing-senior-care.jpg'),
};

const CATEGORY_FALLBACKS: Record<string, ImageSourcePropType> = {
  'Food & Beverage': LOCAL_ASSETS['/assets/images/hero-buyers-qsr.jpg'],
  'Fitness & Wellness': LOCAL_ASSETS['/assets/images/listing-fitness.jpg'],
  'Automotive Services': LOCAL_ASSETS['/assets/images/listing-automotive.jpg'],
  'Commercial & Home Services': LOCAL_ASSETS['/assets/images/listing-cleaning.jpg'],
  'Health & Medical': LOCAL_ASSETS['/assets/images/listing-senior-care.jpg'],
  'B2B Services': LOCAL_ASSETS['/assets/images/hero-boardroom-default.jpg'],
  'Retail & Specialized': LOCAL_ASSETS['/assets/images/hero-landing.jpg'],
};

export function resolveMobileImageSource(
  rawPath?: string,
  category?: string
): ImageSourcePropType {
  if (rawPath) {
    const cleanPath = rawPath.split('?')[0].trim();
    if (LOCAL_ASSETS[cleanPath]) {
      return LOCAL_ASSETS[cleanPath];
    }
    const matchingKey = Object.keys(LOCAL_ASSETS).find((key) => cleanPath.endsWith(key));
    if (matchingKey) {
      return LOCAL_ASSETS[matchingKey];
    }
    if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
      return { uri: rawPath };
    }
    const resolvedRemote = resolveAssetUrl(rawPath);
    if (resolvedRemote) {
      return { uri: resolvedRemote };
    }
  }

  if (category && CATEGORY_FALLBACKS[category]) {
    return CATEGORY_FALLBACKS[category];
  }

  return LOCAL_ASSETS['/assets/images/hero-boardroom-default.jpg'];
}
