import { AnyDestination } from '../data/types';

export interface CurrencyMeta {
  code: string;
  symbol: string;
  nameJa: string;
  jpyRate: number;
  spaceAfterSymbol?: boolean;
}

export interface CurrencyRow {
  kind: 'local' | 'gbp' | 'jpy';
  tag: string;
  code: string;
  amount: string;
  tone: 'local' | 'gbp' | 'jpy';
}

export interface MultiCurrencyCost {
  isFree: boolean;
  unitLabel: string;
  rows: CurrencyRow[];
  note: string;
  rateHint: string;
}

export const CURRENCY_MAP: Record<string, CurrencyMeta> = {
  JPY: { code: 'JPY', symbol: '¥', nameJa: '日本円', jpyRate: 1 },
  GBP: { code: 'GBP', symbol: '£', nameJa: '英ポンド', jpyRate: 195 },
  EUR: { code: 'EUR', symbol: '€', nameJa: 'ユーロ', jpyRate: 165 },
  USD: { code: 'USD', symbol: '$', nameJa: '米ドル', jpyRate: 152 },
  CHF: { code: 'CHF', symbol: 'CHF', nameJa: 'スイスフラン', jpyRate: 175, spaceAfterSymbol: true },
  CAD: { code: 'CAD', symbol: 'CA$', nameJa: 'カナダドル', jpyRate: 110 },
  AUD: { code: 'AUD', symbol: 'A$', nameJa: '豪ドル', jpyRate: 99 },
  NZD: { code: 'NZD', symbol: 'NZ$', nameJa: 'NZドル', jpyRate: 90 },
  DKK: { code: 'DKK', symbol: 'DKK', nameJa: 'デンマーククローネ', jpyRate: 22.1, spaceAfterSymbol: true },
  SEK: { code: 'SEK', symbol: 'SEK', nameJa: 'スウェーデンクローナ', jpyRate: 14.4, spaceAfterSymbol: true },
  NOK: { code: 'NOK', symbol: 'NOK', nameJa: 'ノルウェークローネ', jpyRate: 14.0, spaceAfterSymbol: true },
  ISK: { code: 'ISK', symbol: 'ISK', nameJa: 'アイスランドクローナ', jpyRate: 1.1, spaceAfterSymbol: true },
  CZK: { code: 'CZK', symbol: 'CZK', nameJa: 'チェココルナ', jpyRate: 6.6, spaceAfterSymbol: true },
  HUF: { code: 'HUF', symbol: 'HUF', nameJa: 'フォリント', jpyRate: 0.42, spaceAfterSymbol: true },
  PLN: { code: 'PLN', symbol: 'PLN', nameJa: 'ズウォティ', jpyRate: 38.5, spaceAfterSymbol: true },
  RON: { code: 'RON', symbol: 'RON', nameJa: 'ルーマニアレウ', jpyRate: 33.2, spaceAfterSymbol: true },
  TRY: { code: 'TRY', symbol: '₺', nameJa: 'トルコリラ', jpyRate: 4.3 },
  KRW: { code: 'KRW', symbol: '₩', nameJa: '韓国ウォン', jpyRate: 0.11 },
  TWD: { code: 'TWD', symbol: 'NT$', nameJa: '台湾ドル', jpyRate: 4.7 },
  THB: { code: 'THB', symbol: '฿', nameJa: 'タイバーツ', jpyRate: 4.4 },
  VND: { code: 'VND', symbol: '₫', nameJa: 'ベトナムドン', jpyRate: 0.006 },
  SGD: { code: 'SGD', symbol: 'S$', nameJa: 'シンガポールドル', jpyRate: 114 },
  IDR: { code: 'IDR', symbol: 'Rp', nameJa: 'ルピア', jpyRate: 0.0095, spaceAfterSymbol: true },
  MYR: { code: 'MYR', symbol: 'RM', nameJa: 'リンギット', jpyRate: 34.0, spaceAfterSymbol: true },
  PHP: { code: 'PHP', symbol: '₱', nameJa: 'フィリピンペソ', jpyRate: 2.65 },
  CNY: { code: 'CNY', symbol: 'CN¥', nameJa: '人民元', jpyRate: 21.0 },
  INR: { code: 'INR', symbol: '₹', nameJa: 'インドルピー', jpyRate: 1.8 },
  LKR: { code: 'LKR', symbol: 'Rs', nameJa: 'スリランカルピー', jpyRate: 0.51, spaceAfterSymbol: true },
  MVR: { code: 'MVR', symbol: 'MVR', nameJa: 'ルフィヤ', jpyRate: 9.85, spaceAfterSymbol: true },
  NPR: { code: 'NPR', symbol: 'NPR', nameJa: 'ネパールルピー', jpyRate: 1.13, spaceAfterSymbol: true },
  UZS: { code: 'UZS', symbol: 'UZS', nameJa: 'スム', jpyRate: 0.012, spaceAfterSymbol: true },
  AED: { code: 'AED', symbol: 'AED', nameJa: 'UAEディルハム', jpyRate: 41.4, spaceAfterSymbol: true },
  QAR: { code: 'QAR', symbol: 'QAR', nameJa: 'カタールリヤル', jpyRate: 41.7, spaceAfterSymbol: true },
  OMR: { code: 'OMR', symbol: 'OMR', nameJa: 'オマーンリアル', jpyRate: 395, spaceAfterSymbol: true },
  SAR: { code: 'SAR', symbol: 'SAR', nameJa: 'サウジリヤル', jpyRate: 40.5, spaceAfterSymbol: true },
  KWD: { code: 'KWD', symbol: 'KWD', nameJa: 'クウェートディナール', jpyRate: 495, spaceAfterSymbol: true },
  JOD: { code: 'JOD', symbol: 'JOD', nameJa: 'ヨルダンディナール', jpyRate: 214, spaceAfterSymbol: true },
  ILS: { code: 'ILS', symbol: '₪', nameJa: '新シェケル', jpyRate: 42.0 },
  EGP: { code: 'EGP', symbol: 'E£', nameJa: 'エジプトポンド', jpyRate: 3.05 },
  MAD: { code: 'MAD', symbol: 'MAD', nameJa: 'モロッコディルハム', jpyRate: 15.4, spaceAfterSymbol: true },
  TND: { code: 'TND', symbol: 'TND', nameJa: 'チュニジアディナール', jpyRate: 48.5, spaceAfterSymbol: true },
  KES: { code: 'KES', symbol: 'KES', nameJa: 'ケニアシリング', jpyRate: 1.18, spaceAfterSymbol: true },
  TZS: { code: 'TZS', symbol: 'TZS', nameJa: 'タンザニアシリング', jpyRate: 0.058, spaceAfterSymbol: true },
  ZAR: { code: 'ZAR', symbol: 'R', nameJa: '南アランド', jpyRate: 8.4, spaceAfterSymbol: true },
  NAD: { code: 'NAD', symbol: 'N$', nameJa: 'ナミビアドル', jpyRate: 8.4 },
  MGA: { code: 'MGA', symbol: 'MGA', nameJa: 'アリアリ', jpyRate: 0.033, spaceAfterSymbol: true },
  MXN: { code: 'MXN', symbol: 'MX$', nameJa: 'メキシコペソ', jpyRate: 7.5 },
  PEN: { code: 'PEN', symbol: 'S/', nameJa: 'ソル', jpyRate: 40.5, spaceAfterSymbol: true },
  BOB: { code: 'BOB', symbol: 'Bs', nameJa: 'ボリビアーノ', jpyRate: 22.0, spaceAfterSymbol: true },
  BRL: { code: 'BRL', symbol: 'R$', nameJa: 'ブラジルレアル', jpyRate: 26.5 },
  ARS: { code: 'ARS', symbol: 'ARS', nameJa: 'アルゼンチンペソ', jpyRate: 0.15, spaceAfterSymbol: true },
  CLP: { code: 'CLP', symbol: 'CLP', nameJa: 'チリペソ', jpyRate: 0.155, spaceAfterSymbol: true },
  CRC: { code: 'CRC', symbol: '₡', nameJa: 'コロン', jpyRate: 0.30 },
  CUP: { code: 'CUP', symbol: 'CUP', nameJa: 'キューバペソ', jpyRate: 6.3, spaceAfterSymbol: true },
  COP: { code: 'COP', symbol: 'COP', nameJa: 'コロンビアペソ', jpyRate: 0.036, spaceAfterSymbol: true },
  FJD: { code: 'FJD', symbol: 'FJ$', nameJa: 'フィジードル', jpyRate: 67.0 },
  AFN: { code: 'AFN', symbol: 'AFN', nameJa: 'アフガニ', jpyRate: 2.15, spaceAfterSymbol: true },
  BDT: { code: 'BDT', symbol: '৳', nameJa: 'タカ', jpyRate: 1.27 },
  BTN: { code: 'BTN', symbol: 'Nu.', nameJa: 'ニュルタム', jpyRate: 1.8, spaceAfterSymbol: true },
  BND: { code: 'BND', symbol: 'B$', nameJa: 'ブルネイドル', jpyRate: 114 },
  MMK: { code: 'MMK', symbol: 'MMK', nameJa: 'チャット', jpyRate: 0.072, spaceAfterSymbol: true },
  KZT: { code: 'KZT', symbol: '₸', nameJa: 'テンゲ', jpyRate: 0.31 },
  KPW: { code: 'KPW', symbol: 'KPW', nameJa: 'ウォン', jpyRate: 0.17, spaceAfterSymbol: true },
  KGS: { code: 'KGS', symbol: 'KGS', nameJa: 'ソム', jpyRate: 1.76, spaceAfterSymbol: true },
  LAK: { code: 'LAK', symbol: '₭', nameJa: 'キープ', jpyRate: 0.0069 },
  MNT: { code: 'MNT', symbol: '₮', nameJa: 'トゥグルグ', jpyRate: 0.044 },
  PKR: { code: 'PKR', symbol: 'PKR', nameJa: 'パキスタンルピー', jpyRate: 0.55, spaceAfterSymbol: true },
  HKD: { code: 'HKD', symbol: 'HK$', nameJa: '香港ドル', jpyRate: 19.5 },
  TJS: { code: 'TJS', symbol: 'TJS', nameJa: 'ソモニ', jpyRate: 14.2, spaceAfterSymbol: true },
  TMT: { code: 'TMT', symbol: 'TMT', nameJa: 'マナト', jpyRate: 43.4, spaceAfterSymbol: true },
  ALL: { code: 'ALL', symbol: 'ALL', nameJa: 'レク', jpyRate: 1.65, spaceAfterSymbol: true },
  AZN: { code: 'AZN', symbol: '₼', nameJa: 'マナト', jpyRate: 89.0 },
  AMD: { code: 'AMD', symbol: '֏', nameJa: 'ドラム', jpyRate: 0.39 },
  BAM: { code: 'BAM', symbol: 'KM', nameJa: '兌換マルク', jpyRate: 84.4, spaceAfterSymbol: true },
  BYN: { code: 'BYN', symbol: 'Br', nameJa: 'ベラルーシルーブル', jpyRate: 46.5, spaceAfterSymbol: true },
  GEL: { code: 'GEL', symbol: '₾', nameJa: 'ラリ', jpyRate: 55.5 },
  MDL: { code: 'MDL', symbol: 'MDL', nameJa: 'モルドバレウ', jpyRate: 8.4, spaceAfterSymbol: true },
  RUB: { code: 'RUB', symbol: '₽', nameJa: 'ルーブル', jpyRate: 1.55 },
  RSD: { code: 'RSD', symbol: 'RSD', nameJa: 'セルビアディナール', jpyRate: 1.41, spaceAfterSymbol: true },
  UAH: { code: 'UAH', symbol: '₴', nameJa: 'フリヴニャ', jpyRate: 3.65 },
  MKD: { code: 'MKD', symbol: 'MKD', nameJa: 'デナル', jpyRate: 2.68, spaceAfterSymbol: true },
  BSD: { code: 'BSD', symbol: 'B$', nameJa: 'バハマドル', jpyRate: 152 },
  BZD: { code: 'BZD', symbol: 'BZ$', nameJa: 'ベリーズドル', jpyRate: 76.0 },
  DOP: { code: 'DOP', symbol: 'RD$', nameJa: 'ドミニカペソ', jpyRate: 2.5 },
  GTQ: { code: 'GTQ', symbol: 'Q', nameJa: 'ケツァル', jpyRate: 19.6, spaceAfterSymbol: true },
  HTG: { code: 'HTG', symbol: 'HTG', nameJa: 'グールド', jpyRate: 1.15, spaceAfterSymbol: true },
  HNL: { code: 'HNL', symbol: 'L', nameJa: 'レンピラ', jpyRate: 6.05, spaceAfterSymbol: true },
  JMD: { code: 'JMD', symbol: 'J$', nameJa: 'ジャマイカドル', jpyRate: 0.97 },
  NIO: { code: 'NIO', symbol: 'C$', nameJa: 'コルドバ', jpyRate: 4.15 },
  TTD: { code: 'TTD', symbol: 'TT$', nameJa: 'トリニダードドル', jpyRate: 22.4 },
  FKP: { code: 'FKP', symbol: 'FK£', nameJa: 'フォークランドポンド', jpyRate: 195 },
  GYD: { code: 'GYD', symbol: 'GYD', nameJa: 'ガイアナドル', jpyRate: 0.73, spaceAfterSymbol: true },
  PYG: { code: 'PYG', symbol: '₲', nameJa: 'グアラニー', jpyRate: 0.0195 },
  SRD: { code: 'SRD', symbol: 'SRD', nameJa: 'スリナムドル', jpyRate: 4.3, spaceAfterSymbol: true },
  UYU: { code: 'UYU', symbol: '$U', nameJa: 'ウルグアイペソ', jpyRate: 3.6 },
  SBD: { code: 'SBD', symbol: 'SI$', nameJa: 'ソロモン諸島ドル', jpyRate: 18.2 },
  XPF: { code: 'XPF', symbol: 'XPF', nameJa: 'CFPフラン', jpyRate: 1.38, spaceAfterSymbol: true },
  VUV: { code: 'VUV', symbol: 'VT', nameJa: 'バツ', jpyRate: 1.27, spaceAfterSymbol: true },
  PGK: { code: 'PGK', symbol: 'K', nameJa: 'キナ', jpyRate: 38.5, spaceAfterSymbol: true },
  IRR: { code: 'IRR', symbol: 'IRR', nameJa: 'イランリアル', jpyRate: 0.0036, spaceAfterSymbol: true },
  IQD: { code: 'IQD', symbol: 'IQD', nameJa: 'イラクディナール', jpyRate: 0.116, spaceAfterSymbol: true },
  SYP: { code: 'SYP', symbol: 'SYP', nameJa: 'シリアポンド', jpyRate: 0.012, spaceAfterSymbol: true },
  YER: { code: 'YER', symbol: 'YER', nameJa: 'イエメンリアル', jpyRate: 0.61, spaceAfterSymbol: true },
  DZD: { code: 'DZD', symbol: 'DZD', nameJa: 'アルジェリアディナール', jpyRate: 1.13, spaceAfterSymbol: true },
  AOA: { code: 'AOA', symbol: 'Kz', nameJa: 'クワンザ', jpyRate: 0.166, spaceAfterSymbol: true },
  BWP: { code: 'BWP', symbol: 'BWP', nameJa: 'プラ', jpyRate: 11.2, spaceAfterSymbol: true },
  BIF: { code: 'BIF', symbol: 'BIF', nameJa: 'ブルンジフラン', jpyRate: 0.052, spaceAfterSymbol: true },
  XAF: { code: 'XAF', symbol: 'XAF', nameJa: 'CFAフラン', jpyRate: 0.25, spaceAfterSymbol: true },
  XOF: { code: 'XOF', symbol: 'XOF', nameJa: '西アフリカCFAフラン', jpyRate: 0.25, spaceAfterSymbol: true },
  CDF: { code: 'CDF', symbol: 'CDF', nameJa: 'コンゴフラン', jpyRate: 0.053, spaceAfterSymbol: true },
  ETB: { code: 'ETB', symbol: 'ETB', nameJa: 'ブル', jpyRate: 1.22, spaceAfterSymbol: true },
  ERN: { code: 'ERN', symbol: 'ERN', nameJa: 'ナクファ', jpyRate: 10.1, spaceAfterSymbol: true },
  DJF: { code: 'DJF', symbol: 'DJF', nameJa: 'ジブチフラン', jpyRate: 0.85, spaceAfterSymbol: true },
  GMD: { code: 'GMD', symbol: 'GMD', nameJa: 'ダラシ', jpyRate: 2.15, spaceAfterSymbol: true },
  GHS: { code: 'GHS', symbol: 'GH₵', nameJa: 'セディ', jpyRate: 9.8 },
  GNF: { code: 'GNF', symbol: 'GNF', nameJa: 'ギニアフラン', jpyRate: 0.0176, spaceAfterSymbol: true },
  LSL: { code: 'LSL', symbol: 'LSL', nameJa: 'ロチ', jpyRate: 8.4, spaceAfterSymbol: true },
  LRD: { code: 'LRD', symbol: 'LR$', nameJa: 'リベリアドル', jpyRate: 0.79 },
  LYD: { code: 'LYD', symbol: 'LYD', nameJa: 'リビアディナール', jpyRate: 31.2, spaceAfterSymbol: true },
  MWK: { code: 'MWK', symbol: 'MWK', nameJa: 'クワチャ', jpyRate: 0.088, spaceAfterSymbol: true },
  MRU: { code: 'MRU', symbol: 'MRU', nameJa: 'ウギア', jpyRate: 3.82, spaceAfterSymbol: true },
  MZN: { code: 'MZN', symbol: 'MZN', nameJa: 'メティカル', jpyRate: 2.38, spaceAfterSymbol: true },
  NGN: { code: 'NGN', symbol: '₦', nameJa: 'ナイラ', jpyRate: 0.095 },
  RWF: { code: 'RWF', symbol: 'RWF', nameJa: 'ルワンダフラン', jpyRate: 0.11, spaceAfterSymbol: true },
  SLE: { code: 'SLE', symbol: 'SLE', nameJa: 'レオン', jpyRate: 6.7, spaceAfterSymbol: true },
  SOS: { code: 'SOS', symbol: 'SOS', nameJa: 'ソマリアシリング', jpyRate: 0.266, spaceAfterSymbol: true },
  SSP: { code: 'SSP', symbol: 'SSP', nameJa: '南スーダンポンド', jpyRate: 0.045, spaceAfterSymbol: true },
  SDG: { code: 'SDG', symbol: 'SDG', nameJa: 'スーダンポンド', jpyRate: 0.25, spaceAfterSymbol: true },
  SZL: { code: 'SZL', symbol: 'SZL', nameJa: 'リランゲニ', jpyRate: 8.4, spaceAfterSymbol: true },
  UGX: { code: 'UGX', symbol: 'UGX', nameJa: 'ウガンダシリング', jpyRate: 0.041, spaceAfterSymbol: true },
  ZMW: { code: 'ZMW', symbol: 'ZMW', nameJa: 'ザンビアクワチャ', jpyRate: 5.6, spaceAfterSymbol: true },
};

