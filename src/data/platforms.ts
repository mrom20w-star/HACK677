export type GameId = 'crash';

export interface PlatformInfo {
  id: 'linebet';
  name: string;
  tagline: string;
  promo: string;
  depositEgp: number;
  depositUsd: number;
}

export interface GameInfo {
  id: GameId;
  name: string;
  image: string;
}

export const APP_TITLE = 'الزعيم';
export const TELEGRAM_URL = 'https://t.me/+ACd1GwYZLDE3Yzc0';

export const PLATFORMS: PlatformInfo[] = [
  {
    id: 'linebet',
    name: 'Linebet',
    tagline: 'المنصة الرسمية المعتمدة',
    promo: 'AZ55',
    depositEgp: 200,
    depositUsd: 4,
  },
];

export const GAMES: GameInfo[] = [
  {
    id: 'crash',
    name: 'لعبة الطيارة',
    image: '/src/assets/images/game_aviator_plane_1797018316137.jpg',
  },
];

export const BACKGROUND_IMAGE = '/src/assets/images/bg_cyber_mesh_1797018104034.jpg';
export const LOGO_IMAGE = '/src/assets/images/alzaeem_logo_1797018315799.jpg';
