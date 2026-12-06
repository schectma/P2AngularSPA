export interface Location {
  id: number;

  name: string;

  latitude: number;
  longitude: number;

  country: string;
  postcodes: string[];

  admin1?: string;
}