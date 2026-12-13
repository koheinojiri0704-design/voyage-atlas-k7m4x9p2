export type MapMode = 'london' | 'europe' | 'world';

export type Actor = 'kaori' | 'me';

export type ConquestStatus = 'none' | 'kaori' | 'me' | 'both';

export type LondonCategory = 'icon' | 'museum' | 'market' | 'vibe' | 'park';

export interface PlaceRecord {
  kaori?: boolean;
  me?: boolean;
  kaoriFlag?: boolean;
  meFlag?: boolean;
  memo?: string;
  date?: string;
  updatedAt: number;
}

export interface ProfileSettings {
  kaoriName: string;
  meName: string;
}

export interface VoyageState {
  records: Record<string, PlaceRecord>;
  profile: ProfileSettings;
}

export interface LondonLandmark {
  id: string;
  nameJa: string;
  nameEn: string;
  category: LondonCategory;
  borough: string;
  coords: [number, number]; // [lng, lat]
  nearestTube: string;
  summary: string;
  highlights: string[];
  costTier: '無料' | '£' | '££' | '£££';
  costDetail: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  difficultyNote: string;
  climateTip: string;
  bestSeason: string;
}

export interface EuropeCity {
  id: string;
  cityJa: string;
  cityEn: string;
  regionJa: string;
  countryJa: string;
  macroRegion: '西欧' | '南欧' | '中欧・東欧' | '北欧' | '英国・アイルランド';
  flag: string;
  coords: [number, number]; // [lng, lat]
  summary: string;
  highlights: string[];
  subCities: string[];
  costTier: '¥' | '¥¥' | '¥¥¥' | '¥¥¥¥' | '¥¥¥¥¥';
  costDetail: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  difficultyNote: string;
  climate: string;
  bestSeason: string;
  stayTip: string;
}

export interface WorldCountryMeta {
  id: string; // ISO-3166 numeric 3-digit string matching world.geo.json
  nameJa: string;
  nameEn: string;
  flag: string;
  continent: 'ヨーロッパ' | 'アジア' | '北米' | '中南米' | 'オセアニア' | '中東・アフリカ';
  summary: string;
  highlights: string[];
  costTier: '¥' | '¥¥' | '¥¥¥' | '¥¥¥¥' | '¥¥¥¥¥';
  costDetail: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  difficultyNote: string;
  climate: string;
  bestSeason: string;
  callout?: boolean; // microstate or small island tap circle helper
}

export type AnyDestination =
  | { mode: 'london'; item: LondonLandmark }
  | { mode: 'europe'; item: EuropeCity }
  | { mode: 'world'; item: WorldCountryMeta };

export type StatusFilter =
  | 'all'
  | 'both'
  | 'kaori'
  | 'me'
  | 'flagged'
  | 'mutualFlag'
  | 'unvisited';

export interface ToastItem {
  id: string;
  title: string;
  body?: string;
  tone: 'kaori' | 'me' | 'both' | 'flag' | 'info';
}

export interface FirebaseConfigData {
  apiKey: string;
  authDomain?: string;
  databaseURL: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}