const WORLD_CURRENCY_BY_ID: Record<string, string> = {
  // Featured World
  '392': 'JPY', '410': 'KRW', '158': 'TWD', '764': 'THB', '704': 'VND', '702': 'SGD',
  '360': 'IDR', '458': 'MYR', '116': 'USD', '608': 'PHP', '156': 'CNY', '356': 'INR',
  '144': 'LKR', '462': 'MVR', '524': 'NPR', '860': 'UZS',
  '826': 'GBP', '250': 'EUR', '380': 'EUR', '724': 'EUR', '276': 'EUR', '620': 'EUR',
  '756': 'CHF', '040': 'EUR', '528': 'EUR', '056': 'EUR', '442': 'EUR', '372': 'EUR',
  '203': 'CZK', '348': 'HUF', '616': 'PLN', '703': 'EUR', '208': 'DKK', '752': 'SEK',
  '578': 'NOK', '246': 'EUR', '352': 'ISK', '300': 'EUR', '191': 'EUR', '705': 'EUR',
  '233': 'EUR', '428': 'EUR', '440': 'EUR', '642': 'RON', '100': 'EUR', '470': 'EUR',
  '196': 'EUR', '792': 'TRY',
  '124': 'CAD', '484': 'MXN', '604': 'PEN', '068': 'BOB', '076': 'BRL', '032': 'ARS',
  '152': 'CLP', '188': 'CRC', '192': 'CUP',
  '036': 'AUD', '554': 'NZD', '242': 'FJD',
  '784': 'AED', '818': 'EGP', '504': 'MAD', '400': 'JOD', '404': 'KES', '834': 'TZS',
  '710': 'ZAR', '516': 'NAD', '450': 'MGA', '788': 'TND', '634': 'QAR', '512': 'OMR',
  // Expanded Asia
  '004': 'AFN', '050': 'BDT', '064': 'BTN', '096': 'BND', '104': 'MMK', '398': 'KZT',
  '408': 'KPW', '417': 'KGS', '418': 'LAK', '496': 'MNT', '586': 'PKR', '626': 'USD',
  '762': 'TJS', '795': 'TMT',
  // Expanded Europe
  '008': 'ALL', '031': 'AZN', '051': 'AMD', '070': 'BAM', '112': 'BYN', '268': 'GEL',
  '498': 'MDL', '499': 'EUR', '643': 'RUB', '688': 'RSD', '804': 'UAH', '807': 'MKD',
  // Expanded Americas
  '044': 'BSD', '084': 'BZD', '214': 'DOP', '222': 'USD', '304': 'DKK', '320': 'GTQ',
  '332': 'HTG', '340': 'HNL', '388': 'JMD', '558': 'NIO', '591': 'USD', '630': 'USD',
  '780': 'TTD', '170': 'COP', '218': 'USD', '238': 'FKP', '328': 'GYD', '600': 'PYG',
  '740': 'SRD', '858': 'UYU', '862': 'USD',
  // Expanded Oceania
  '090': 'SBD', '260': 'EUR', '540': 'XPF', '548': 'VUV', '598': 'PGK',
  // Expanded Middle East & Africa
  '275': 'ILS', '364': 'IRR', '368': 'IQD', '376': 'ILS', '414': 'KWD', '422': 'USD',
  '682': 'SAR', '760': 'SYP', '887': 'YER',
  '012': 'DZD', '024': 'AOA', '072': 'BWP', '108': 'BIF', '120': 'XAF', '140': 'XAF',
  '148': 'XAF', '178': 'XAF', '180': 'CDF', '204': 'XOF', '226': 'XAF', '231': 'ETB',
  '232': 'ERN', '262': 'DJF', '266': 'XAF', '270': 'GMD', '288': 'GHS', '324': 'GNF',
  '384': 'XOF', '426': 'LSL', '430': 'LRD', '434': 'LYD', '454': 'MWK', '466': 'XOF',
  '478': 'MRU', '508': 'MZN', '562': 'XOF', '566': 'NGN', '624': 'XOF', '646': 'RWF',
  '686': 'XOF', '694': 'SLE', '706': 'SOS', '716': 'USD', '728': 'SSP', '729': 'SDG',
  '732': 'MAD', '748': 'SZL', '768': 'XOF', '800': 'UGX', '854': 'XOF', '894': 'ZMW',
};

