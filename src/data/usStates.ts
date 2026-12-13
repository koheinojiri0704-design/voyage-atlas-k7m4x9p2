import { IconKey, WorldCountryMeta } from './types';

interface RawUsState {
  id: string;
  nameJa: string; // without 'アメリカ・' for shortNameJa
  nameEn: string;
  icon: IconKey;
  costTier: WorldCountryMeta['costTier'];
  difficulty: WorldCountryMeta['difficulty'];
  spot: string;
  climate: string;
  bestSeason: string;
}

const RAW_US_STATES: RawUsState[] = [
  { id: 'us-NY', nameJa: 'ニューヨーク州', nameEn: 'New York', icon: 'liberty', costTier: '¥¥¥¥¥', difficulty: 1, spot: '自由の女神とタイムズスクエアの夜景、ブロードウェイ、セントラルパークの散歩にブルックリン橋＆ナイアガラの滝まで', climate: '四季明瞭（春秋快適、冬は極寒＆クリスマスイルミネーション）', bestSeason: '4月〜6月・9月〜10月・12月' },
  { id: 'us-CA', nameJa: 'カリフォルニア州', nameEn: 'California', icon: 'bridge', costTier: '¥¥¥¥¥', difficulty: 1, spot: 'サンフランシスコのゴールデンゲートブリッジ、ヨセミテ国立公園の大瀑布、LA・ハリウッド＆海岸線ドライブ', climate: '地中海性で年間300日晴天！朝晩涼しく快適', bestSeason: '4月〜10月' },
  { id: 'us-HI', nameJa: 'ハワイ州', nameEn: 'Hawaii', icon: 'beach', costTier: '¥¥¥¥¥', difficulty: 1, spot: 'ワイキキビーチの夕陽、ダイヤモンドヘッド、カウアイ島の断崖とハワイ島の満天星空＆キラウエア火山', climate: '常夏の貿易風（年間25〜30℃で湿気少なく極楽）', bestSeason: '4月〜10月（冬はザトウクジラ観測）' },
  { id: 'us-FL', nameJa: 'フロリダ州', nameEn: 'Florida', icon: 'beach', costTier: '¥¥¥¥', difficulty: 1, spot: 'オーランドの巨大テーマパーク天国、マイアミのアールデコ海岸、エメラルド色の海を走るキーウェスト海上道路', climate: '亜熱帯〜熱帯（11〜4月が乾季で快適）', bestSeason: '11月〜4月' },
  { id: 'us-AZ', nameJa: 'アリゾナ州', nameEn: 'Arizona', icon: 'canyon', costTier: '¥¥¥¥', difficulty: 2, spot: '地球の記憶「グランドキャニオン」、奇跡の光の砂岩アンテロープキャニオン、赤い岩山のパワースポット・セドナ', climate: '砂漠高原（春・秋が爽やかで日中22〜28℃）', bestSeason: '3月〜5月・9月〜11月' },
  { id: 'us-UT', nameJa: 'ユタ州', nameEn: 'Utah', icon: 'canyon', costTier: '¥¥¥¥', difficulty: 2, spot: 'モニュメントバレーの朝日、ザイオン＆ブライスキャニオン、アーチーズ国立公園の5大絶景ロードトリップ', climate: '乾燥高原気候（春・秋が最高、冬は雪の赤岩も神秘的）', bestSeason: '4月〜6月・9月〜10月' },
  { id: 'us-NV', nameJa: 'ネバダ州', nameEn: 'Nevada', icon: 'canyon', costTier: '¥¥¥¥', difficulty: 1, spot: '眠らない光の街ラスベガスの超豪華ショーと、エメラルド色のタホ湖＆グランドサークルへの玄関口', climate: '砂漠性（年間晴天300日、夏は40℃超、春秋冬は快適）', bestSeason: '3月〜5月・10月〜11月' },
  { id: 'us-AK', nameJa: 'アラスカ州', nameEn: 'Alaska', icon: 'aurora', costTier: '¥¥¥¥¥', difficulty: 4, spot: 'フェアバンクスの頭上で踊るオーロラ、北米最高峰デナリの野生動物、蒼き氷河クルーズと極北の大自然', climate: '亜寒帯（夏白夜＆氷河、冬-20℃でオーロラ極上）', bestSeason: '6月〜8月（氷河）・2月〜3月（オーロラ）' },
  { id: 'us-WA', nameJa: 'ワシントン州', nameEn: 'Washington', icon: 'mountain', costTier: '¥¥¥¥', difficulty: 1, spot: 'エメラルドシティ・シアトルのパイクプレイス市場とスタバ1号店、マウントレーニアの氷河＆オリンピック苔の森', climate: '夏7〜9月はカラッと晴れ渡り別天地', bestSeason: '7月〜9月' },
  { id: 'us-OR', nameJa: 'オレゴン州', nameEn: 'Oregon', icon: 'park', costTier: '¥¥¥¥', difficulty: 2, spot: '宝石のように蒼いクレーターレイク国立公園と、消費税ゼロ＆クラフトビール・珈琲天国のポートランド', climate: '夏は爽やか晴天、秋は森の紅葉が鮮やか', bestSeason: '6月〜9月' },
  { id: 'us-CO', nameJa: 'コロラド州', nameEn: 'Colorado', icon: 'mountain', costTier: '¥¥¥¥', difficulty: 2, spot: '4000m級ロッキー山脈の雄大な山岳ドライブ、アスペンの黄金の秋、アースカラー岩のレッドロックス野外劇場', climate: '高地乾燥気候（晴天率抜群で夏も爽やか）', bestSeason: '6月〜10月（9月末の黄葉アスペンは神々しい）' },
  { id: 'us-WY', nameJa: 'ワイオミング州', nameEn: 'Wyoming', icon: 'thermal', costTier: '¥¥¥¥', difficulty: 3, spot: '地球最初の国立公園「イエローストーン」の七色の大間欠泉とグランドティトンの鋭鋒＆野生バイソン', climate: '高山気候（6〜9月が開園フルシーズンで快適）', bestSeason: '6月〜9月' },
  { id: 'us-MT', nameJa: 'モンタナ州', nameEn: 'Montana', icon: 'mountain', costTier: '¥¥¥¥', difficulty: 3, spot: '「大陸の冠」グレイシャー国立公園の氷河ロードと、ビッグスカイの果てしない満天の星空', climate: '夏7〜9月が短い山岳ベストシーズン', bestSeason: '7月〜9月' },
  { id: 'us-MA', nameJa: 'マサチューセッツ州', nameEn: 'Massachusetts', icon: 'cathedral', costTier: '¥¥¥¥¥', difficulty: 1, spot: '赤レンガの古都ボストン、ハーバード＆MITの知性、独立の歴史フリーダムトレイルと秋のカエデ紅葉', climate: '四季明瞭（特に10月のニューイングランド紅葉が最高）', bestSeason: '5月〜6月・9月〜10月' },
  { id: 'us-DC', nameJa: 'ワシントンD.C.', nameEn: 'District of Columbia', icon: 'museum', costTier: '¥¥¥¥', difficulty: 1, spot: 'すべて無料のスミソニアン博物館群、ホワイトハウス、リンカーン記念堂とポトマック河畔を埋める春の桜並木', climate: '4月初旬の桜祭りと秋が気候ベスト', bestSeason: '3月下旬〜5月・10月' },
  { id: 'us-IL', nameJa: 'イリノイ州', nameEn: 'Illinois', icon: 'bridge', costTier: '¥¥¥¥', difficulty: 1, spot: '摩天楼建築クルーズが圧巻の「風の街」シカゴ、巨大な鏡豆クラウドゲートとルート66の起点', climate: '夏6〜9月はミシガン湖畔が最高、冬は極寒', bestSeason: '5月〜9月' },
  { id: 'us-LA', nameJa: 'ルイジアナ州', nameEn: 'Louisiana', icon: 'music', costTier: '¥¥¥¥', difficulty: 2, spot: '街中からジャズ生演奏が溢れるニューオーリンズのフレンチクォーター、熱々ベニエとガンボ＆ミシシッピ蒸気船', climate: '温暖亜熱帯（春2〜5月・秋10〜11月が最高）', bestSeason: '2月〜5月・10月〜11月' },
  { id: 'us-TN', nameJa: 'テネシー州', nameEn: 'Tennessee', icon: 'music', costTier: '¥¥¥', difficulty: 2, spot: 'カントリー音楽の聖地ナッシュビル、ブルースとエルヴィスのメンフィス、霧煙るグレートスモーキー山脈', climate: '春・秋が温暖でライブ＆ドライブ日和', bestSeason: '4月〜6月・9月〜10月' },
  { id: 'us-TX', nameJa: 'テキサス州', nameEn: 'Texas', icon: 'compass', costTier: '¥¥¥¥', difficulty: 2, spot: '音楽＆BBQの都オースティン、ヒューストンNASA宇宙センター、歴史のアラモ砦＆ビッグベンドの星空', climate: '春3〜5月・秋10〜11月が快適（夏は猛暑）', bestSeason: '3月〜5月・10月〜11月' },
  { id: 'us-PA', nameJa: 'ペンシルベニア州', nameEn: 'Pennsylvania', icon: 'museum', costTier: '¥¥¥¥', difficulty: 1, spot: '米国建国の街フィラデルフィアの自由の鐘、ロッキー階段＆ランカスターの馬車文化、名作落水荘建築', climate: '春秋快適・秋は紅葉が見事', bestSeason: '4月〜6月・9月〜10月' },
  { id: 'us-GA', nameJa: 'ジョージア州', nameEn: 'Georgia', icon: 'park', costTier: '¥¥¥¥', difficulty: 2, spot: 'コカ・コーラ博物館のアトランタと、スペイン苔が垂れ下がる美しい歴史公園の街サバンナ', climate: '3〜5月と10〜11月が爽やか', bestSeason: '3月〜5月・10月〜11月' },
  { id: 'us-VA', nameJa: 'バージニア州', nameEn: 'Virginia', icon: 'park', costTier: '¥¥¥¥', difficulty: 2, spot: 'シェナンドー国立公園の天空ドライブと歴史都市ウィリアムズバーグ＆ブルーリッジ山脈', climate: '春の新緑と10月の紅葉が絶品', bestSeason: '4月〜5月・10月' },
  { id: 'us-NC', nameJa: 'ノースカロライナ州', nameEn: 'North Carolina', icon: 'mountain', costTier: '¥¥¥', difficulty: 2, spot: 'ブルーリッジ・パークウェイの雲海ドライブと大西洋の砂丘アウターバンクス＆ライト兄弟の地', climate: '春〜秋快適', bestSeason: '5月〜10月' },
  { id: 'us-SC', nameJa: 'サウスカロライナ州', nameEn: 'South Carolina', icon: 'beach', costTier: '¥¥¥', difficulty: 2, spot: '馬車が走るカラフルでエレガントな南部古都チャールストンとヤシ並木のヒルトンヘッド', climate: '温暖で春3〜5月・秋10〜11月が最高', bestSeason: '3月〜5月・10月' },
  { id: 'us-ME', nameJa: 'メイン州', nameEn: 'Maine', icon: 'beach', costTier: '¥¥¥¥', difficulty: 2, spot: '波砕ける断崖のアーカディア国立公園と白い灯台、本場プリプリのロブスターロール食べ比べ', climate: '夏7〜9月が爽快、10月は紅葉', bestSeason: '6月〜10月' },
  { id: 'us-VT', nameJa: 'バーモント州', nameEn: 'Vermont', icon: 'park', costTier: '¥¥¥', difficulty: 2, spot: '全米一と称えられる燃えるような紅葉、屋根付き木橋、メイプルシロップ＆ベン＆ジェリーズ発祥地', climate: '9月下旬〜10月中旬の紅葉は息を呑む美しさ', bestSeason: '9月〜10月' },
  { id: 'us-NH', nameJa: 'ニューハンプシャー州', nameEn: 'New Hampshire', icon: 'mountain', costTier: '¥¥¥', difficulty: 2, spot: 'ホワイトマウンテンの絶景紅葉ドライブと湖水地帯・歴史的な鉄道登山', climate: '夏涼しく秋は紅葉天国', bestSeason: '6月〜10月' },
  { id: 'us-NM', nameJa: 'ニューメキシコ州', nameEn: 'New Mexico', icon: 'canyon', costTier: '¥¥¥', difficulty: 3, spot: '「アメリカの宝石」サンタフェのアドビ建築とアート、見渡す限り純白のホワイトサンズ砂丘＆気球祭り', climate: '年間300日晴天の高原乾燥気候', bestSeason: '4月〜5月・9月〜10月' },
  { id: 'us-MI', nameJa: 'ミシガン州', nameEn: 'Michigan', icon: 'beach', costTier: '¥¥¥', difficulty: 2, spot: '車が禁止の可愛い馬車島マキノー島、ターコイズ色の湖畔断崖ピクチャードロックス、デトロイト美術館', climate: '夏6〜9月の五大湖リゾートが最高', bestSeason: '6月〜9月' },
  { id: 'us-MN', nameJa: 'ミネソタ州', nameEn: 'Minnesota', icon: 'park', costTier: '¥¥¥', difficulty: 2, spot: '1万の湖とスペリオル湖の絶景灯台ドライブ、美しいモール・オブ・アメリカ＆森林カヌー', climate: '夏は爽やかで緑豊か', bestSeason: '6月〜9月' },
  { id: 'us-WI', nameJa: 'ウィスコンシン州', nameEn: 'Wisconsin', icon: 'wine', costTier: '¥¥¥', difficulty: 2, spot: 'ドア半島の湖畔リゾート、フランク・ロイド・ライトの建築遺産タリアセン＆チーズ文化', climate: '夏〜秋快適', bestSeason: '6月〜10月' },
  { id: 'us-OH', nameJa: 'オハイオ州', nameEn: 'Ohio', icon: 'music', costTier: '¥¥¥', difficulty: 2, spot: 'クリーブランドのロックの殿堂、クヤホガバレーの滝と国立公園、巨大遊園地シダーポイント', climate: '5〜10月快適', bestSeason: '5月〜10月' },
  { id: 'us-IN', nameJa: 'インディアナ州', nameEn: 'Indiana', icon: 'park', costTier: '¥¥¥', difficulty: 2, spot: 'インディ500の聖地モータースピードウェイとミシガン湖畔のインディアナ・デューンズ国立公園', climate: '5〜10月快適', bestSeason: '5月〜10月' },
  { id: 'us-KY', nameJa: 'ケンタッキー州', nameEn: 'Kentucky', icon: 'wine', costTier: '¥¥¥', difficulty: 2, spot: '緑の牧場と名馬のふるさと、バーボンウイスキー蒸留所トレイル＆世界最長のマンモスケーブ洞窟', climate: '4〜6月・9〜10月快適', bestSeason: '4月〜6月・9月〜10月' },
  { id: 'us-MO', nameJa: 'ミズーリ州', nameEn: 'Missouri', icon: 'bridge', costTier: '¥¥¥', difficulty: 2, spot: '銀色に輝く巨大ゲートウェイ・アーチ、カンザスシティの絶品スモークBBQとジャズ', climate: '春・秋快適', bestSeason: '4月〜6月・9月〜10月' },
  { id: 'us-NJ', nameJa: 'ニュージャージー州', nameEn: 'New Jersey', icon: 'beach', costTier: '¥¥¥¥', difficulty: 1, spot: 'ヴィクトリア朝の木造建築が可愛いケープメイ海岸、自由の女神を望むリバティ州立公園＆プリンストン', climate: '5〜10月快適', bestSeason: '5月〜9月' },
  { id: 'us-CT', nameJa: 'コネチカット州', nameEn: 'Connecticut', icon: 'museum', costTier: '¥¥¥¥', difficulty: 1, spot: 'イェール大学の美しいゴシックキャンパスと、港町ミスティックの歴史ある帆船とシーフード', climate: '5〜10月快適', bestSeason: '5月〜10月' },
  { id: 'us-RI', nameJa: 'ロードアイランド州', nameEn: 'Rhode Island', icon: 'castle', costTier: '¥¥¥¥', difficulty: 1, spot: 'ニューポートの海沿い断崖ウォーク（クリフウォーク）と大富豪たちの豪華別荘マンション群', climate: '6〜9月が海風爽やか', bestSeason: '6月〜9月' },
  { id: 'us-MD', nameJa: 'メリーランド州', nameEn: 'Maryland', icon: 'beach', costTier: '¥¥¥¥', difficulty: 1, spot: 'ボルチモアのインナーハーバーと絶品クラブケーキ、野生の馬が駆けるアサティーグ島', climate: '4〜6月・9〜10月', bestSeason: '5月〜10月' },
  { id: 'us-DE', nameJa: 'デラウェア州', nameEn: 'Delaware', icon: 'beach', costTier: '¥¥¥', difficulty: 1, spot: 'タックスフリー（消費税0%！）のお得ショッピングと穏やかな大西洋レホボス・ビーチ', climate: '5〜9月快適', bestSeason: '5月〜9月' },
  { id: 'us-ID', nameJa: 'アイダホ州', nameEn: 'Idaho', icon: 'mountain', costTier: '¥¥¥', difficulty: 3, spot: '秘湯だらけの天然温泉天国、月面のような溶岩地帯＆シャショーニの滝（西部のナイアガラ）', climate: '6〜9月爽やか', bestSeason: '6月〜9月' },
  { id: 'us-SD', nameJa: 'サウスダコタ州', nameEn: 'South Dakota', icon: 'canyon', costTier: '¥¥¥', difficulty: 3, spot: '4人の大統領の巨大彫刻ラシュモア山と、地球の縞模様が美しいバッドランズ国立公園', climate: '5〜9月快適', bestSeason: '5月〜9月' },
  { id: 'us-ND', nameJa: 'ノースダコタ州', nameEn: 'North Dakota', icon: 'canyon', costTier: '¥¥¥', difficulty: 3, spot: '野生バイソンと野生馬が駆けるセオドア・ルーズベルト国立公園の雄大な渓谷', climate: '6〜9月快適', bestSeason: '6月〜9月' },
  { id: 'us-NE', nameJa: 'ネブラスカ州', nameEn: 'Nebraska', icon: 'compass', costTier: '¥¥', difficulty: 3, spot: '西部開拓時代の巨大奇岩チムニーロックと世界最大級のヘンリー・ドーリー動物園', climate: '5〜9月快適', bestSeason: '5月〜9月' },
  { id: 'us-KS', nameJa: 'カンザス州', nameEn: 'Kansas', icon: 'compass', costTier: '¥¥', difficulty: 3, spot: '『オズの魔法使い』の故郷とモニュメント・ロックスの石灰岩塔、大草原のサンセット', climate: '4〜6月・9〜10月', bestSeason: '5月〜9月' },
  { id: 'us-OK', nameJa: 'オクラホマ州', nameEn: 'Oklahoma', icon: 'compass', costTier: '¥¥', difficulty: 3, spot: '古き良きルート66のネオン看板と博物館、ネイティブアメリカン文化の継承地', climate: '4〜5月・9〜10月', bestSeason: '4月〜5月・10月' },
  { id: 'us-AR', nameJa: 'アーカンソー州', nameEn: 'Arkansas', icon: 'thermal', costTier: '¥¥', difficulty: 3, spot: '温泉街まるごと国立公園のホットスプリングス＆オザーク山地の美しいエメラルド川', climate: '4〜6月・10月', bestSeason: '4月〜5月・10月' },
  { id: 'us-AL', nameJa: 'アラバマ州', nameEn: 'Alabama', icon: 'compass', costTier: '¥¥', difficulty: 3, spot: 'ロケット実物が並ぶハンツビル宇宙センターと真白なガルフショアーズの砂浜', climate: '3〜5月・10月', bestSeason: '4月〜5月・10月' },
  { id: 'us-MS', nameJa: 'ミシシッピ州', nameEn: 'Mississippi', icon: 'music', costTier: '¥¥', difficulty: 3, spot: 'ブルース音楽誕生の地「ブルース・トレイル」と南部の大河ミシシッピの夕陽', climate: '3〜5月・10月', bestSeason: '4月〜5月・10月' },
  { id: 'us-IA', nameJa: 'アイオワ州', nameEn: 'Iowa', icon: 'park', costTier: '¥¥', difficulty: 3, spot: '映画『フィールド・オブ・ドリームス』のトウモロコシ畑球場とマディソン郡の屋根付き橋', climate: '5〜9月快適', bestSeason: '6月〜9月' },
  { id: 'us-WV', nameJa: 'ウェストバージニア州', nameEn: 'West Virginia', icon: 'bridge', costTier: '¥¥', difficulty: 3, spot: '渓谷に架かる圧巻のアーチ橋「ニューリバーゴージ国立公園」とアパラチアの紅葉', climate: '5〜10月快適', bestSeason: '6月〜10月' },
];

