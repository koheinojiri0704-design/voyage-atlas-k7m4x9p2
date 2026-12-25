import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function extractIds(relPath, rx) {
  const txt = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  return [...txt.matchAll(rx)].map((m) => m[1]);
}

const EXPECTED_IDS = [
  ...extractIds('src/data/londonLandmarks.ts', /id:\s*'(ldn-[^']+)'/g),
  ...extractIds('src/data/europeCities.ts', /id:\s*'(eu-[^']+)'/g),
  ...extractIds('src/data/usStates.ts', /id:\s*'(us-[^']+)'/g),
  ...extractIds('src/data/worldRegions.ts', /id:\s*'([a-z]{2}-[^']+)'/g),
  ...extractIds('src/data/japanPrefectures.ts', /id:\s*'(jp-[^']+)'/g),
  ...extractIds('src/data/worldCountries.ts', /id:\s*'(\d{3})'/g),
];

/**
 * Curated Wikipedia landmark/scenery article per destination ID (378 total).
 * Intentionally avoids country/state/administrative articles whose pageimage might be a flag or locator map.
 */
const PHOTO_SPECS = {
  // === LONDON (46) ===
  'ldn-big-ben': { title: 'Big Ben', captionJa: 'ビッグ・ベン＆国会議事堂' },
  'ldn-tower-bridge': { title: 'Tower Bridge', captionJa: 'タワー・ブリッジ' },
  'ldn-tower-of-london': { title: 'Tower of London', captionJa: 'ロンドン塔' },
  'ldn-buckingham': { title: 'Buckingham Palace', captionJa: 'バッキンガム宮殿' },
  'ldn-westminster-abbey': { title: 'Westminster Abbey', captionJa: 'ウェストミンスター寺院' },
  'ldn-st-pauls': { title: "St Paul's Cathedral", captionJa: 'セント・ポール大聖堂' },
  'ldn-london-eye': { title: 'London Eye', captionJa: 'ロンドン・アイ' },
  'ldn-shard': { title: 'The Shard', captionJa: 'ザ・シャード' },
  'ldn-trafalgar': { title: 'Trafalgar Square', captionJa: 'トラファルガー広場' },
  'ldn-piccadilly': { title: 'Piccadilly Circus', captionJa: 'ピカデリー・サーカス' },
  'ldn-kingscross': { title: "London King's Cross railway station", captionJa: 'キングス・クロス駅', fallbackTitles: ['St Pancras railway station'] },
  'ldn-british-museum': { title: 'British Museum', captionJa: '大英博物館グレートコート' },
  'ldn-national-gallery': { title: 'National Gallery, London', captionJa: 'ナショナル・ギャラリー' },
  'ldn-tate-modern': { title: 'Tate Modern', captionJa: 'テート・モダン' },
  'ldn-natural-history': { title: 'Cromwell Gardens', captionJa: 'ロンドン自然史博物館', fallbackTitles: ['Exhibition Road'] },
  'ldn-va-museum': { title: 'South Kensington', captionJa: 'ヴィクトリア＆アルバート博物館', fallbackTitles: ['Royal Albert Hall'] },
  'ldn-globe': { title: "Shakespeare's Globe", captionJa: 'シェイクスピアズ・グローブ' },
  'ldn-sky-garden': { title: '20 Fenchurch Street', captionJa: 'スカイ・ガーデン' },
  'ldn-royal-opera': { title: 'Royal Opera House', captionJa: 'ロイヤル・オペラ・ハウス' },
  'ldn-borough-market': { title: 'Borough Market', captionJa: 'バラ・マーケット' },
  'ldn-covent-garden': { title: 'Covent Garden', captionJa: 'コヴェント・ガーデン' },
  'ldn-camden-market': { title: 'Camden Market', captionJa: 'カムデン・マーケット' },
  'ldn-portobello': { title: 'Portobello Road', captionJa: 'ポートベロー・ロードの街並み' },
  'ldn-columbia-road': { title: 'Columbia Road Flower Market', captionJa: 'コロンビア・ロード花市場', fallbackTitles: ['Bethnal Green'] },
  'ldn-brick-lane': { title: 'Brick Lane', captionJa: 'ブリック・レーン' },
  'ldn-spitalfields': { title: 'Old Spitalfields Market', captionJa: 'オールド・スピタルフィールズ市場' },
  'ldn-fortnum': { title: 'Fortnum & Mason', captionJa: 'フォートナム＆メイソン本店' },
  'ldn-maltby': { title: 'Maltby Street Market', captionJa: 'モルトビー・ストリート高架下市場', fallbackTitles: ['Bermondsey', 'Southwark Cathedral'] },
  'ldn-soho': { title: 'Chinatown, London', captionJa: 'ソーホー＆中華街', fallbackTitles: ['Soho'] },
  'ldn-shoreditch': { title: 'Shoreditch', captionJa: 'ショーディッチのストリート' },
  'ldn-canary-wharf': { title: 'Canary Wharf', captionJa: 'カナリー・ワーフ夜景' },
  'ldn-leadenhall': { title: 'Leadenhall Market', captionJa: 'レドンホール・マーケット' },
  'ldn-marylebone': { title: 'Daunt Books', captionJa: 'メリルボーン＆ダウント・ブックス', fallbackTitles: ['Marylebone', 'Wallace Collection'] },
  'ldn-battersea': { title: 'Battersea Power Station', captionJa: 'バタシー発電所' },
  'ldn-hyde-park': { title: 'Hyde Park, London', captionJa: 'ハイド・パーク＆サーペンタイン湖' },
  'ldn-regents-park': { title: "Regent's Park", captionJa: 'リージェンツ・パーク' },
  'ldn-hampstead': { title: 'Hampstead Heath', captionJa: 'ハムステッド・ヒース展望丘' },
  'ldn-greenwich': { title: 'Royal Observatory, Greenwich', captionJa: 'グリニッジ王立天文台' },
  'ldn-kew-gardens': { title: 'Kew Gardens', captionJa: 'キュー・ガーデン温室' },
  'ldn-richmond-park': { title: 'Richmond Park', captionJa: 'リッチモンド・パークの鹿' },
  'ldn-abbey-road': { title: 'Abbey Road, London', captionJa: 'アビー・ロード横断歩道', fallbackTitles: ['Abbey Road Studios'] },
  'ldn-little-venice': { title: 'Little Venice, London', captionJa: 'リトル・ヴェニスの運河船' },
  'ldn-wimbledon': { title: 'Centre Court', captionJa: 'ウィンブルドン・センターコート', fallbackTitles: ['All England Lawn Tennis and Croquet Club'] },
  'ldn-wembley': { title: 'Wembley Stadium', captionJa: 'ウェンブリー・スタジアム' },
  'ldn-crystal-palace': { title: 'Crystal Palace Dinosaurs', captionJa: 'クリスタル・パレス公園の恐竜像', fallbackTitles: ['Crystal Palace Park'] },
  'ldn-hampton-court': { title: 'Hampton Court Palace', captionJa: 'ハンプトン・コート宮殿' },

  // === EUROPE (106) ===
  'eu-london': { title: 'Tower Bridge', captionJa: 'ロンドン・タワブリッジと街並み' },
  'eu-oxford': { title: 'Radcliffe Camera', captionJa: 'オックスフォード・ラドクリフ・カメラ' },
  'eu-brighton': { title: 'Seven Sisters, Sussex', captionJa: 'セブン・シスターズの白い断崖', fallbackTitles: ['Royal Pavilion'] },
  'eu-cambridge': { title: "King's College Chapel, Cambridge", captionJa: 'ケンブリッジ・キングスカレッジ礼拝堂' },
  'eu-bath': { title: 'Roman Baths (Bath)', captionJa: 'バースのローマン・バス', fallbackTitles: ['Royal Crescent'] },
  'eu-cornwall': { title: "St Michael's Mount", captionJa: 'コーンウォール・セント・マイケルズ・マウント' },
  'eu-wales': { title: 'Cardiff Castle', captionJa: 'カーディフ城＆ウェールズ', fallbackTitles: ['Snowdon'] },
  'eu-stoke-on-trent': { title: 'Gladstone Pottery Museum', captionJa: 'ストーク＝オン＝トレントの伝統ボトル窯', fallbackTitles: ['Trentham Gardens', 'World of Wedgwood', 'Stoke-on-Trent'] },
  'eu-stratford': { title: "Shakespeare's Birthplace", captionJa: 'ストラトフォード・アポン・エイヴォン', fallbackTitles: ['Peak District'] },
  'eu-manchester': { title: 'Manchester Town Hall', captionJa: 'マンチェスター＆チェスター', fallbackTitles: ['John Rylands Library'] },
  'eu-liverpool': { title: 'Royal Liver Building', captionJa: 'リヴァプール・ロイヤル・アルバート・ドック＆ピアヘッド', fallbackTitles: ['Royal Albert Dock Liverpool', 'Anfield', 'Liverpool Cathedral'] },
  'eu-cotswolds': { title: 'Arlington Row', captionJa: 'コッツウォルズ・バイブリーのアーリントン・ロウ', fallbackTitles: ['Bourton-on-the-Water', 'Cotswolds'] },
  'eu-lake-district': { title: 'Lake District', captionJa: '湖水地方の湖と緑の丘' },
  'eu-york': { title: 'York Minster', captionJa: 'ヨーク・ミンスター大聖堂', fallbackTitles: ['The Shambles'] },
  'eu-edinburgh': { title: 'Edinburgh Castle', captionJa: 'エディンバラ城' },
  'eu-highlands': { title: 'Eilean Donan', captionJa: 'スコットランド・ハイランドとアイリーン・ドナン城', fallbackTitles: ['Glenfinnan Viaduct'] },
  'eu-belfast': { title: "Giant's Causeway", captionJa: 'ジャイアンツ・コーズウェイ' },
  'eu-dublin': { title: 'Ha’penny Bridge', captionJa: 'ダブリンの風景とリフィー川', fallbackTitles: ["Trinity College Library", "Temple Bar, Dublin"] },
  'eu-galway': { title: 'Cliffs of Moher', captionJa: 'モハーの断崖' },
  'eu-paris': { title: 'Eiffel Tower', captionJa: 'パリのエッフェル塔' },
  'eu-lille': { title: 'Grand Place, Lille', captionJa: 'リールのグランプラス', fallbackTitles: ['Vieille Bourse'] },
  'eu-mont-saint-michel': { title: 'Mont-Saint-Michel', captionJa: 'モン・サン・ミッシェル' },
  'eu-saint-malo': { title: 'Saint-Malo', captionJa: 'サン・マロの城壁都市' },
  'eu-loire': { title: 'Château de Chambord', captionJa: 'ロワール・シャンボール城' },
  'eu-strasbourg': { title: 'Colmar', captionJa: 'アルザス・コルマールの木組み家屋', fallbackTitles: ['Strasbourg Cathedral'] },
  'eu-dijon': { title: 'Palace of the Dukes of Burgundy', captionJa: 'ディジョン＆ブルゴーニュ', fallbackTitles: ['Hospices de Beaune'] },
  'eu-lyon': { title: 'Basilica of Notre-Dame de Fourvière', captionJa: 'リヨンの旧市街とフルヴィエール' },
  'eu-chamonix': { title: 'Annecy', captionJa: 'アヌシー湖とアルプスの風景', fallbackTitles: ['Aiguille du Midi'] },
  'eu-nice': { title: 'Promenade des Anglais', captionJa: 'ニース・プロムナード・デ・ザングレ', fallbackTitles: ['Èze'] },
  'eu-monte-carlo': { title: 'Monte Carlo Casino', captionJa: 'モンテカルロ・カジノ＆モナコ公国', fallbackTitles: ['Prince\'s Palace of Monaco', 'Monte Carlo'] },
  'eu-verdon': { title: 'Verdon Gorge', captionJa: 'ヴェルドン渓谷＆サント＝クロワ湖', fallbackTitles: ['Saint-Tropez'] },
  'eu-provence': { title: 'Pont Saint-Bénézet', captionJa: 'プロヴァンス＆アヴィニョン橋', fallbackTitles: ['Valensole Plateau', 'Palais des Papes'] },
  'eu-corsica': { title: 'Bonifacio, Corse-du-Sud', captionJa: 'コルシカ島・断崖の城塞ボニファシオ', fallbackTitles: ['Calanques de Piana'] },
  'eu-bordeaux': { title: 'Place de la Bourse', captionJa: 'ボルドー・ブルス広場の水鏡' },
  'eu-carcassonne': { title: 'Cité de Carcassonne', captionJa: 'カルカッソンヌの城塞都市' },
  'eu-barcelona': { title: 'Sagrada Família', captionJa: 'サグラダ・ファミリア' },
  'eu-valencia': { title: 'Palau de les Arts Reina Sofía', captionJa: 'バレンシア芸術科学都市', fallbackTitles: ['Valencia Cathedral', 'Torres de Serranos'] },
  'eu-mallorca': { title: 'Palma Cathedral', captionJa: 'マヨルカ・パルマ大聖堂' },
  'eu-madrid': { title: 'Royal Palace of Madrid', captionJa: 'マドリード王宮' },
  'eu-segovia': { title: 'Aqueduct of Segovia', captionJa: 'セゴビアのローマ水道橋' },
  'eu-san-sebastian': { title: 'Bay of La Concha', captionJa: 'サン・セバスティアンのラ・コンチャ湾', fallbackTitles: ['San Sebastián'] },
  'eu-santiago': { title: 'Santiago de Compostela Cathedral', captionJa: 'サンティアゴ・デ・コンポステーラ大聖堂' },
  'eu-seville': { title: 'Plaza de España, Seville', captionJa: 'セビリアのスペイン広場', fallbackTitles: ['Alcázar of Seville'] },
  'eu-granada': { title: 'Alhambra', captionJa: 'アルハンブラ宮殿' },
  'eu-ronda': { title: 'Puente Nuevo', captionJa: 'ロンダ・ヌエボ橋の断崖絶景', fallbackTitles: ['Mijas', 'Ronda'] },
  'eu-lisbon': { title: 'Belém Tower', captionJa: 'リスボン・ベレンの塔', fallbackTitles: ['Pena Palace'] },
  'eu-porto': { title: 'Dom Luís I Bridge', captionJa: 'ポルト・ドン・ルイス1世橋' },
  'eu-algarve': { title: 'Algarve', captionJa: 'アルガルヴェの黄金の海岸洞窟', fallbackTitles: ['Ponta da Piedade'] },
  'eu-amsterdam': { title: 'Magere Brug', captionJa: 'アムステルダム運河とマヘレの跳ね橋', fallbackTitles: ['Rijksmuseum'] },
  'eu-utrecht': { title: 'Dom Tower of Utrecht', captionJa: 'ユトレヒトのドム塔と運河' },
  'eu-rotterdam': { title: 'Kinderdijk', captionJa: 'キンデルダイクの風車群', fallbackTitles: ['Cube house'] },
  'eu-brussels': { title: 'Grand-Place', captionJa: 'ブリュッセル・グランプラス' },
  'eu-bruges': { title: 'Belfry of Bruges', captionJa: 'ブルージュの歴史的運河都市', fallbackTitles: ['Rozenhoedkaai'] },
  'eu-luxembourg': { title: 'Adolphe Bridge', captionJa: 'ルクセンブルク旧市街と峡谷', fallbackTitles: ['Bock, Luxembourg'] },
  'eu-rome': { title: 'Colosseum', captionJa: 'ローマ・コロッセオ' },
  'eu-florence': { title: 'Florence Cathedral', captionJa: 'フィレンツェ・ドゥオーモ' },
  'eu-venice': { title: 'Rialto Bridge', captionJa: 'ヴェネツィア大運河＆リアルト橋', fallbackTitles: ["St Mark's Basilica"] },
  'eu-dolomites': { title: 'Tre Cime di Lavaredo', captionJa: 'ドロミテの岩峰絶景', fallbackTitles: ['Dolomites'] },
  'eu-milan': { title: 'Milan Cathedral', captionJa: 'ミラノ大聖堂' },
  'eu-lake-como': { title: 'Bellagio, Lombardy', captionJa: 'コモ湖＆ベッラージョの湖畔絶景', fallbackTitles: ['Villa del Balbianello', 'Lake Como'] },
  'eu-cinque-terre': { title: 'Vernazza', captionJa: 'チンクエ・テッレの彩り港町', fallbackTitles: ['Cinque Terre'] },
  'eu-naples': { title: 'Capri', captionJa: 'ナポリ湾＆カプリ島', fallbackTitles: ['Pompeii', 'Castel dell\'Ovo'] },
  'eu-amalfi': { title: 'Positano', captionJa: 'アマルフィ海岸＆ポジターノ', fallbackTitles: ['Amalfi', 'Ravello'] },
  'eu-alberobello': { title: 'Trullo', captionJa: 'アルベロベッロのトゥルッリ', fallbackTitles: ['Sassi di Matera'] },
  'eu-sicily': { title: 'Ancient theatre of Taormina', captionJa: 'タオルミーナ＆シチリア', fallbackTitles: ['Palermo Cathedral'] },
  'eu-sardinia': { title: 'Costa Smeralda', captionJa: 'サルデーニャの透明な海', fallbackTitles: ['La Maddalena'] },
  'eu-munich': { title: 'Marienplatz', captionJa: 'ミュンヘン・マリエン広場＆新市庁舎', fallbackTitles: ['Königssee'] },
  'eu-neuschwanstein': { title: 'Neuschwanstein Castle', captionJa: 'ノイシュヴァンシュタイン城＆アルプス', fallbackTitles: ['Zugspitze'] },
  'eu-rothenburg': { title: 'Rothenburg ob der Tauber', captionJa: 'ローテンブルクの街並み' },
  'eu-berlin': { title: 'Brandenburg Gate', captionJa: 'ブランデンブルク門' },
  'eu-dresden': { title: 'Frauenkirche, Dresden', captionJa: 'ドレスデン・フラウエン教会' },
  'eu-frankfurt': { title: 'Heidelberg Castle', captionJa: 'ハイデルベルク城＆旧市街', fallbackTitles: ['Römerberg'] },
  'eu-baden-baden': { title: 'Baden-Baden', captionJa: 'バーデン＝バーデン＆黒い森の温泉郷', fallbackTitles: ['Hohenzollern Castle', 'Triberg Waterfalls'] },
  'eu-cologne': { title: 'Cologne Cathedral', captionJa: 'ケルン大聖堂' },
  'eu-hamburg': { title: 'Speicherstadt', captionJa: 'ハンブルクの赤煉瓦倉庫街' },
  'eu-zurich': { title: 'Grossmünster', captionJa: 'チューリッヒ市街とリマト川', fallbackTitles: ['Rhine Falls'] },
  'eu-st-moritz': { title: 'Landwasser Viaduct', captionJa: 'サン・モリッツ＆ベルニナ急行ラントヴァッサー橋', fallbackTitles: ['St. Moritz', 'Bernina Express'] },
  'eu-interlaken': { title: 'Chapel Bridge', captionJa: 'ルツェルン＆スイスアルプス', fallbackTitles: ['Grindelwald'] },
  'eu-zermatt': { title: 'Matterhorn', captionJa: 'ツェルマットとマッターホルン' },
  'eu-geneva': { title: 'Chillon Castle', captionJa: 'レマン湖＆シヨン城' },
  'eu-vienna': { title: 'Schönbrunn Palace', captionJa: 'ウィーン・シェーンブルン宮殿' },
  'eu-salzburg': { title: 'Hohensalzburg Fortress', captionJa: 'ザルツブルク旧市街＆ホーエンザルツブルク城塞', fallbackTitles: ['Mirabell Palace'] },
  'eu-hallstatt': { title: 'Hallstatt', captionJa: 'ハルシュタット湖畔の風景', fallbackTitles: ['Wolfgangsee'] },
  'eu-innsbruck': { title: 'Golden Roof', captionJa: 'インスブルック旧市街とアルプス', fallbackTitles: ['Nordkette'] },
  'eu-plitvice': { title: 'Plitvice Lakes National Park', captionJa: 'プリトヴィツェ湖群国立公園' },
  'eu-dubrovnik': { title: 'Walls of Dubrovnik', captionJa: 'ドゥブロヴニクの城壁と海', fallbackTitles: ['Dubrovnik'] },
  'eu-split': { title: "Diocletian's Palace", captionJa: 'スプリト・ディオクレティアヌス宮殿' },
  'eu-istria': { title: 'Rovinj', captionJa: 'イストラ半島ロヴィニの海辺街' },
  'eu-ljubljana': { title: 'Lake Bled', captionJa: 'ブレッド湖と小島の教会', fallbackTitles: ['Triple Bridge'] },
  'eu-prague': { title: 'Charles Bridge', captionJa: 'プラハ・カレル橋' },
  'eu-cesky-krumlov': { title: 'Český Krumlov Castle', captionJa: 'チェスキー・クルムロフ城と旧市街', fallbackTitles: ['Český Krumlov'] },
  'eu-budapest': { title: 'Hungarian Parliament Building', captionJa: 'ブダペスト・国会議事堂夜景' },
  'eu-krakow': { title: 'Wawel Castle', captionJa: 'クラクフ・ヴァヴェル城', fallbackTitles: ['Main Square, Kraków'] },
  'eu-warsaw': { title: 'Old Town Market Place, Warsaw', captionJa: 'ワルシャワ旧市街' },
  'eu-gdansk': { title: 'Main Town, Gdańsk', captionJa: 'グダニスク港町の歴史街並み', fallbackTitles: ['Gdańsk'] },
  'eu-bratislava': { title: 'Bratislava Castle', captionJa: 'ブラチスラヴァ城' },
  'eu-bucharest': { title: 'Palace of the Parliament', captionJa: 'ブカレスト＆ペレシュ城', fallbackTitles: ['Peleș Castle'] },
  'eu-transylvania': { title: 'Bran Castle', captionJa: 'トランシルヴァニア・ブラン城＆シギショアラ', fallbackTitles: ['Sighișoara', 'Transfăgărășan'] },
  'eu-copenhagen': { title: 'Nyhavn', captionJa: 'コペンハーゲン・ニューハウン' },
  'eu-stockholm': { title: 'Gamla stan', captionJa: 'ストックホルム・ガムラスタン' },
  'eu-gothenburg': { title: 'Haga, Gothenburg', captionJa: 'ヨーテボリ・ハガ地区', fallbackTitles: ['Visby'] },
  'eu-lapland-se': { title: 'Abisko National Park', captionJa: 'アビスコ国立公園のオーロラと雪原' },
  'eu-oslo': { title: 'Oslo Opera House', captionJa: 'オスロ・オペラハウス' },
  'eu-bergen': { title: 'Bryggen', captionJa: 'ベルゲン・ブリッゲンの木造街', fallbackTitles: ['Preikestolen', 'Flåm'] },
  'eu-geiranger': { title: 'Geirangerfjord', captionJa: 'ガイランゲルフィヨルド＆オーレスン', fallbackTitles: ['Trollstigen', 'Atlantic Ocean Road'] },
  'eu-tromso': { title: 'Arctic Cathedral', captionJa: 'トロムソ＆北極圏オーロラ', fallbackTitles: ['Tromsø', 'North Cape'] },
  'eu-lofoten': { title: 'Reine', captionJa: 'ロフォーテン諸島レーヌの絶景漁村', fallbackTitles: ['Lofoten'] },
  'eu-helsinki': { title: 'Senate Square, Helsinki', captionJa: 'ヘルシンキ大聖堂＆元老院広場' },
  'eu-rovaniemi': { title: 'Santa Claus Village', captionJa: 'ロヴァニエミ・サンタクロース村', fallbackTitles: ['Rovaniemi'] },
  'eu-reykjavik': { title: 'Hallgrímskirkja', captionJa: 'レイキャビク＆アイスランド', fallbackTitles: ['Blue Lagoon (geothermal spa)'] },
  'eu-athens': { title: 'Parthenon', captionJa: 'アテネ・パルテノン神殿' },
  'eu-meteora': { title: 'Meteora', captionJa: 'メテオラの奇岩修道院群' },
  'eu-santorini': { title: 'Oia, Greece', captionJa: 'サントリーニ島イアの白い街並み', fallbackTitles: ['Santorini'] },
  'eu-crete': { title: 'Knossos', captionJa: 'クレタ島クノッソス＆エメラルド海', fallbackTitles: ['Elafonisi'] },
  'eu-tallinn': { title: 'Tallinn Old Town', captionJa: 'タリン旧市街の赤い屋根' },
  'eu-riga': { title: 'House of the Black Heads', captionJa: 'リガ旧市街と歴史建築', fallbackTitles: ['Trakai Island Castle'] },
  'eu-malta': { title: 'Valletta', captionJa: 'マルタ・バレッタの黄金要塞' },
  'eu-kotor': { title: 'Bay of Kotor', captionJa: 'コトル湾と城壁の絶景' },
  'eu-sofia': { title: 'Alexander Nevsky Cathedral, Sofia', captionJa: 'ソフィア・アレクサンドル・ネフスキー寺院' },
  'eu-istanbul': { title: 'Hagia Sophia', captionJa: 'イスタンブール・アヤソフィア' },
  'eu-aegean-tr': { title: 'Pamukkale', captionJa: 'パムッカレの純白の石灰棚', fallbackTitles: ['Library of Celsus'] },
  'eu-cyprus': { title: 'Petra tou Romiou', captionJa: 'キプロス・地中海の絶景海岸', fallbackTitles: ['Paphos Castle'] },
  'eu-sarajevo': { title: 'Stari Most', captionJa: 'モスタル・スタリ・モスト＆サラエヴォ', fallbackTitles: ['Baščaršija'] },
  'eu-pristina': { title: 'Prizren', captionJa: 'プリズレン旧市街と石橋（コソボ）', fallbackTitles: ['Old Stone Bridge, Prizren'] },
  'eu-chisinau': { title: 'Orheiul Vechi', captionJa: 'オルヘイ・ヴェキ岩窟修道院（モルドバ）' },
  'eu-kyiv': { title: 'Saint Sophia Cathedral, Kyiv', captionJa: 'キーウ・聖ソフィア大聖堂' },
  'eu-minsk': { title: 'Mir Castle Complex', captionJa: 'ミール城（ベラルーシ）' },
  'eu-antalya': { title: 'Ölüdeniz', captionJa: 'アンタルヤ＆ターコイズ海岸', fallbackTitles: ['Antalya'] },
  'eu-cappadocia': { title: 'Cappadocia', captionJa: 'カッパドキアの奇岩と熱気球' },
  'eu-tbilisi': { title: 'Gergeti Trinity Church', captionJa: 'カズベギ天空教会＆トビリシ', fallbackTitles: ['Tbilisi'] },
  'eu-yerevan': { title: 'Khor Virap', captionJa: 'ホル・ヴィラップ修道院とアララト山' },
  'eu-baku': { title: 'Maiden Tower (Baku)', captionJa: 'バクー旧市街と乙女の塔', fallbackTitles: ['Flame Towers'] },
  'eu-marrakech': { title: 'Chefchaouen', captionJa: '青の迷宮シャウエン＆マラケシュ' },
  'eu-algiers': { title: 'Casbah of Algiers', captionJa: 'アルジェのカスバ（アルジェリア）', fallbackTitles: ['Constantine, Algeria'] },
  'eu-tunis': { title: 'Sidi Bou Said', captionJa: '白と青の街シディ・ブ・サイド' },
  'eu-cairo': { title: 'Great Pyramid of Giza', captionJa: 'ギザの大ピラミッド' },
  'eu-petra': { title: 'Petra', captionJa: 'ペトラ遺跡エル・ハズネ' },
  'eu-samarkand': { title: 'Registan', captionJa: 'サマルカンド・レギスタン広場' },
  'eu-almaty': { title: 'Kaindy Lake', captionJa: 'アルマトイ＆カインディ湖' },
  'eu-bishkek': { title: 'Issyk-Kul', captionJa: '天山山脈とイシククル湖' },
  'eu-ashgabat': { title: 'Darvaza gas crater', captionJa: '地獄の門（ダルヴァザ）' },
  'eu-dushanbe': { title: 'Pamir Mountains', captionJa: 'パミール高原（タジキスタン）' },
  'eu-tripoli': { title: 'Leptis Magna', captionJa: 'レプティス・マグナ古代ローマ遺跡（リビア）' },
  'eu-damascus': { title: 'Palmyra', captionJa: 'パルミラ遺跡（シリア）', fallbackTitles: ['Krak des Chevaliers'] },
  'eu-beirut': { title: 'Baalbek', captionJa: 'バールベック神殿遺跡（レバノン）', fallbackTitles: ['Jeita Grotto'] },
  'eu-jerusalem': { title: 'Old City (Jerusalem)', captionJa: 'エルサレム旧市街＆テルアビブ（イスラエル）' },
  'eu-bethlehem': { title: 'Dome of the Rock', captionJa: 'ベツレヘム＆歴史地区（パレスチナ）', fallbackTitles: ['Church of the Nativity'] },
  'eu-baghdad': { title: 'Great Ziggurat of Ur', captionJa: 'ウルのジッグラト＆バビロン（イラク）', fallbackTitles: ['Babylon'] },
  'eu-isfahan': { title: 'Naqsh-e Jahan Square', captionJa: 'イスファハーン・イマーム広場（イラン）' },

  // === US STATES (51) ===
  'us-NY': { title: 'Statue of Liberty', captionJa: '自由の女神＆ニューヨーク' },
  'us-CA': { title: 'Golden Gate Bridge', captionJa: 'ゴールデン・ゲート・ブリッジ' },
  'us-HI': { title: 'Diamond Head, Hawaii', captionJa: 'ハワイ・ダイヤモンドヘッド' },
  'us-FL': { title: 'Cinderella Castle', captionJa: 'オーランド＆南国フロリダ', fallbackTitles: ['South Beach'] },
  'us-AZ': { title: 'Grand Canyon', captionJa: 'グランドキャニオン' },
  'us-UT': { title: 'Delicate Arch', captionJa: 'アーチーズ国立公園デリケート・アーチ' },
  'us-NV': { title: 'Las Vegas Strip', captionJa: 'ラスベガス・ストリップ夜景' },
  'us-AK': { title: 'Denali', captionJa: 'アラスカ・デナリ山＆氷河' },
  'us-WA': { title: 'Space Needle', captionJa: 'シアトル・スペースニードル', fallbackTitles: ['Mount Rainier'] },
  'us-OR': { title: 'Crater Lake', captionJa: 'クレーターレイク国立公園' },
  'us-CO': { title: 'Maroon Bells', captionJa: 'ロッキー山脈マルーンベルズ', fallbackTitles: ['Red Rocks Amphitheatre'] },
  'us-WY': { title: 'Grand Prismatic Spring', captionJa: 'イエローストーン国立公園' },
  'us-MT': { title: 'Going-to-the-Sun Road', captionJa: 'グレイシャー国立公園' },
  'us-MA': { title: 'Fenway Park', captionJa: 'ボストン＆マサチューセッツ', fallbackTitles: ['Boston Public Garden'] },
  'us-DC': { title: 'Lincoln Memorial', captionJa: 'リンカーン記念堂＆ワシントンD.C.' },
  'us-IL': { title: 'Millennium Park', captionJa: 'シカゴ・ミレニアムパーク', fallbackTitles: ['Willis Tower', 'Chicago River'] },
  'us-LA': { title: 'Bourbon Street', captionJa: 'ニューオーリンズ・フレンチクオーター', fallbackTitles: ['Jackson Square (New Orleans)'] },
  'us-TN': { title: 'Great Smoky Mountains National Park', captionJa: 'ナッシュビル＆グレートスモーキー山地' },
  'us-TX': { title: 'Alamo Mission', captionJa: 'オースティン＆アラモ伝道所', fallbackTitles: ['Houston Space Center'] },
  'us-PA': { title: 'Independence Hall', captionJa: 'フィラデルフィア独立記念館' },
  'us-GA': { title: 'Forsyth Park', captionJa: 'サバンナの歴史ある並木公園' },
  'us-VA': { title: 'Shenandoah National Park', captionJa: 'シェナンドー国立公園' },
  'us-NC': { title: 'Biltmore Estate', captionJa: 'ブルーリッジ＆ビルトモア邸' },
  'us-SC': { title: 'Arthur Ravenel Jr. Bridge', captionJa: 'チャールストン＆ラベネル橋', fallbackTitles: ['Fort Sumter'] },
  'us-ME': { title: 'Portland Head Light', captionJa: 'ポートランド・ヘッド灯台' },
  'us-VT': { title: 'Stowe, Vermont', captionJa: 'バーモント州の紅葉街道' },
  'us-NH': { title: 'Mount Washington', captionJa: 'ホワイトマウンテンズ・ワシントン山' },
  'us-NM': { title: 'White Sands National Park', captionJa: 'ホワイトサンズ純白砂丘' },
  'us-MI': { title: 'Mackinac Island', captionJa: 'マキノー島と五大湖の絶景', fallbackTitles: ['Pictured Rocks National Lakeshore'] },
  'us-MN': { title: 'Split Rock Lighthouse', captionJa: 'スプリット・ロック灯台' },
  'us-WI': { title: "Devil's Lake State Park (Wisconsin)", captionJa: 'デビルズ・レイク州立公園の断崖' },
  'us-OH': { title: 'Rock and Roll Hall of Fame', captionJa: 'ロックの殿堂（クリーブランド）' },
  'us-IN': { title: 'Indiana Dunes National Park', captionJa: 'インディアナ・デューンズ国立公園', fallbackTitles: ['Indianapolis Motor Speedway'] },
  'us-KY': { title: 'Mammoth Cave National Park', captionJa: 'マンモス・ケーブ国立公園', fallbackTitles: ['Churchill Downs'] },
  'us-MO': { title: 'Gateway Arch', captionJa: 'セントルイス・ゲートウェイアーチ' },
  'us-NJ': { title: 'Cape May, New Jersey', captionJa: 'ケープ・メイのヴィクトリア街並み' },
  'us-CT': { title: 'Mystic Seaport', captionJa: 'ミスティック歴史港町' },
  'us-RI': { title: 'The Breakers', captionJa: 'ニューポートの海辺大邸宅群' },
  'us-MD': { title: 'Inner Harbor', captionJa: 'ボルチモア・インナーハーバー' },
  'us-DE': { title: 'Rehoboth Beach, Delaware', captionJa: 'レホボス・ビーチ' },
  'us-ID': { title: 'Sawtooth Range (Idaho)', captionJa: 'ソートゥース山脈と湖' },
  'us-SD': { title: 'Mount Rushmore', captionJa: 'マウント・ラシュモア' },
  'us-ND': { title: 'Theodore Roosevelt National Park', captionJa: 'セオドア・ルーズベルト国立公園' },
  'us-NE': { title: 'Scotts Bluff National Monument', captionJa: 'スコッツ・ブラフ大平原' },
  'us-KS': { title: 'Monument Rocks (Kansas)', captionJa: 'カンザス大草原＆モニュメント・ロックス', fallbackTitles: ['Tallgrass Prairie National Preserve'] },
  'us-OK': { title: 'Turner Falls', captionJa: 'ターナー・フォールズ＆ルート66（オクラホマ）', fallbackTitles: ['Wichita Mountains Wildlife Refuge'] },
  'us-AR': { title: 'Hot Springs National Park', captionJa: 'ホットスプリングス国立公園' },
  'us-AL': { title: 'Gulf Shores, Alabama', captionJa: 'ガルフ・ショアーズ＆アラバマ湾岸', fallbackTitles: ['Cheaha Mountain'] },
  'us-MS': { title: 'Gulf Islands National Seashore', captionJa: 'ミシシッピ湾岸と南部邸宅街', fallbackTitles: ['Vicksburg National Military Park'] },
  'us-IA': { title: 'Roseman Covered Bridge', captionJa: 'マディソン郡の屋根付き橋', fallbackTitles: ['Iowa State Capitol'] },
  'us-WV': { title: 'New River Gorge Bridge', captionJa: 'ニュー・リバー・ゴージ国立公園' },

  // === WORLD SPLIT SUB-REGIONS (87) ===
  // Australia (7)
  'au-nsw': { title: 'Sydney Opera House', captionJa: 'シドニー・オペラハウス＆ハーバー', fallbackTitles: ['Sydney Harbour Bridge'] },
  'au-vic': { title: 'The Twelve Apostles (Victoria)', captionJa: 'グレートオーシャンロードの12使徒', fallbackTitles: ['Flinders Street railway station'] },
  'au-qld': { title: 'Great Barrier Reef', captionJa: 'グレートバリアリーフ＆ハートリーフ', fallbackTitles: ['Whitehaven Beach'] },
  'au-nt': { title: 'Uluru', captionJa: 'ウルル（エアーズロック）のサンセット', fallbackTitles: ['Kata Tjuta'] },
  'au-wa': { title: 'Quokka', captionJa: 'ロットネスト島のクオッカ＆西豪州', fallbackTitles: ['Rottnest Island', 'The Pinnacles (Western Australia)'] },
  'au-sa': { title: 'Barossa Valley', captionJa: 'バロッサバレーの葡萄畑＆カンガルー島', fallbackTitles: ['Kangaroo Island', 'Adelaide'] },
  'au-tas': { title: 'Wineglass Bay', captionJa: 'フレシネ国立公園ワイングラスベイ', fallbackTitles: ['Cradle Mountain'] },
  // Vietnam (3)
  'vn-north': { title: 'Hạ Long Bay', captionJa: 'ハロン湾の奇岩＆クルーズ' },
  'vn-central': { title: 'Hoi An', captionJa: 'ホイアン旧市街のランタン夜景', fallbackTitles: ['Dragon Bridge (Da Nang)', 'Golden Bridge (Vietnam)'] },
  'vn-south': { title: 'Ben Thanh Market', captionJa: 'ホーチミン市街＆メコン川', fallbackTitles: ['Saigon Notre Dame Basilica', 'Mekong Delta'] },
  // China & HK/Macau (10)
  'cn-beijing': { title: 'Great Wall of China', captionJa: '万里の長城（北京）', fallbackTitles: ['Forbidden City'] },
  'cn-shanghai': { title: 'The Bund', captionJa: '上海・外灘＆浦東の高層夜景', fallbackTitles: ['West Lake'] },
  'cn-hk-macau': { title: 'Victoria Harbour', captionJa: 'ビクトリア・ハーバー夜景＆マカオ', fallbackTitles: ['Victoria Peak', 'Ruins of Saint Paul\'s'] },
  'cn-guangdong': { title: 'Li River (Guangxi)', captionJa: '桂林・漓江の山水絶景＆広州', fallbackTitles: ['Guilin', 'Canton Tower'] },
  'cn-sichuan': { title: 'Jiuzhaigou', captionJa: '九寨溝のエメラルド湖＆成都・張家界', fallbackTitles: ['Zhangjiajie National Forest Park', 'Giant panda'] },
  'cn-yunnan': { title: 'Old Town of Lijiang', captionJa: '麗江古城＆雲南の絶景', fallbackTitles: ['Jade Dragon Snow Mountain'] },
  'cn-xian': { title: 'Terracotta Army', captionJa: '西安・兵馬俑＆シルクロード敦煌', fallbackTitles: ['Crescent Lake (Dunhuang)'] },
  'cn-tibet': { title: 'Potala Palace', captionJa: 'チベット・ポタラ宮殿（ラサ）', fallbackTitles: ['Yamdrok Lake'] },
  'cn-xinjiang': { title: 'Karakul Lake (Xinjiang)', captionJa: 'パミール高原・カシュガル＆天山', fallbackTitles: ['Id Kah Mosque', 'Kanas Lake'] },
  'cn-northeast': { title: 'Harbin International Ice and Snow Sculpture Festival', captionJa: 'ハルビン氷祭り＆東北', fallbackTitles: ['Saint Sophia Cathedral, Harbin', 'Heaven Lake'] },
  // Japan (country 392 on World tab + 47 prefectures on Japan tab)
  '392': { title: 'Mount Fuji', captionJa: '富士山と日本（詳細は「日本」タブで47都道府県攻略！）', fallbackTitles: ['Sensō-ji', 'Kiyomizu-dera'] },
  'jp-hokkaido': { title: 'Otaru Canal', captionJa: '北海道・小樽運河', fallbackTitles: ['Sapporo', 'Mount Hakodate'] },
  'jp-aomori': { title: 'Hirosaki Castle', captionJa: '青森・弘前城', fallbackTitles: ['Oirase Gorge', 'Nebuta Matsuri'] },
  'jp-iwate': { title: 'Chūson-ji', captionJa: '岩手・中尊寺金色堂', fallbackTitles: ['Jōdogahama', 'Morioka'] },
  'jp-miyagi': { title: 'Matsushima', captionJa: '宮城・松島湾', fallbackTitles: ['Sendai Castle', 'Zao'] },
  'jp-akita': { title: 'Kakunodate', captionJa: '秋田・角館武家屋敷', fallbackTitles: ['Lake Tazawa', 'Akita'] },
  'jp-yamagata': { title: 'Ginzan Onsen', captionJa: '山形・銀山温泉', fallbackTitles: ['Yamadera', 'Dewasanzan'] },
  'jp-fukushima': { title: 'Tsuruga Castle', captionJa: '福島・会津若松城（鶴ヶ城）', fallbackTitles: ['Ōuchi-juku', 'Lake Inawashiro'] },
  'jp-ibaraki': { title: 'Kairaku-en', captionJa: '茨城・偕楽園', fallbackTitles: ['Hitachi Seaside Park', 'Fukuroda Falls'] },
  'jp-tochigi': { title: 'Nikkō Tōshō-gū', captionJa: '栃木・日光東照宮', fallbackTitles: ['Kegon Falls', 'Ashikaga Flower Park'] },
  'jp-gunma': { title: 'Kusatsu Onsen', captionJa: '群馬・草津温泉', fallbackTitles: ['Tomioka Silk Mill', 'Mount Haruna'] },
  'jp-saitama': { title: 'Kawagoe, Saitama', captionJa: '埼玉・小江戸川越', fallbackTitles: ['Chichibu', 'Nagatoro, Saitama'] },
  'jp-chiba': { title: 'Narita-san', captionJa: '千葉・成田山新勝寺', fallbackTitles: ['Sawara, Chiba', 'Chōshi'] },
  'jp-tokyo': { title: 'Sensō-ji', captionJa: '東京・浅草寺', fallbackTitles: ['Tokyo Tower', 'Shibuya Crossing'] },
  'jp-kanagawa': { title: 'Minato Mirai 21', captionJa: '神奈川・横浜みなとみらい', fallbackTitles: ['Kōtoku-in', 'Lake Ashi'] },
  'jp-niigata': { title: 'Sado Island', captionJa: '新潟・佐渡島', fallbackTitles: ['Kiyotsu Gorge', 'Niigata'] },
  'jp-toyama': { title: 'Tateyama Kurobe Alpine Route', captionJa: '富山・立山黒部アルペンルート', fallbackTitles: ['Kurobe Gorge', 'Toyama Castle'] },
  'jp-ishikawa': { title: 'Kenroku-en', captionJa: '石川・金沢 兼六園', fallbackTitles: ['Higashi Chaya District', 'Kanazawa Castle'] },
  'jp-fukui': { title: 'Tōjinbō', captionJa: '福井・東尋坊', fallbackTitles: ['Eihei-ji', 'Echizen Ōno Castle'] },
  'jp-yamanashi': { title: 'Mount Fuji', captionJa: '山梨・富士山＆河口湖', fallbackTitles: ['Lake Kawaguchi', 'Arakurayama Sengen Park'] },
  'jp-nagano': { title: 'Matsumoto Castle', captionJa: '長野・松本城', fallbackTitles: ['Kamikōchi', 'Zenko-ji'] },
  'jp-gifu': { title: 'Shirakawa-go', captionJa: '岐阜・白川郷合掌造り', fallbackTitles: ['Takayama, Gifu', 'Gero Onsen'] },
  'jp-shizuoka': { title: 'Miho no Matsubara', captionJa: '静岡・三保の松原と富士山', fallbackTitles: ['Shuzenji Onsen', 'Atami'] },
  'jp-aichi': { title: 'Nagoya Castle', captionJa: '愛知・名古屋城', fallbackTitles: ['Inuyama Castle', 'Atsuta Shrine'] },
  'jp-mie': { title: 'Ise Grand Shrine', captionJa: '三重・伊勢神宮', fallbackTitles: ['Meoto Iwa', 'Kumano Kodō'] },
  'jp-shiga': { title: 'Hikone Castle', captionJa: '滋賀・彦根城', fallbackTitles: ['Lake Biwa', 'Shirahige Shrine'] },
  'jp-kyoto': { title: 'Kiyomizu-dera', captionJa: '京都・清水寺', fallbackTitles: ['Fushimi Inari Taisha', 'Kinkaku-ji'] },
  'jp-osaka': { title: 'Osaka Castle', captionJa: '大阪・大阪城', fallbackTitles: ['Dōtonbori', 'Tsūtenkaku'] },
  'jp-hyogo': { title: 'Himeji Castle', captionJa: '兵庫・姫路城', fallbackTitles: ['Kinosaki Onsen', 'Kobe Harborland'] },
  'jp-nara': { title: 'Tōdai-ji', captionJa: '奈良・東大寺大仏殿', fallbackTitles: ['Nara Park', 'Kasuga-taisha'] },
  'jp-wakayama': { title: 'Nachi Falls', captionJa: '和歌山・那智の滝', fallbackTitles: ['Mount Kōya', 'Shirahama, Wakayama'] },
  'jp-tottori': { title: 'Tottori Sand Dunes', captionJa: '鳥取・鳥取砂丘', fallbackTitles: ['Daisen', 'Uradome Coast'] },
  'jp-shimane': { title: 'Izumo-taisha', captionJa: '島根・出雲大社', fallbackTitles: ['Matsue Castle', 'Iwami Ginzan Silver Mine'] },
  'jp-okayama': { title: 'Kurashiki Bikan Historical Quarter', captionJa: '岡山・倉敷美観地区', fallbackTitles: ['Kōraku-en', 'Okayama Castle'] },
  'jp-hiroshima': { title: 'Itsukushima Shrine', captionJa: '広島・宮島 厳島神社', fallbackTitles: ['Hiroshima Peace Memorial', 'Onomichi'] },
  'jp-yamaguchi': { title: 'Kintai Bridge', captionJa: '山口・岩国 錦帯橋', fallbackTitles: ['Tsunoshima Bridge', 'Akiyoshidai'] },
  'jp-tokushima': { title: 'Naruto whirlpools', captionJa: '徳島・鳴門の渦潮', fallbackTitles: ['Iya Valley', 'Kazurabashi'] },
  'jp-kagawa': { title: 'Ritsurin Garden', captionJa: '香川・栗林公園', fallbackTitles: ['Kotohira-gū', 'Shōdoshima'] },
  'jp-ehime': { title: 'Dōgo Onsen', captionJa: '愛媛・道後温泉本館', fallbackTitles: ['Matsuyama Castle', 'Shimanami Kaidō'] },
  'jp-kochi': { title: 'Kōchi Castle', captionJa: '高知・高知城', fallbackTitles: ['Katsurahama', 'Shimanto River'] },
  'jp-fukuoka': { title: 'Dazaifu Tenmangū', captionJa: '福岡・太宰府天満宮', fallbackTitles: ['Nakasu', 'Mojikō'] },
  'jp-saga': { title: 'Yoshinogari site', captionJa: '佐賀・吉野ヶ里遺跡', fallbackTitles: ['Yūtoku Inari Shrine', 'Karatsu Castle'] },
  'jp-nagasaki': { title: 'Glover Garden', captionJa: '長崎・グラバー園', fallbackTitles: ['Gunkanjima', 'Mount Inasa'] },
  'jp-kumamoto': { title: 'Kumamoto Castle', captionJa: '熊本・熊本城', fallbackTitles: ['Mount Aso', 'Kurokawa Onsen'] },
  'jp-oita': { title: 'Yufuin', captionJa: '大分・由布院温泉', fallbackTitles: ['Beppu', 'Hells of Beppu'] },
  'jp-miyazaki': { title: 'Takachiho Gorge', captionJa: '宮崎・高千穂峡', fallbackTitles: ['Aoshima, Miyazaki', 'Udo Shrine'] },
  'jp-kagoshima': { title: 'Sakurajima', captionJa: '鹿児島・桜島', fallbackTitles: ['Yakushima', 'Sengan-en'] },
  'jp-okinawa': { title: 'Kabira Bay', captionJa: '沖縄・石垣島 川平湾', fallbackTitles: ['Miyako-jima', 'Okinawa Churaumi Aquarium'] },
  // South Korea (3)
  'kr-seoul': { title: 'Gyeongbokgung', captionJa: 'ソウル・景福宮（韓国）', fallbackTitles: ['N Seoul Tower'] },
  'kr-busan': { title: 'Gamcheon Culture Village', captionJa: '釜山・甘川文化村＆海雲台', fallbackTitles: ['Haeundae Beach', 'Bulguksa'] },
  'kr-jeju': { title: 'Seongsan Ilchulbong', captionJa: '済州島・城山日出峰', fallbackTitles: ['Hallasan'] },
  // Taiwan (2)
  'tw-north': { title: 'Jiufen', captionJa: '九份＆台北・北台湾', fallbackTitles: ['Taipei 101'] },
  'tw-south': { title: 'Sun Moon Lake', captionJa: '日月潭＆台南・高雄（南台湾）', fallbackTitles: ['Dragon and Tiger Pagodas', 'Chihkan Tower'] },
  // Thailand (3)
  'th-north': { title: 'Wat Rong Khun', captionJa: 'チェンマイ＆チェンライ（北タイ）', fallbackTitles: ['Yi Peng', 'Wat Phra That Doi Suthep'] },
  'th-bangkok': { title: 'Wat Arun', captionJa: 'ワット・アルン＆バンコク・アユタヤ' },
  'th-south': { title: 'Phi Phi Islands', captionJa: 'ピピ島＆プーケット・クラビ', fallbackTitles: ['Railay Beach'] },
  // Indonesia (4)
  'id-bali': { title: 'Uluwatu Temple', captionJa: 'バリ島ウルワツ寺院＆ウブド', fallbackTitles: ['Nusa Penida'] },
  'id-java': { title: 'Borobudur', captionJa: 'ボロブドゥール遺跡＆ブロモ山', fallbackTitles: ['Mount Bromo'] },
  'id-sumatra': { title: 'Lake Toba', captionJa: 'トバ湖＆スマトラ島の熱帯雨林' },
  'id-eastern': { title: 'Raja Ampat Islands', captionJa: 'ラジャアンパット＆東インドネシア', fallbackTitles: ['Tana Toraja'] },
  // Malaysia (3)
  'my-kl': { title: 'Petronas Towers', captionJa: 'ペトロナスツインタワー＆マラッカ', fallbackTitles: ['Batu Caves'] },
  'my-penang': { title: 'George Town, Penang', captionJa: 'ペナン・ジョージタウン＆ランカウイ', fallbackTitles: ['Langkawi Sky Bridge'] },
  'my-borneo': { title: 'Mount Kinabalu', captionJa: 'コタキナバル＆ボルネオの海・森', fallbackTitles: ['Sipadan'] },
  // Philippines (3)
  'ph-luzon': { title: 'Banaue Rice Terraces', captionJa: 'バナウェ棚田＆マニラ・ビガン', fallbackTitles: ['Vigan', 'Intramuros'] },
  'ph-cebu': { title: 'Chocolate Hills', captionJa: 'ボホール・セブ＆ボラカイ島', fallbackTitles: ['Boracay', 'Kawasan Falls (Cebu)'] },
  'ph-palawan': { title: 'El Nido, Palawan', captionJa: 'エルニド＆コロン島のラグーン', fallbackTitles: ['Coron Island'] },
  // India (6)
  'in-delhi': { title: 'Taj Mahal', captionJa: 'タージ・マハル＆バラナシ（北インド）' },
  'in-rajasthan': { title: 'Hawa Mahal', captionJa: 'ジャイプル・風の宮殿＆青の街', fallbackTitles: ['Udaipur City Palace', 'Mehrangarh'] },
  'in-himalaya': { title: 'Pangong Tso', captionJa: 'ラダック・パンゴン湖＆黄金寺院', fallbackTitles: ['Harmandir Sahib'] },
  'in-west': { title: 'Ellora Caves', captionJa: 'エローラ石窟群＆ムンバイ・ゴア', fallbackTitles: ['Gateway of India'] },
  'in-south': { title: 'Kerala backwaters', captionJa: 'ケララの水郷＆ハンピ遺跡', fallbackTitles: ['Hampi'] },
  'in-east': { title: 'Darjeeling Himalayan Railway', captionJa: 'ダージリン鉄道＆コルカタ', fallbackTitles: ['Victoria Memorial, Kolkata'] },
  // New Zealand (2)
  'nz-north': { title: 'Hobbiton Movie Set', captionJa: 'ホビット村＆ロトルア（NZ北島）', fallbackTitles: ['Waitomo Glowworm Caves', 'Sky Tower (Auckland)'] },
  'nz-south': { title: 'Milford Sound', captionJa: 'ミルフォード・サウンド＆テカポ湖（NZ南島）', fallbackTitles: ['Church of the Good Shepherd, Lake Tekapo'] },
  // Canada (5)
  'ca-bc': { title: 'Stanley Park', captionJa: 'バンクーバー＆ビクトリア（BC州）', fallbackTitles: ['Butchart Gardens', 'Capilano Suspension Bridge'] },
  'ca-rockies': { title: 'Moraine Lake', captionJa: 'カナディアンロッキー・モレーン湖', fallbackTitles: ['Lake Louise (Alberta)'] },
  'ca-ontario': { title: 'Niagara Falls', captionJa: 'ナイアガラの滝＆トロント' },
  'ca-quebec': { title: 'Château Frontenac', captionJa: 'ケベック旧市街＆モントリオール', fallbackTitles: ['Green Gables'] },
  'ca-north': { title: 'Yellowknife', captionJa: 'イエローナイフのオーロラ＆極北', fallbackTitles: ['Great Slave Lake'] },
  // Mexico (4)
  'mx-cdmx': { title: 'Guanajuato', captionJa: 'グアナファト＆メキシコシティ', fallbackTitles: ['Teotihuacan'] },
  'mx-cancun': { title: 'Chichen Itza', captionJa: 'チチェン・イッツァ＆カンクン・セノーテ', fallbackTitles: ['Ik Kil'] },
  'mx-oaxaca': { title: 'Hierve el Agua', captionJa: 'イエルベ・エル・アグア＆オアハカ', fallbackTitles: ['Palenque'] },
  'mx-north': { title: 'Cabo San Lucas', captionJa: 'ロスカボス＆バハカリフォルニア', fallbackTitles: ['Copper Canyon'] },
  // Brazil (4)
  'br-rio': { title: 'Christ the Redeemer (statue)', captionJa: 'リオのキリスト像＆コパカバーナ' },
  'br-iguazu': { title: 'Iguazu Falls', captionJa: 'イグアスの滝（ブラジル側）' },
  'br-northeast': { title: 'Lençóis Maranhenses National Park', captionJa: 'レンソイス大砂丘＆サルヴァドール', fallbackTitles: ['Pelourinho, Salvador'] },
  'br-amazon': { title: 'Amazon River', captionJa: 'アマゾン川＆マナウス', fallbackTitles: ['Meeting of Waters'] },
  // Argentina (3)
  'ar-buenosaires': { title: 'Caminito', captionJa: 'ブエノスアイレス・カミニート＆タンゴ', fallbackTitles: ['El Ateneo Grand Splendid'] },
  'ar-andes': { title: 'Mendoza wine', captionJa: 'メンドーサ＆サルタ七色の丘', fallbackTitles: ['Cerro de los Siete Colores', 'Aconcagua'] },
  'ar-patagonia': { title: 'Perito Moreno Glacier', captionJa: 'ペリト・モレノ氷河＆フィッツロイ', fallbackTitles: ['Fitz Roy'] },
  // Peru (3)
  'pe-lima': { title: 'Huacachina', captionJa: 'リマ美食＆ナスカ・ワカチナ砂漠', fallbackTitles: ['Nazca Lines', 'Miraflores District, Lima'] },
  'pe-cusco': { title: 'Machu Picchu', captionJa: 'マチュピチュ＆クスコ・チチカカ湖' },
  'pe-amazon': { title: 'Iquitos', captionJa: 'ペルー・アマゾン（イキトス＆タンボパタ）', fallbackTitles: ['Tambopata National Reserve'] },
  // Chile (3)
  'cl-atacama': { title: 'Atacama Desert', captionJa: 'アタカマ砂漠＆アルティプラーノ塩湖', fallbackTitles: ['Valle de la Luna (Chile)'] },
  'cl-santiago': { title: 'Valparaíso', captionJa: 'バルパライソ＆サンティアゴ', fallbackTitles: ['Santiago'] },
  'cl-patagonia': { title: 'Torres del Paine National Park', captionJa: 'トレス・デル・パイネ国立公園' },
  // South Africa (3)
  'za-capetown': { title: 'Table Mountain', captionJa: 'ケープタウン・テーブルマウンテン＆喜望峰', fallbackTitles: ['Boulders Beach'] },
  'za-kruger': { title: 'Kruger National Park', captionJa: 'クルーガー国立公園のサファリ' },
  'za-durban': { title: 'Drakensberg', captionJa: 'ドラケンスバーグ山脈＆ダーバン', fallbackTitles: ['Amphitheatre (Drakensberg)'] },
  // Egypt (3)
  'eg-cairo': { title: 'Great Pyramid of Giza', captionJa: 'ギザの大ピラミッド＆カイロ' },
  'eg-luxor': { title: 'Abu Simbel', captionJa: 'アブ・シンベル大神殿＆ルクソール', fallbackTitles: ['Karnak'] },
  'eg-redsea': { title: 'Sharm El Sheikh', captionJa: '紅海リゾート＆シナイ半島', fallbackTitles: ['Mount Sinai', 'Ras Muhammad National Park'] },
  // Morocco (2)
  'ma-north': { title: 'Chefchaouen', captionJa: '青の街シャウエン＆フェズ' },
  'ma-south': { title: 'Jemaa el-Fnaa', captionJa: 'マラケシュ＆サハラ砂漠', fallbackTitles: ['Aït Benhaddou', 'Erg Chebbi'] },
  // Russia (3)
  'ru-west': { title: "Saint Basil's Cathedral", captionJa: '聖ワシリイ大聖堂（モスクワ＆サンクト）' },
  'ru-siberia': { title: 'Lake Baikal', captionJa: 'バイカル湖の青い氷（シベリア）', fallbackTitles: ['Olkhon Island'] },
  'ru-fareast': { title: 'Russky Bridge', captionJa: 'ウラジオストク＆カムチャツカ火山', fallbackTitles: ['Zolotoy Bridge', 'Klyuchevskaya Sopka'] },

  // === WORLD COUNTRIES & MICROSTATES (REMAINING 153) ===
  '702': { title: 'Marina Bay Sands', captionJa: 'マリーナベイ・サンズ（シンガポール）' },
  '116': { title: 'Angkor Wat', captionJa: 'アンコール・ワット（カンボジア）' },
  '144': { title: 'Sigiriya', captionJa: 'シーギリヤ・ロック（スリランカ）' },
  '462': { title: 'Malé', captionJa: 'モルディブのサンゴ礁と海', fallbackTitles: ['Baa Atoll'] },
  '524': { title: 'Boudhanath', captionJa: 'ヒマラヤ＆カトマンズ（ネパール）', fallbackTitles: ['Mount Everest'] },
  '860': { title: 'Registan', captionJa: 'サマルカンド・レギスタン広場（ウズベキスタン）' },
  '826': { title: 'Big Ben', captionJa: 'ビッグ・ベン（イギリス）' },
  '250': { title: 'Eiffel Tower', captionJa: 'エッフェル塔（フランス）' },
  '380': { title: 'Colosseum', captionJa: 'コロッセオ（イタリア）' },
  '724': { title: 'Sagrada Família', captionJa: 'サグラダ・ファミリア（スペイン）' },
  '276': { title: 'Neuschwanstein Castle', captionJa: 'ノイシュヴァンシュタイン城（ドイツ）' },
  '620': { title: 'Pena Palace', captionJa: 'シントラ・ペーナ宮殿（ポルトガル）' },
  '756': { title: 'Matterhorn', captionJa: 'マッターホルン（スイス）' },
  '040': { title: 'Hallstatt', captionJa: 'ハルシュタット（オーストリア）' },
  '528': { title: 'Kinderdijk', captionJa: 'キンデルダイクの風車（オランダ）' },
  '056': { title: 'Grand-Place', captionJa: 'グランプラス（ベルギー）' },
  '442': { title: 'Adolphe Bridge', captionJa: 'ルクセンブルク市街と峡谷' },
  '372': { title: 'Cliffs of Moher', captionJa: 'モハーの断崖（アイルランド）' },
  '203': { title: 'Charles Bridge', captionJa: 'プラハ・カレル橋（チェコ）' },
  '348': { title: 'Hungarian Parliament Building', captionJa: 'ブダペスト国会議事堂（ハンガリー）' },
  '616': { title: 'Main Square, Kraków', captionJa: 'クラクフ旧市街（ポーランド）' },
  '703': { title: 'Bratislava Castle', captionJa: 'ブラチスラヴァ城（スロバキア）' },
  '208': { title: 'Nyhavn', captionJa: 'ニューハウン（デンマーク）' },
  '752': { title: 'Gamla stan', captionJa: 'ガムラスタン（スウェーデン）' },
  '578': { title: 'Geirangerfjord', captionJa: 'ガイランゲルフィヨルド（ノルウェー）' },
  '246': { title: 'Senate Square, Helsinki', captionJa: 'ヘルシンキ大聖堂＆元老院広場（フィンランド）' },
  '352': { title: 'Kirkjufell', captionJa: 'キルキュフェットル山＆オーロラ（アイスランド）', fallbackTitles: ['Hallgrímskirkja'] },
  '300': { title: 'Oia, Greece', captionJa: 'サントリーニ島（ギリシャ）' },
  '191': { title: 'Plitvice Lakes National Park', captionJa: 'プリトヴィツェ湖群国立公園（クロアチア）' },
  '705': { title: 'Lake Bled', captionJa: 'ブレッド湖（スロベニア）' },
  '233': { title: 'Tallinn Old Town', captionJa: 'タリン旧市街（エストニア）' },
  '428': { title: 'Riga Old Town', captionJa: 'リガ歴史地区（ラトビア）', fallbackTitles: ['House of the Black Heads'] },
  '440': { title: 'Trakai Island Castle', captionJa: 'トラカイ島城（リトアニア）' },
  '642': { title: 'Bran Castle', captionJa: 'ブラン城（ルーマニア）' },
  '100': { title: 'Rila Monastery', captionJa: 'リラの僧院（ブルガリア）' },
  '470': { title: 'Valletta', captionJa: 'バレッタ（マルタ）' },
  '196': { title: 'Petra tou Romiou', captionJa: 'アフロディテの岩海岸（キプロス）' },
  '792': { title: 'Cappadocia', captionJa: 'カッパドキアの気球（トルコ）' },
  '068': { title: 'Salar de Uyuni', captionJa: 'ウユニ塩湖（ボリビア）' },
  '188': { title: 'Arenal Volcano', captionJa: 'アレナル火山＆熱帯雨林（コスタリカ）' },
  '192': { title: 'National Capitol of Cuba', captionJa: 'ハバナ旧市街＆エル・カピトリオ（キューバ）', fallbackTitles: ['Malecón, Havana'] },
  '242': { title: 'Mamanuca Islands', captionJa: 'ママヌザ諸島の海（フィジー）', fallbackTitles: ['Yasawa Islands'] },
  '784': { title: 'Burj Khalifa', captionJa: 'ブルジュ・ハリファ（ドバイ）' },
  '400': { title: 'Petra', captionJa: 'ペトラ遺跡（ヨルダン）' },
  '404': { title: 'Maasai Mara', captionJa: 'マサイマラ国立保護区（ケニア）' },
  '834': { title: 'Mount Kilimanjaro', captionJa: 'キリマンジャロ（タンザニア）' },
  '516': { title: 'Deadvlei', captionJa: 'ナミブ砂漠デッドフレイ（ナミビア）' },
  '450': { title: 'Avenue of the Baobabs', captionJa: 'バオバブの並木道（マダガスカル）' },
  '788': { title: 'Sidi Bou Said', captionJa: 'シディ・ブ・サイド（チュニジア）' },
  '634': { title: 'Museum of Islamic Art, Doha', captionJa: 'ドーハ・イスラム美術館（カタール）' },
  '512': { title: 'Sultan Qaboos Grand Mosque', captionJa: 'スルタン・カブース・グランド・モスク（オマーン）' },
  '004': { title: 'Band-e Amir National Park', captionJa: 'バンデ・アミールの青い湖（アフガニスタン）' },
  '050': { title: 'Sixty Dome Mosque', captionJa: 'バゲルハットの歴史モスク（バングラデシュ）', fallbackTitles: ['Sundarbans'] },
  '064': { title: 'Paro Taktsang', captionJa: 'タクツァン僧院（ブータン）' },
  '096': { title: 'Sultan Omar Ali Saifuddien Mosque', captionJa: 'オマル・アリ・サイフディーン・モスク（ブルネイ）' },
  '104': { title: 'Bagan', captionJa: 'バガン遺跡群（ミャンマー）' },
  '398': { title: 'Kaindy Lake', captionJa: 'アルマトイ＆カインディ湖（カザフスタン）', fallbackTitles: ['Bayterek'] },
  '408': { title: 'Paektu Mountain', captionJa: '白頭山（北朝鮮）' },
  '417': { title: 'Issyk-Kul', captionJa: 'イシククル湖と天山山脈（キルギス）' },
  '418': { title: 'Kuang Si Falls', captionJa: 'ルアンパバーン・クアンシーの滝（ラオス）' },
  '496': { title: 'Gobi Desert', captionJa: 'モンゴル大草原とゴビ（モンゴル）', fallbackTitles: ['Terelj National Park'] },
  '586': { title: 'Hunza Valley', captionJa: 'フンザ渓谷＆カラコルム（パキスタン）', fallbackTitles: ['Badshahi Mosque'] },
  '626': { title: 'Cristo Rei of Dili', captionJa: 'ディリの海とクリスト・レイ（東ティモール）', fallbackTitles: ['Atauro Island'] },
  '762': { title: 'Pamir Mountains', captionJa: 'パミール高原（タジキスタン）', fallbackTitles: ['Iskanderkul'] },
  '795': { title: 'Darvaza gas crater', captionJa: '地獄の門（トルクメニスタン）' },
  '008': { title: 'Berat', captionJa: 'ベラト・千の窓の街（アルバニア）' },
  '031': { title: 'Maiden Tower (Baku)', captionJa: 'バクー旧市街＆乙女の塔（アゼルバイジャン）', fallbackTitles: ['Flame Towers'] },
  '051': { title: 'Khor Virap', captionJa: 'ホル・ヴィラップ修道院＆アララト山（アルメニア）' },
  '070': { title: 'Stari Most', captionJa: 'モスタル・スタリ・モスト（ボスニア・ヘルツェゴビナ）' },
  '112': { title: 'Mir Castle Complex', captionJa: 'ミール城（ベラルーシ）' },
  '268': { title: 'Gergeti Trinity Church', captionJa: 'ゲルゲティ三位一体教会＆コーカサス（ジョージア）' },
  '498': { title: 'Orheiul Vechi', captionJa: 'オルヘイ・ヴェキ修道院（モルドバ）' },
  '499': { title: 'Bay of Kotor', captionJa: 'コトル湾（モンテネグロ）' },
  '688': { title: 'Belgrade Fortress', captionJa: 'ベオグラード要塞＆ドナウ川（セルビア）' },
  '804': { title: 'Saint Sophia Cathedral, Kyiv', captionJa: 'キーウ・聖ソフィア大聖堂（ウクライナ）' },
  '807': { title: 'Church of St. John at Kaneo', captionJa: 'オフリド湖と聖ヨハネ教会（北マケドニア）' },
  '044': { title: 'Exuma', captionJa: 'エグズーマ諸島のエメラルド海（バハマ）', fallbackTitles: ['Nassau, Bahamas'] },
  '084': { title: 'Great Blue Hole', captionJa: 'グレート・ブルー・ホール（ベリーズ）' },
  '214': { title: 'Punta Cana', captionJa: 'プンタ・カナのカリブ海（ドミニカ共和国）', fallbackTitles: ['Zona Colonial (Santo Domingo)'] },
  '222': { title: 'Santa Ana Volcano', captionJa: 'サンタアナ火山湖（エルサルバドル）', fallbackTitles: ['Lake Coatepeque'] },
  '304': { title: 'Ilulissat Icefjord', captionJa: 'イルリサット氷河フィヨルド（グリーンランド）' },
  '320': { title: 'Tikal', captionJa: 'ティカル遺跡（グアテマラ）' },
  '332': { title: 'Citadelle Laferrière', captionJa: 'シタデル・ラフェリエール要塞（ハイチ）' },
  '340': { title: 'Copán', captionJa: 'コパン・マヤ遺跡（ホンジュラス）', fallbackTitles: ['Roatán'] },
  '388': { title: 'Blue Mountains (Jamaica)', captionJa: 'ネグリル＆ブルーマウンテンズ（ジャマイカ）', fallbackTitles: ["Dunn's River Falls"] },
  '558': { title: 'Granada, Nicaragua', captionJa: 'グラナダ旧市街＆双子火山（ニカラグア）', fallbackTitles: ['León Cathedral, Nicaragua'] },
  '591': { title: 'Casco Viejo, Panama', captionJa: 'カスコ・ビエホ歴史地区＆パナマ運河（パナマ）', fallbackTitles: ['San Blas Islands'] },
  '630': { title: 'Castillo San Felipe del Morro', captionJa: 'オールド・サンフアン要塞（プエルトリコ）' },
  '780': { title: 'Pigeon Point, Tobago', captionJa: 'トバゴ島の熱帯ビーチ（トリニダード・トバゴ）', fallbackTitles: ['Pitch Lake'] },
  '170': { title: 'Cartagena, Colombia', captionJa: 'カルタヘナ旧市街の彩り（コロンビア）' },
  '218': { title: 'Galápagos Islands', captionJa: 'ガラパゴス諸島（エクアドル）' },
  '238': { title: 'Stanley, Falkland Islands', captionJa: 'ペンギン海岸＆ポートスタンリー（フォークランド）', fallbackTitles: ['King penguin'] },
  '328': { title: 'Kaieteur Falls', captionJa: 'カイエトゥール大瀑布（ガイアナ）' },
  '600': { title: 'Jesuit Missions of La Santísima Trinidad de Paraná', captionJa: 'トリニダー伝道所遺跡（パラグアイ）', fallbackTitles: ['Itaipu Dam'] },
  '740': { title: 'Historic Inner City of Paramaribo', captionJa: 'パラマリボ歴史市街（スリナム）', fallbackTitles: ['Paramaribo'] },
  '858': { title: 'Colonia del Sacramento', captionJa: 'コロニア・デル・サクラメント（ウルグアイ）', fallbackTitles: ['Punta del Este'] },
  '862': { title: 'Angel Falls', captionJa: 'エンジェル・フォール（ベネズエラ）' },
  '090': { title: 'Marovo Lagoon', captionJa: 'マロボ礁湖（ソロモン諸島）', fallbackTitles: ['Rennell Island'] },
  '260': { title: 'Kerguelen Islands', captionJa: 'ケルゲレン諸島の氷河と自然', fallbackTitles: ['King penguin'] },
  '540': { title: 'Isle of Pines (New Caledonia)', captionJa: 'イル・デ・パン（ニューカレドニア）' },
  '548': { title: 'Mount Yasur', captionJa: 'ヤスール活火山（バヌアツ）' },
  '598': { title: 'Mount Wilhelm', captionJa: 'ウィルヘルム山＆珊瑚礁（パプアニューギニア）', fallbackTitles: ['Rabaul'] },
  '275': { title: 'Dome of the Rock', captionJa: 'エルサレム＆ベツレヘム（パレスチナ）', fallbackTitles: ['Church of the Nativity'] },
  '364': { title: 'Naqsh-e Jahan Square', captionJa: 'イスファハーン・イマーム広場（イラン）' },
  '368': { title: 'Great Ziggurat of Ur', captionJa: 'ウルのジッグラト（イラク）', fallbackTitles: ['Babylon'] },
  '376': { title: 'Old City (Jerusalem)', captionJa: 'エルサレム旧市街＆死海（イスラエル）' },
  '414': { title: 'Kuwait Towers', captionJa: 'クウェート・タワー' },
  '422': { title: 'Baalbek', captionJa: 'バールベック神殿遺跡（レバノン）', fallbackTitles: ['Jeita Grotto'] },
  '682': { title: 'Hegra (Mada\'in Salih)', captionJa: 'アル・ウラー＆ヘグラ遺跡（サウジアラビア）', fallbackTitles: ['Kingdom Centre'] },
  '760': { title: 'Palmyra', captionJa: 'パルミラ遺跡（シリア）', fallbackTitles: ['Krak des Chevaliers'] },
  '887': { title: 'Old City of Sanaa', captionJa: 'サナア旧市街＆ソコトラ島（イエメン）', fallbackTitles: ['Socotra'] },
  '012': { title: 'Casbah of Algiers', captionJa: 'アルジェのカスバ＆サハラ（アルジェリア）', fallbackTitles: ['Tassili n\'Ajjer'] },
  '024': { title: 'Kalandula Falls', captionJa: 'カランドゥラの滝（アンゴラ）', fallbackTitles: ['Serra da Leba'] },
  '072': { title: 'Okavango Delta', captionJa: 'オカバンゴ・デルタ（ボツワナ）' },
  '108': { title: 'Lake Tanganyika', captionJa: 'タンガニーカ湖の絶景（ブルンジ）', fallbackTitles: ['Kibira National Park'] },
  '120': { title: 'Waza National Park', captionJa: 'ワザ国立公園＆サバンナ（カメルーン）', fallbackTitles: ['Mount Cameroon'] },
  '140': { title: 'Dzanga-Sangha Special Reserve', captionJa: 'ザンガ・サンガの熱帯林（中央アフリカ）' },
  '148': { title: 'Lakes of Ounianga', captionJa: 'ウニアンガ湖群のオアシス（チャド）', fallbackTitles: ['Ennedi Plateau'] },
  '178': { title: 'Odzala-Kokoua National Park', captionJa: 'オザラ国立公園の熱帯森（コンゴ共和国）', fallbackTitles: ['Congo River'] },
  '180': { title: 'Virunga National Park', captionJa: 'ヴィルンガ国立公園（コンゴ民主共和国）', fallbackTitles: ['Mount Nyiragongo'] },
  '204': { title: 'Ganvié', captionJa: 'ガンヴィエ水上集落（ベナン）' },
  '226': { title: 'Malabo', captionJa: 'ビオコ島＆マラボ（赤道ギニア）', fallbackTitles: ['Pico Basilé'] },
  '231': { title: 'Rock-Hewn Churches, Lalibela', captionJa: 'ラリベラの岩窟教会群（エチオピア）' },
  '232': { title: 'Asmara', captionJa: 'アスマラ近代建築群（エリトリア）' },
  '262': { title: 'Lake Assal (Djibouti)', captionJa: 'アッサル湖の塩湖絶景（ジブチ）' },
  '266': { title: 'Ivindo National Park', captionJa: 'イヴィンド国立公園の滝（ガボン）', fallbackTitles: ['Loango National Park'] },
  '270': { title: 'Abuko Nature Reserve', captionJa: 'ガンビアの自然と野生動物（ガンビア）', fallbackTitles: ['Kunta Kinteh Island'] },
  '288': { title: 'Cape Coast Castle', captionJa: 'ケープ・コースト城＆海岸（ガーナ）', fallbackTitles: ['Kakum National Park'] },
  '324': { title: 'Fouta Djallon', captionJa: 'フータ・ジャロン高原の滝（ギニア）', fallbackTitles: ['Mount Nimba Strict Nature Reserve'] },
  '384': { title: 'Basilica of Our Lady of Peace', captionJa: 'ヤムスクロの大聖堂（コートジボワール）' },
  '426': { title: 'Maletsunyane Falls', captionJa: 'マレツニャーネの滝＆ドラケンスバーグ（レソト）' },
  '430': { title: 'Sapo National Park', captionJa: 'リベリア大西洋海岸と熱帯林（リベリア）', fallbackTitles: ['Robertsport'] },
  '434': { title: 'Leptis Magna', captionJa: 'レプティス・マグナ古代ローマ遺跡（リビア）' },
  '454': { title: 'Lake Malawi', captionJa: 'マラウイ湖の透き通る湖水' },
  '466': { title: 'Great Mosque of Djenné', captionJa: 'ジェンネの泥の大モスク（マリ）' },
  '478': { title: 'Richat Structure', captionJa: 'サハラの目・リシャット構造（モーリタニア）', fallbackTitles: ['Chinguetti'] },
  '508': { title: 'Bazaruto Archipelago', captionJa: 'バザルト諸島の青い海（モザンビーク）', fallbackTitles: ['Island of Mozambique'] },
  '562': { title: 'Aïr Mountains', captionJa: 'アイル山地とテネレ砂漠（ニジェール）', fallbackTitles: ['Agadez'] },
  '566': { title: 'Zuma Rock', captionJa: 'ズマ・ロック（ナイジェリア）' },
  '624': { title: 'Bijagós Islands', captionJa: 'ビジャゴ諸島の秘境海（ギニアビサウ）' },
  '646': { title: 'Mount Karisimbi', captionJa: 'カリシンビ山＆千の丘（ルワンダ）', fallbackTitles: ['Kigali'] },
  '686': { title: 'Lake Retba', captionJa: 'ピンクの湖・ラックローズ（セネガル）', fallbackTitles: ['Gorée'] },
  '694': { title: 'Banana Islands', captionJa: 'バナナ諸島＆フリータウン海岸（シエラレオネ）', fallbackTitles: ['Freetown'] },
  '706': { title: 'Laas Geel', captionJa: 'ラース・ゲール古代壁画（ソマリア）' },
  '716': { title: 'Victoria Falls', captionJa: 'ヴィクトリアの滝（ジンバブエ）' },
  '728': { title: 'Sudd', captionJa: '白ナイルの大湿地スッド（南スーダン）', fallbackTitles: ['Boma National Park'] },
  '729': { title: 'Pyramids of Meroë', captionJa: 'メロエのピラミッド群（スーダン）' },
  '732': { title: 'Dakhla, Western Sahara', captionJa: '大西洋とサハラ砂漠のラグーン（西サハラ）' },
  '748': { title: 'Sibebe Rock', captionJa: 'シベベ・ロックの一枚岩（エスワティニ）', fallbackTitles: ['Mlilwane Wildlife Sanctuary'] },
  '768': { title: 'Koutammakou', captionJa: 'クタマクの伝統土壁集落（トーゴ）' },
  '800': { title: 'Murchison Falls National Park', captionJa: 'マーチソン・フォールズ国立公園（ウガンダ）', fallbackTitles: ['Bwindi Impenetrable National Park'] },
  '854': { title: 'Sindou Peaks', captionJa: 'シンドゥの奇岩峰群（ブルキナファソ）', fallbackTitles: ['Ruins of Loropéni'] },
  '894': { title: 'South Luangwa National Park', captionJa: 'サウス・ルアングワ＆ヴィクトリアの滝（ザンビア）', fallbackTitles: ['Victoria Falls'] },
};

