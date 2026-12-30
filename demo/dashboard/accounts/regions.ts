import type { Account } from './accounts';

const countries = {
  Americas: ['Canada', 'Colombia', 'United States'],
  Europe: [
    'Belgium',
    'France',
    'Germany',
    'Ireland',
    'Netherlands',
    'Norway',
    'Spain',
    'Sweden',
    'Switzerland',
    'United Kingdom',
  ],
  'Middle East and Africa': ['Kenya'],
  'Asia Pacific': ['Australia', 'Japan', 'Malaysia', 'New Zealand'],
};

export type Region = keyof typeof countries;

export const regions = Object.keys(countries) as Region[];

/** Undefined for a place that was typed without a country, or not at all. */
export function regionOf({ location }: Account) {
  const country = location.split(',').at(-1)!.trim();
  return regions.find((region) => countries[region].includes(country));
}