export const US_STATES: WorldCountryMeta[] = RAW_US_STATES.map((s) => ({
  id: s.id,
  nameJa: `アメリカ・${s.nameJa}`,
  shortNameJa: s.nameJa,
  nameEn: `${s.nameEn}, USA`,
  flag: '🇺🇸',
  continent: '北米',
  icon: (s.icon as string) === 'canoe' ? 'park' : s.icon,
  summary: `${s.spot}。同じアメリカでも州ごとに全く異なる景色と空気を楽しめる、米国ロードトリップの1ピース！`,
  highlights: [s.spot.split('、')[0] || s.spot, `${s.nameEn}ローカルフード`, '州ごとの風景コンプリート'],
  costTier: s.costTier,
  costDetail:
    s.costTier === '¥¥¥¥¥'
      ? '1日目安 $240〜$420（約3.6万〜6.3万円）'
      : s.costTier === '¥¥¥¥'
        ? '1日目安 $190〜$320（約2.8万〜4.8万円）'
        : s.costTier === '¥¥¥'
          ? '1日目安 $150〜$250（約2.2万〜3.7万円）'
          : '1日目安 $120〜$200（アメリカ内でも穴場コスパ！）',
  difficulty: s.difficulty,
  difficultyNote:
    s.difficulty === 1
      ? '大都市直行便＆公共交通や配車アプリで極めて動きやすい王道エリア'
      : s.difficulty === 2
        ? 'レンタカーや国内線を組み合わせると感動の絶景にアクセスできる'
        : '全米50州制覇を目指す旅好き2人ならではのこだわりエリア！',
  climate: s.climate,
  bestSeason: s.bestSeason,
  callout: ['us-DC', 'us-RI', 'us-DE'].includes(s.id),
}));
