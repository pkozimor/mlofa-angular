/**
 * Reprezentuje kafelek aplikacji wyświetlany na stronie Home.
 */
export interface Tile {
  id: string;
  title: string;
  description: string;
  icon: string;
  url: string;
  order: number;
}

