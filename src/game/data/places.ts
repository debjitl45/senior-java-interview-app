import type { CompanyId } from '../types';

export interface PhotoCredit {
  author: string;
  license: string;
  licenseUrl?: string;
  source: string;
}

export interface Place {
  /** What the comic calls the place, e.g. "Gachibowli, Hyderabad". */
  where: string;
  credit?: PhotoCredit;
}

export const COMPANY_PLACES: Partial<Record<CompanyId, Place>> = {};

/** City views used as backdrops. */
export const CITY_PHOTOS: { what: string; credit: PhotoCredit }[] = [];

export const placeOf = (id: CompanyId): Place => COMPANY_PLACES[id] ?? { where: 'Bengaluru' };