function getEuropeLocalCurrencyCode(countryJa: string): string {
  if (countryJa.includes('イギリス')) return 'GBP';
  if (countryJa.includes('スイス')) return 'CHF';
  if (countryJa.includes('デンマーク')) return 'DKK';
  if (countryJa.includes('スウェーデン')) return 'SEK';
  if (countryJa.includes('ノルウェー')) return 'NOK';
  if (countryJa.includes('アイスランド')) return 'ISK';
  if (countryJa.includes('チェコ')) return 'CZK';
  if (countryJa.includes('ハンガリー')) return 'HUF';
  if (countryJa.includes('ポーランド')) return 'PLN';
  if (countryJa.includes('ルーマニア')) return 'RON';
  if (countryJa.includes('トルコ')) return 'TRY';
  if (countryJa.includes('ボスニア')) return 'BAM';
  if (countryJa.includes('モルドバ')) return 'MDL';
  if (countryJa.includes('ウクライナ')) return 'UAH';
  if (countryJa.includes('ベラルーシ')) return 'BYN';
  if (countryJa.includes('ジョージア')) return 'GEL';
  if (countryJa.includes('アルメニア')) return 'AMD';
  if (countryJa.includes('アゼルバイジャン')) return 'AZN';
  if (countryJa.includes('モロッコ')) return 'MAD';
  if (countryJa.includes('アルジェリア')) return 'DZD';
  if (countryJa.includes('チュニジア')) return 'TND';
  if (countryJa.includes('リビア')) return 'LYD';
  if (countryJa.includes('エジプト')) return 'EGP';
  if (countryJa.includes('ヨルダン')) return 'JOD';
  if (countryJa.includes('シリア')) return 'SYP';
  if (countryJa.includes('レバノン')) return 'USD';
  if (countryJa.includes('イスラエル')) return 'ILS';
  if (countryJa.includes('パレスチナ')) return 'ILS';
  if (countryJa.includes('イラク')) return 'IQD';
  if (countryJa.includes('イラン')) return 'IRR';
  if (countryJa.includes('ウズベキスタン')) return 'UZS';
  if (countryJa.includes('カザフスタン')) return 'KZT';
  if (countryJa.includes('キルギス')) return 'KGS';
  if (countryJa.includes('トルクメニスタン')) return 'TMT';
  if (countryJa.includes('タジキスタン')) return 'TJS';
  return 'EUR';
}

