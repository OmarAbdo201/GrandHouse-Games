export type Platform = "PS4" | "PS5";

export interface Game {
  id: string;
  name: string;
  platform: Platform;
  sizeGb: number;        // حجم اللعبة على البلايستيشن بالجيجا
  price: number | null;
  coverUrl: string;
  isAvailable: boolean;
}