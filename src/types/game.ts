export type Platform = "PS4" | "PS5";

export interface Game {
  id: string;
  name: string;
  platform: Platform;
  sizeGb: number;
  price: number | null;
  coverUrl: string;
  isAvailable: boolean;
  selectCount: number;
}