const SUBREGION_PREFIX_CURRENCY: Record<string, string> = {
  us: 'USD',
  au: 'AUD',
  vn: 'VND',
  cn: 'CNY',
  jp: 'JPY',
  kr: 'KRW',
  tw: 'TWD',
  th: 'THB',
  id: 'IDR',
  my: 'MYR',
  ph: 'PHP',
  in: 'INR',
  nz: 'NZD',
  ca: 'CAD',
  mx: 'MXN',
  br: 'BRL',
  ar: 'ARS',
  pe: 'PEN',
  cl: 'CLP',
  za: 'ZAR',
  eg: 'EGP',
  ma: 'MAD',
  ru: 'RUB',
};

export function getLocalCurrencyCode(destination: AnyDestination): string {
  if (destination.mode === 'london') return 'GBP';
  if (destination.mode === 'japan') return 'JPY';
  if (destination.mode === 'europe') {
    return getEuropeLocalCurrencyCode(destination.item.countryJa);
  }
  const id = destination.item.id;
  if (id === 'cn-hk-macau') return 'HKD';
  const prefixMatch = id.match(/^([a-z]{2})-/);
  if (prefixMatch && SUBREGION_PREFIX_CURRENCY[prefixMatch[1]]) {
    return SUBREGION_PREFIX_CURRENCY[prefixMatch[1]];
  }
  return WORLD_CURRENCY_BY_ID[id] || 'USD';
}

