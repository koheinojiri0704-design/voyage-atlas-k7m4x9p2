export type AdvisoryLevel = 'high' | 'caution';

export interface TravelAdvisory {
  level: AdvisoryLevel;
  badgeText: string;
  title: string;
  detail: string;
  sourceHint: string;
}

const ADVISORIES: Record<string, TravelAdvisory> = {
  libya: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '現在は一般観光での渡航が推奨されていません',
    detail:
      '国内の治安情勢の不安定化や武力衝突・治安悪化のリスクに伴い、外務省（危険情報レベル4：退避勧告）や英国FCDOにより一般観光での渡航は非推奨となっています。地図上の空白をなくし、世界遺産レプティス・マグナなど歴史的魅力を知るためにマップに残しています。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  syria: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '現在は一般観光での渡航が推奨されていません',
    detail:
      '長期的な治安情勢・政治情勢の不安定化により、外務省（危険情報レベル4：退避勧告）をはじめ各国の渡航非推奨対象となっています。ダマスカスやパルミラなど歴史的な文脈を知るためマップに収録しています。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  lebanon: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '現在は中東情勢により渡航が推奨されていません',
    detail:
      '南部・国境地帯や各地の情勢緊張・航空便運航の不安定化に伴い、外務省による退避勧告・渡航中止勧告が出ており一般観光での渡航は非推奨です。バールベック遺跡などの地理・歴史を記録するためマップに残しています。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  palestine: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '現在は深刻な治安情勢により渡航が推奨されていません',
    detail:
      '深刻な紛争・治安情勢や移動制限に伴い、外務省による退避勧告・渡航中止勧告の対象となっています。歴史的・地理的な完全性のためにマップ上に掲載しています。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  iraq: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '現在は治安情勢により一般観光渡航が推奨されていません',
    detail:
      '治安情勢や武装勢力・地域緊張リスクのため、外務省による退避勧告・渡航中止勧告が出ており一般観光での渡航は推奨されていません。メソポタミア文明の歴史的要衝としてマップに残しています。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  ukraine: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '現在は全土へ退避勧告が出ています',
    detail:
      '軍事侵攻に伴う空爆・治安上の重大リスクにより、外務省（危険情報レベル4：全土に退避勧告）が出ているため一般観光での渡航はできません。美しい街並みの復興への願いと地理的完全性のためにマップに残しています。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  belarus: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '現在は周辺情勢により渡航中止勧告が出ています',
    detail:
      'ウクライナ周辺情勢や国境・治安上の懸念に伴い、外務省の渡航中止勧告・退避勧告が出ているため現在一般観光での渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  israel: {
    level: 'caution',
    badgeText: '渡航注意',
    title: '中東情勢の緊張に伴い一部地域は渡航中止・高度注意対象',
    detail:
      '地域情勢の緊張により、一部地域への退避勧告・渡航中止勧告および不要不急の渡航中止勧告が出ている場合があります。渡航を検討する際は地域ごとの情勢確認とフライト確認が必須です。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  iran: {
    level: 'caution',
    badgeText: '渡航注意',
    title: '中東情勢・一部地域の渡航中止勧告により十分な注意が必要',
    detail:
      '周辺の中東情勢や一部地域の渡航中止勧告・拘束リスク等に関する注意喚起が出ています（国際クレジットカードも原則使用不可）。計画前には最新の公的安全情報の精査が必須です。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  algeria: {
    level: 'caution',
    badgeText: '渡航注意',
    title: '南部・国境地帯を中心に高い危険情報が出ています',
    detail:
      '南部サハラ砂漠地帯・国境周辺には退避勧告／渡航中止勧告が出ている一方、北部のアルジェ等は事前ビザ＆慎重な移動手配が前提となるエリアです。最新の地域別警戒レベル確認が必須です。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  russia: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '現在はウクライナ周辺情勢等により渡航中止勧告が出ています',
    detail:
      '領事支援の制約、ウクライナ国境付近への退避勧告、全土への渡航中止勧告および直行便や国際決済停止等の影響により、現在は一般観光での渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  afghanistan: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '全土が退避勧告（渡航非推奨）の対象です',
    detail:
      '治安維持の悪化やテロリスクにより、外務省レベル4（退避勧告）が出ているため一般観光での渡航はできません。地図の完全性のために掲載しています。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  yemen: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '全土が退避勧告（渡航非推奨）の対象です',
    detail:
      '長期的な内戦・人道状況および紅海周辺の情勢緊迫化により、外務省レベル4（退避勧告）が出ており一般観光での渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  somalia: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '全土が退避勧告（渡航非推奨）の対象です',
    detail:
      '武装勢力によるテロ・治安上の重大な危険が続いているため、一般観光での渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  sudan: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '全土が退避勧告（渡航非推奨）の対象です',
    detail:
      '国内の武力衝突・治安崩壊に伴う非常に高い危険性のため、一般観光での渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  southSudan: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '全土が退避勧告（渡航非推奨）の対象です',
    detail:
      '地域の武力衝突・強盗やインフラ不足による安全リスクのため、一般観光での渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  northKorea: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '渡航自粛要請・入国制限の対象です',
    detail:
      '日本政府による渡航自粛要請や外交上の制約により、日本からの一般観光渡航は原則として行われていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」等の公式情報を確認してください。',
  },
  myanmar: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '全土に渡航中止勧告・退避勧告が出ています',
    detail:
      '政治・治安情勢の混乱および各地での戦闘リスクに伴い、外務省より全土に渡航中止勧告（一部退避勧告）が出ているため現在の観光渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  haiti: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '全土が退避勧告（渡航非推奨）の対象です',
    detail:
      '武装ギャングによる治安状況の深刻な悪化のため、一般観光での渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  sahelConflict: {
    level: 'high',
    badgeText: '渡航非推奨',
    title: '治安・テロリスクにより渡航が推奨されていません',
    detail:
      '国内の治安情勢の不安定化や武装勢力・誘拐リスクにより、外務省より退避勧告・渡航中止勧告が出ているため一般観光での渡航は推奨されていません。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  venezuela: {
    level: 'caution',
    badgeText: '渡航注意',
    title: '治安悪化・一部地域への渡航中止勧告により高度注意',
    detail:
      '経済状況に伴う一般犯罪率の高さや一部国境地帯の渡航中止勧告・航空便制約のため、厳重な安全対策と現地ツアー手配・最新情報の確認が必須です。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  pakistan: {
    level: 'caution',
    badgeText: '渡航注意',
    title: '一部国境・地方への退避勧告があり訪問エリア選定が重要',
    detail:
      'アフガニスタン国境・バロチスタン州等に退避勧告・渡航中止勧告が出ている一方、北部のフンザ等を含め訪問時は最新の地域別情報と政府規定の確認が必須です。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  ethiopia: {
    level: 'caution',
    badgeText: '渡航注意',
    title: '地方・国境周辺で治安上の警戒レベルが高い地域があります',
    detail:
      '一部州・国境周辺に退避勧告／渡航中止勧告が出ており、国内移動時は最新の安全な訪問可能エリアを必ず事前に確認する必要があります。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
  nigeria: {
    level: 'caution',
    badgeText: '渡航注意',
    title: '北部を中心に退避勧告／渡航中止勧告が出ています',
    detail:
      '北部や海岸部の一部で治安・誘拐リスクに関する高い危険情報が出ているため、渡航時は公式安全情報の確認が必須です。',
    sourceHint: '渡航前には必ず最新の外務省「海外安全ホームページ」・英国FCDO等の公式情報を確認してください。',
  },
};