const missing = EXPECTED_IDS.filter((id) => !PHOTO_SPECS[id]);
if (missing.length > 0) {
  console.error('MISSING PHOTO SPECS for IDs:', missing);
  process.exit(1);
}
console.log(`All ${EXPECTED_IDS.length} expected IDs have curated landmark photo specs!`);

const REJECT_URL_RX = /(\.svg(\/|\\?|$)|\.gif(\?|$))/i;
const REJECT_NAME_RX =
  /(flag_of|coat_of_arms|emblem_of|seal_of|locator|location_map|orthographic|blank_map|map_of|_map\.|shield_of|arms_of|logo|insignia|symbol_)/i;

function isValidThumb(thumb) {
  if (!thumb || !thumb.source) return false;
  if (thumb.width < 300 || thumb.height < 180) return false;
  if (REJECT_URL_RX.test(thumb.source)) return false;
  if (REJECT_NAME_RX.test(thumb.source)) return false;
  return true;
}

async function fetchBatch(titles) {
  const params = new URLSearchParams({
    action: 'query',
    titles: titles.join('|'),
    prop: 'pageimages|info',
    inprop: 'url',
    pithumbsize: '960',
    piprop: 'thumbnail',
    redirects: '1',
    format: 'json',
  });
  const url = `https://en.wikipedia.org/w/api.php?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'VoyageAtlas/1.0 (https://koheinojiri0704-design.github.io/voyage-atlas-k7m4x9p2/)',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching Wikipedia batch`);
  }
  return res.json();
}

