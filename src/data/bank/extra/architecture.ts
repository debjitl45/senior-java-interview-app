import { defineSet } from '../author';
import { DESIGN_PRODUCTS } from './design-products';
import { DESIGN_PLATFORMS } from './design-platforms';

/** Full system design rounds, from ticket booking to retrieval-augmented chat. */
export const ARCHITECTURE_EXTRA = defineSet('architecture', [...DESIGN_PRODUCTS, ...DESIGN_PLATFORMS]);