function tokenToCode(tok: string): string {
  if (tok === '£') return 'GBP';
  if (tok === '€') return 'EUR';
  if (tok === '¥') return 'JPY';
  if (tok === '$') return 'USD';
  if (tok in CURRENCY_MAP) return tok;
  return 'USD';
}

const CURRENCY_TOKEN_RX =
  /(£|€|¥|\$|CHF|DKK|SEK|NOK|ISK|CAD|AUD|NZD)\s*([\d,]+(?:\.\d+)?)(?:\s*([〜~-])\s*(?:(?:£|€|¥|\$|CHF|DKK|SEK|NOK|ISK|CAD|AUD|NZD)\s*)?([\d,]+(?:\.\d+)?)?)?/g;

export interface ParsedRange {
  sourceCode: string;
  min: number;
  max: number | null;
  minDecimals: number;
  maxDecimals: number;
  openEnded: boolean;
}

function countDecimals(numStr: string): number {
  const dot = numStr.indexOf('.');
  return dot === -1 ? 0 : numStr.length - dot - 1;
}

function parseCostDetail(
  costDetail: string,
  mode: AnyDestination['mode']
): ParsedRange | null {
  const matches = [...costDetail.matchAll(CURRENCY_TOKEN_RX)];
  if (matches.length === 0) return null;

  if (mode === 'london') {
    const mins: number[] = [];
    const maxs: number[] = [];
    let minDec = 0;
    let maxDec = 0;
    let anyOpen = false;
    let anyFiniteMax = false;
    let sourceCode = 'GBP';

    for (const m of matches) {
      sourceCode = tokenToCode(m[1]);
      const v1 = parseFloat(m[2].replace(/,/g, ''));
      const d1 = countDecimals(m[2]);
      mins.push(v1);
      if (v1 <= Math.min(...mins)) minDec = Math.max(minDec, d1);

      if (m[4]) {
        const v2 = parseFloat(m[4].replace(/,/g, ''));
        const d2 = countDecimals(m[4]);
        maxs.push(v2);
        maxDec = Math.max(maxDec, d2);
        anyFiniteMax = true;
      } else if (m[3]) {
        anyOpen = true;
      } else {
        maxs.push(v1);
        maxDec = Math.max(maxDec, d1);
        anyFiniteMax = true;
      }
    }

    const min = Math.min(...mins);
    const max = anyFiniteMax ? Math.max(...maxs) : null;
    return {
      sourceCode,
      min,
      max: max !== null && max > min ? max : null,
      minDecimals: minDec,
      maxDecimals: maxDec,
      openEnded: max === null && anyOpen,
    };
  }

  // For Europe & World: use first range (keeps daily estimate clean & skips parenthetical ticket prices like '$62')
  const first = matches[0];
  const sourceCode = tokenToCode(first[1]);
  const min = parseFloat(first[2].replace(/,/g, ''));
  const minDecimals = countDecimals(first[2]);
  const max = first[4] ? parseFloat(first[4].replace(/,/g, '')) : null;
  const maxDecimals = first[4] ? countDecimals(first[4]) : 0;
  const openEnded = Boolean(first[3]) && max === null;

  return { sourceCode, min, max, minDecimals, maxDecimals, openEnded };
}