function resolveMapping(data, inputTitle) {
  const q = data.query || {};
  const normMap = new Map((q.normalized || []).map((n) => [n.from, n.to]));
  const redirMap = new Map((q.redirects || []).map((r) => [r.from, r.to]));

  let cur = inputTitle;
  const seen = new Set();
  while (!seen.has(cur)) {
    seen.add(cur);
    if (normMap.has(cur)) cur = normMap.get(cur);
    else if (redirMap.has(cur)) cur = redirMap.get(cur);
    else break;
  }

  const pages = Object.values(q.pages || {});
  return pages.find((p) => p.title === cur) || null;
}

async function resolveTitles(titles) {
  const results = new Map();
  const unique = [...new Set(titles)];
  for (let i = 0; i < unique.length; i += 40) {
    const slice = unique.slice(i, i + 40);
    const data = await fetchBatch(slice);
    for (const t of slice) {
      results.set(t, resolveMapping(data, t));
    }
    if (i + 40 < unique.length) {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  return results;
}

async function main() {
  const primaryTitles = EXPECTED_IDS.map((id) => PHOTO_SPECS[id].title);
  console.log(`Fetching primary thumbnails for ${primaryTitles.length} destinations...`);
  const primaryMap = await resolveTitles(primaryTitles);

  const fallbackRequests = [];
  for (const id of EXPECTED_IDS) {
    const spec = PHOTO_SPECS[id];
    const page = primaryMap.get(spec.title);
    if (!page || !isValidThumb(page.thumbnail)) {
      if (spec.fallbackTitles && spec.fallbackTitles.length > 0) {
        fallbackRequests.push(...spec.fallbackTitles);
      }
    }
  }

  let fallbackMap = new Map();
  if (fallbackRequests.length > 0) {
    console.log(`Fetching ${fallbackRequests.length} fallback titles...`);
    fallbackMap = await resolveTitles(fallbackRequests);
  }

  const out = {};
  const failed = [];
  for (const id of EXPECTED_IDS) {
    const spec = PHOTO_SPECS[id];
    let page = primaryMap.get(spec.title);
    let usedTitle = spec.title;

    if (!page || !isValidThumb(page.thumbnail)) {
      page = null;
      for (const fb of spec.fallbackTitles || []) {
        const cand = fallbackMap.get(fb);
        if (cand && isValidThumb(cand.thumbnail)) {
          page = cand;
          usedTitle = fb;
          break;
        }
      }
    }

    if (!page || !isValidThumb(page.thumbnail)) {
      const origPage = primaryMap.get(spec.title);
      failed.push({
        id,
        title: spec.title,
        reason: origPage?.thumbnail ? `rejected: ${origPage.thumbnail.source} (${origPage.thumbnail.width}x${origPage.thumbnail.height})` : 'missing pageimage',
      });
      continue;
    }

    const th = page.thumbnail;
    out[id] = {
      url: th.source,
      caption: spec.captionJa,
      wiki: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(usedTitle.replace(/ /g, '_'))}`,
      ...(th.height > th.width * 1.15 ? { portrait: true } : {}),
    };
  }

  console.log(`Resolved ${Object.keys(out).length} / ${EXPECTED_IDS.length} valid landmark photos.`);
  if (failed.length > 0) {
    console.error(`FAILED (${failed.length}):`);
    for (const f of failed) {
      console.error(`  ${f.id} [${f.title}]: ${f.reason}`);
    }
    process.exit(1);
  }

  const outPath = path.join(ROOT, 'src/data/placePhotos.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${outPath} (${Object.keys(out).length} entries).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
