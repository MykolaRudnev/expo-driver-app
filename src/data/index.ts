// The only module that imports JSON. Assigning to the typed interfaces makes
// TypeScript check the JSON shape at compile time (bundled data, no runtime parser).
import type { Car, Tip } from '../types/garage';
import garageJson from './garage.json';
import tipsJson from './tips.json';

export const cars: readonly Car[] = garageJson.cars;
export const tips: readonly Tip[] = tipsJson.tips;