function roundForCurrency(val: number, code: string): number {
  if (code === 'JPY') {
    if (val < 1000) return Math.max(50, Math.round(val / 50) * 50);
    if (val < 10000) return Math.round(val / 100) * 100;
    return Math.round(val / 500) * 500;
  }
  const info = CURRENCY_MAP[code] || CURRENCY_MAP.USD;
  if (info.jpyRate < 0.25) {
    const mag = Math.pow(10, Math.max(2, Math.floor(Math.log10(Math.max(100, val))) - 1));
    const step = mag / 2;
    return Math.max(step, Math.round(val / step) * step);
  }
  if (info.jpyRate < 40) {
    if (val < 500) return Math.max(10, Math.round(val / 10) * 10);
    if (val < 5000) return Math.round(val / 50) * 50;
    return Math.round(val / 100) * 100;
  }
  if (val < 5) return Math.round(val * 10) / 10;
  return Math.round(val);
}

function formatNumber(val: number, forcedDecimals?: number): string {
  if (forcedDecimals !== undefined && forcedDecimals > 0) {
    return val.toLocaleString('en-US', {
      minimumFractionDigits: forcedDecimals,
      maximumFractionDigits: forcedDecimals,
    });
  }
  const hasFrac = Math.abs(val - Math.round(val)) > 0.01;
  return val.toLocaleString('en-US', {
    minimumFractionDigits: hasFrac ? 1 : 0,
    maximumFractionDigits: hasFrac ? 1 : 0,
  });
}