const ADVISORY_BY_ID: Record<string, TravelAdvisory> = {
  // Europe & Neighbors IDs
  'eu-tripoli': ADVISORIES.libya,
  'eu-damascus': ADVISORIES.syria,
  'eu-beirut': ADVISORIES.lebanon,
  'eu-bethlehem': ADVISORIES.palestine,
  'eu-baghdad': ADVISORIES.iraq,
  'eu-kyiv': ADVISORIES.ukraine,
  'eu-minsk': ADVISORIES.belarus,
  'eu-jerusalem': ADVISORIES.israel,
  'eu-isfahan': ADVISORIES.iran,
  'eu-algiers': ADVISORIES.algeria,

  // World Country IDs
  '434': ADVISORIES.libya,
  '760': ADVISORIES.syria,
  '422': ADVISORIES.lebanon,
  '275': ADVISORIES.palestine,
  '368': ADVISORIES.iraq,
  '804': ADVISORIES.ukraine,
  '112': ADVISORIES.belarus,
  '376': ADVISORIES.israel,
  '364': ADVISORIES.iran,
  '012': ADVISORIES.algeria,
  '643': ADVISORIES.russia,
  'ru-west': ADVISORIES.russia,
  'ru-siberia': ADVISORIES.russia,
  'ru-fareast': ADVISORIES.russia,
  '004': ADVISORIES.afghanistan,
  '887': ADVISORIES.yemen,
  '706': ADVISORIES.somalia,
  '729': ADVISORIES.sudan,
  '728': ADVISORIES.southSudan,
  '408': ADVISORIES.northKorea,
  '104': ADVISORIES.myanmar,
  '332': ADVISORIES.haiti,
  '140': ADVISORIES.sahelConflict,
  '466': ADVISORIES.sahelConflict,
  '854': ADVISORIES.sahelConflict,
  '562': ADVISORIES.sahelConflict,
  '180': ADVISORIES.sahelConflict,
  '148': ADVISORIES.sahelConflict,
  '862': ADVISORIES.venezuela,
  '586': ADVISORIES.pakistan,
  '231': ADVISORIES.ethiopia,
  '566': ADVISORIES.nigeria,
};

export function getTravelAdvisory(id: string): TravelAdvisory | null {
  return ADVISORY_BY_ID[id] ?? null;
}
