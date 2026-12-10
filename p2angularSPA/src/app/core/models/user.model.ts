import type { GeoLocation } from './location.model';

export interface User {
  username: string;
  password: string; // Demo-only; don't expose or persist plaintext credentials in a real app.
  savedLocations: GeoLocation[];
}