function formatSingleAmount(val: number, code: string, forcedDecimals?: number): string {
  const info = CURRENCY_MAP[code] || { symbol: code, spaceAfterSymbol: true };
  const sep = info.spaceAfterSymbol ? ' ' : '';
  return `${info.symbol}${sep}${formatNumber(val, forcedDecimals)}`;
}

function formatRangeForTarget(parsed: ParsedRange, targetCode: string): string {
  const isExactSource = parsed.sourceCode === targetCode;
  const prefix = isExactSource ? '' : '約 ';

  const srcRate = (CURRENCY_MAP[parsed.sourceCode] || CURRENCY_MAP.USD).jpyRate;
  const dstRate = (CURRENCY_MAP[targetCode] || CURRENCY_MAP.USD).jpyRate;
  const factor = srcRate / dstRate;

  const v1 = isExactSource ? parsed.min : roundForCurrency(parsed.min * factor, targetCode);
  const dec1 = isExactSource ? parsed.minDecimals : undefined;
  const str1 = formatSingleAmount(v1, targetCode, dec1);

  if (parsed.max !== null) {
    const v2 = isExactSource ? parsed.max : roundForCurrency(parsed.max * factor, targetCode);
    const dec2 = isExactSource ? parsed.maxDecimals : undefined;
    if (v2 > v1) {
      const dstInfo = CURRENCY_MAP[targetCode];
      const str2 = dstInfo?.spaceAfterSymbol
        ? formatNumber(v2, dec2)
        : formatSingleAmount(v2, targetCode, dec2);
      return `${prefix}${str1}〜${str2}`;
    }
  }

  return `${prefix}${str1}${parsed.openEnded ? '〜' : ''}`;
}

function formatRateSnippet(code: string): string {
  if (code === 'JPY') return '';
  const info = CURRENCY_MAP[code];
  if (!info) return '';
  if (info.jpyRate < 1) {
    const unit100 = info.jpyRate * 100;
    const jpyStr = unit100 >= 10 ? Math.round(unit100) : Math.round(unit100 * 10) / 10;
    return `${formatSingleAmount(100, code)}≒¥${jpyStr}`;
  }
  const jpyStr = info.jpyRate >= 10 ? Math.round(info.jpyRate) : Math.round(info.jpyRate * 10) / 10;
  return `${formatSingleAmount(1, code)}≒¥${jpyStr}`;
}

function cleanDisplayNote(costDetail: string): string {
  return costDetail
    .replace(/（約[\d.]+万〜[\d.]+万円）/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getMultiCurrencyCost(destination: AnyDestination): MultiCurrencyCost {
  const costDetail =
    destination.mode === 'london' ? destination.item.costDetail : destination.item.costDetail;
  const localCode = getLocalCurrencyCode(destination);
  const unitLabel = destination.mode === 'london' ? '入場・体験の目安' : '1日あたりの旅費目安';
  const parsed = parseCostDetail(costDetail, destination.mode);
  const note = cleanDisplayNote(costDetail);

  const gbpRateHint = '£1≒¥195';
  const localSnippet = localCode !== 'GBP' && localCode !== 'JPY' ? formatRateSnippet(localCode) : '';
  const rateHint = localSnippet ? `参考レート: ${gbpRateHint}・${localSnippet}` : `参考レート: ${gbpRateHint}`;

  if (!parsed) {
    const isFree = costDetail.includes('無料');
    if (isFree) {
      const rows: CurrencyRow[] =
        localCode === 'GBP'
          ? [
              { kind: 'local', tag: '現地・ポンド (GBP)', code: 'GBP', amount: '無料 (£0)', tone: 'gbp' },
              { kind: 'jpy', tag: '円貨ベース (JPY)', code: 'JPY', amount: '無料 (¥0)', tone: 'jpy' },
            ]
          : [
              { kind: 'local', tag: `現地通貨 (${localCode})`, code: localCode, amount: '無料', tone: 'local' },
              { kind: 'gbp', tag: 'ポンド換算 (GBP)', code: 'GBP', amount: '無料 (£0)', tone: 'gbp' },
              { kind: 'jpy', tag: '円貨ベース (JPY)', code: 'JPY', amount: '無料 (¥0)', tone: 'jpy' },
            ];
      return { isFree: true, unitLabel, rows, note, rateHint };
    }
    // Defensive fallback if an entry has no numeric currency token
    const fallbackRange: ParsedRange = {
      sourceCode: 'JPY',
      min: 10000,
      max: 20000,
      minDecimals: 0,
      maxDecimals: 0,
      openEnded: false,
    };
    return buildBreakdown(localCode, fallbackRange, unitLabel, note, rateHint);
  }

  return buildBreakdown(localCode, parsed, unitLabel, note, rateHint);
}

function buildBreakdown(
  localCode: string,
  parsed: ParsedRange,
  unitLabel: string,
  note: string,
  rateHint: string
): MultiCurrencyCost {
  const rows: CurrencyRow[] = [];

  if (localCode === 'GBP') {
    rows.push({
      kind: 'local',
      tag: '現地・ポンド (GBP)',
      code: 'GBP',
      amount: formatRangeForTarget(parsed, 'GBP'),
      tone: 'gbp',
    });
    rows.push({
      kind: 'jpy',
      tag: '円貨ベース (JPY)',
      code: 'JPY',
      amount: formatRangeForTarget(parsed, 'JPY'),
      tone: 'jpy',
    });
  } else if (localCode === 'JPY') {
    rows.push({
      kind: 'local',
      tag: '現地・円貨 (JPY)',
      code: 'JPY',
      amount: formatRangeForTarget(parsed, 'JPY'),
      tone: 'jpy',
    });
    rows.push({
      kind: 'gbp',
      tag: 'ポンド換算 (GBP)',
      code: 'GBP',
      amount: formatRangeForTarget(parsed, 'GBP'),
      tone: 'gbp',
    });
  } else {
    rows.push({
      kind: 'local',
      tag: `現地通貨 (${localCode})`,
      code: localCode,
      amount: formatRangeForTarget(parsed, localCode),
      tone: 'local',
    });
    rows.push({
      kind: 'gbp',
      tag: 'ポンド換算 (GBP)',
      code: 'GBP',
      amount: formatRangeForTarget(parsed, 'GBP'),
      tone: 'gbp',
    });
    rows.push({
      kind: 'jpy',
      tag: '円貨ベース (JPY)',
      code: 'JPY',
      amount: formatRangeForTarget(parsed, 'JPY'),
      tone: 'jpy',
    });
  }

  return {
    isFree: false,
    unitLabel,
    rows,
    note,
    rateHint,
  };
}

export function getDailyJpyRange(destination: AnyDestination): {
  minJpy: number;
  maxJpy: number;
  openEnded: boolean;
  parsed: ParsedRange | null;
} {
  const parsed = parseCostDetail(destination.item.costDetail, destination.mode);
  if (!parsed) {
    return { minJpy: 0, maxJpy: 0, openEnded: false, parsed: null };
  }
  const srcRate = (CURRENCY_MAP[parsed.sourceCode] || CURRENCY_MAP.USD).jpyRate;
  const minJpy = Math.round(parsed.min * srcRate);
  const maxJpy =
    parsed.max !== null
      ? Math.round(parsed.max * srcRate)
      : Math.round(minJpy * (parsed.openEnded ? 1.6 : 1.0));
  return { minJpy, maxJpy, openEnded: parsed.openEnded, parsed };
}

