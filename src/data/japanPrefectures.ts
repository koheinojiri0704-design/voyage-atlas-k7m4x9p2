import { IconKey, WorldCountryMeta } from './types';

interface RawJapanPref {
  id: string;
  nameJa: string; // e.g. '東京都'
  shortNameJa: string; // concise map label e.g. '東京'
  nameEn: string;
  icon: IconKey;
  costTier: WorldCountryMeta['costTier'];
  spot: string;
  highlights: [string, string, string];
  climate: string;
  bestSeason: string;
  callout?: boolean;
}

const RAW_JAPAN_PREFECTURES: RawJapanPref[] = [
  { id: 'jp-hokkaido', nameJa: '北海道', shortNameJa: '北海道', nameEn: 'Hokkaido', icon: 'aurora', costTier: '¥¥¥', spot: '富良野・美瑛のラベンダー畑と青い池、小樽運河に函館夜景、冬はパウダースノーと流氷＆極上海鮮！', highlights: ['富良野・美瑛・青い池', '函館夜景＆小樽運河', '札幌グルメ＆知床の大自然'], climate: '梅雨なし爽やか夏と極上の粉雪冬', bestSeason: '6月〜8月・2月' },
  { id: 'jp-aomori', nameJa: '青森県', shortNameJa: '青森', nameEn: 'Aomori', icon: 'park', costTier: '¥¥', spot: '桜のトンネルが圧巻の弘前城、新緑と紅葉の奥入瀬渓流・十和田湖、熱狂のねぶた祭りと濃厚りんごスイーツ。', highlights: ['弘前城の桜＆十和田湖', '奥入瀬渓流ハイキング', 'ねぶた祭り＆のっけ丼'], climate: '四季明瞭（春・秋の彩りが別格）', bestSeason: '4月下旬〜5月・10月' },
  { id: 'jp-iwate', nameJa: '岩手県', shortNameJa: '岩手', nameEn: 'Iwate', icon: 'waterfall', costTier: '¥¥', spot: '黄金に輝く世界遺産・中尊寺金色堂の平泉、切り立つ三陸海岸の浄土ヶ浜、名物わんこそば＆盛岡冷麺！', highlights: ['平泉・中尊寺金色堂', '浄土ヶ浜＆龍泉洞', '盛岡三大麺（冷麺・わんこそば）'], climate: '夏涼しく秋は山並みが鮮やか', bestSeason: '5月〜6月・9月〜11月' },
  { id: 'jp-miyagi', nameJa: '宮城県', shortNameJa: '宮城', nameEn: 'Miyagi', icon: 'bridge', costTier: '¥¥', spot: '日本三景・松島の多島美クルーズ、杜の都仙台の絶品牛タン＆ずんだシェイク、蔵王の御釜やキツネ村まで！', highlights: ['日本三景・松島クルーズ', '仙台牛タン＆ずんだシェイク', '蔵王お釜＆秋保温泉'], climate: '東北の中で比較的温暖で晴れ多め', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-akita', nameJa: '秋田県', shortNameJa: '秋田', nameEn: 'Akita', icon: 'thermal', costTier: '¥¥', spot: '枝垂れ桜の武家屋敷「角館」、日本一深いコバルトブルーの田沢湖、白神山地と秘湯・乳頭温泉郷＆きりたんぽ！', highlights: ['乳頭温泉郷の雪見露天', '角館武家屋敷＆田沢湖', 'きりたんぽ鍋＆稲庭うどん'], climate: '冬の雪見温泉と秋の紅葉が極上', bestSeason: '4月下旬・10月・1〜2月' },
  { id: 'jp-yamagata', nameJa: '山形県', shortNameJa: '山形', nameEn: 'Yamagata', icon: 'thermal', costTier: '¥¥', spot: '雪とガス灯が幻想的に灯る大正ロマンの銀山温泉、断崖の山寺・立石寺、蔵王の樹氷＆さくらんぼ！', highlights: ['銀山温泉の雪化粧夜景', '蔵王の樹氷＆山寺', '米沢牛＆旬のさくらんぼ狩り'], climate: '冬は銀世界、夏〜秋は果物天国', bestSeason: '1月〜2月・6月・10月' },
  { id: 'jp-fukushima', nameJa: '福島県', shortNameJa: '福島', nameEn: 'Fukushima', icon: 'castle', costTier: '¥¥', spot: '茅葺き屋根が連なる大内宿、赤瓦の会津若松・鶴ヶ城、五色沼の神秘的な青に三春の滝桜まで！', highlights: ['大内宿＆会津鶴ヶ城', '裏磐梯・五色沼トレッキング', '喜多方ラーメン＆桃'], climate: '会津は四季明瞭、中通りは穏やか', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-ibaraki', nameJa: '茨城県', shortNameJa: '茨城', nameEn: 'Ibaraki', icon: 'park', costTier: '¥¥', spot: '丘一面を青く染める国営ひたち海浜公園のネモフィラ＆秋の真っ赤なコキア、日本三名園の偕楽園に袋田の滝！', highlights: ['ひたち海浜公園のネモフィラ', '偕楽園の梅＆大洗海岸', '袋田の滝＆あんこう鍋'], climate: '東京から日帰り快適・太平洋側は温暖', bestSeason: '4月〜5月・10月' },
  { id: 'jp-tochigi', nameJa: '栃木県', shortNameJa: '栃木', nameEn: 'Tochigi', icon: 'torii', costTier: '¥¥¥', spot: '極彩色の彫刻が輝く世界遺産・日光東照宮、いろは坂の紅葉＆華厳の滝、中禅寺湖と鬼怒川温泉＆宇都宮餃子！', highlights: ['日光東照宮＆華厳の滝', 'あしかがフラワーパーク藤', '鬼怒川・那須高原＆宇都宮餃子'], climate: '夏は避暑地、10月は紅葉天国', bestSeason: '5月・10月〜11月' },
  { id: 'jp-gunma', nameJa: '群馬県', shortNameJa: '群馬', nameEn: 'Gunma', icon: 'thermal', costTier: '¥¥', spot: '湯畑の湯けむりが立ち昇る名湯・草津温泉、石段街の伊香保温泉、尾瀬の湿原に世界遺産・富岡製糸場！', highlights: ['草津温泉の湯畑＆湯もみ', '伊香保温泉の石段街', '四万ブルー＆富岡製糸場'], climate: '温泉地は通年最高、冬は雪景色', bestSeason: '5月〜6月・10月〜2月' },
  { id: 'jp-saitama', nameJa: '埼玉県', shortNameJa: '埼玉', nameEn: 'Saitama', icon: 'castle', costTier: '¥¥', spot: '蔵造りの街並みと時の鐘が愛らしい小江戸・川越、長瀞のライン下り＆秩父の雲海と芝桜にムーミンバレー！', highlights: ['川越・蔵造りの街＆氷川神社', '長瀞渓谷＆秩父の芝桜', 'ムーミンバレーパーク'], climate: '東京から30〜60分・四季明瞭', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-chiba', nameJa: '千葉県', shortNameJa: '千葉', nameEn: 'Chiba', icon: 'ferris', costTier: '¥¥¥', spot: '夢と魔法の東京ディズニーリゾート、成田山新勝寺の参道うなぎ、鋸山「地獄のぞき」と九十九里＆房総の海！', highlights: ['東京ディズニーリゾート', '成田山新勝寺＆うなぎ', '鋸山・鴨川＆房総ドライブ'], climate: '房総半島は冬も温暖で花畑満開', bestSeason: '2月〜5月・10月〜11月' },
  { id: 'jp-tokyo', nameJa: '東京都', shortNameJa: '東京', nameEn: 'Tokyo', icon: 'torii', costTier: '¥¥¥', spot: '浅草寺と東京スカイツリー、渋谷・表参道・銀座のトレンド街、新宿御苑から奥多摩・世界遺産小笠原諸島まで！', highlights: ['浅草寺＆スカイツリー夜景', '渋谷・表参道・銀座グルメ', 'チームラボ＆下町カフェ巡り'], climate: '四季明瞭（冬は晴れ続きで空が澄む）', bestSeason: '3月〜5月・10月〜12月' },
  { id: 'jp-kanagawa', nameJa: '神奈川県', shortNameJa: '神奈川', nameEn: 'Kanagawa', icon: 'bridge', costTier: '¥¥¥', spot: '富士を望む名湯・箱根、江ノ電が走る海街・鎌倉と江の島、そして横浜みなとみらいの夜景＆中華街食べ歩き！', highlights: ['箱根・芦ノ湖＆露天風呂', '鎌倉大仏・長谷寺＆江の島', '横浜赤レンガ・みなとみらい＆中華街'], climate: '海辺は温暖で冬でも富士山くっきり', bestSeason: '3月〜5月・10月〜12月' },
  { id: 'jp-niigata', nameJa: '新潟県', shortNameJa: '新潟', nameEn: 'Niigata', icon: 'wine', costTier: '¥¥', spot: '世界遺産・佐渡金山とたらい舟、日本三大峡谷・清津峡の鏡張りトンネル、越後湯沢のスキー＆極上米と地酒！', highlights: ['清津峡渓谷トンネル', '佐渡島＆たらい舟体験', '地酒ぽんしゅ館＆コシヒカリ'], climate: '冬は豪雪スノー、夏秋は青空＆新米', bestSeason: '5月〜10月・1月〜3月' },
  { id: 'jp-toyama', nameJa: '富山県', shortNameJa: '富山', nameEn: 'Toyama', icon: 'mountain', costTier: '¥¥', spot: '雪の大谷がそびえる立山黒部アルペンルート、日本屈指の美しさを誇るスタバのある富岩運河環水公園、黒部峡谷＆氷見寒ブリ！', highlights: ['立山黒部アルペンルート', '黒部峡谷トロッコ＆雨晴海岸', '富山の白えび・ホタルイカ・寿司'], climate: '春4〜6月の雪壁、冬は海の幸ピーク', bestSeason: '4月〜6月・10月〜11月' },
  { id: 'jp-ishikawa', nameJa: '石川県', shortNameJa: '石川', nameEn: 'Ishikawa', icon: 'castle', costTier: '¥¥¥', spot: '日本三名園の兼六園、金箔ソフトが映えるひがし茶屋街、金沢21世紀美術館、近江町市場の海鮮丼＆加賀温泉郷！', highlights: ['金沢・兼六園＆ひがし茶屋街', '金沢21世紀美術館＆近江町市場', '加賀温泉郷＆能登半島'], climate: '雨も多いが情緒抜群・冬の蟹が絶品', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-fukui', nameJa: '福井県', shortNameJa: '福井', nameEn: 'Fukui', icon: 'canyon', costTier: '¥¥', spot: '断崖絶壁に波が砕ける東尋坊、世界三大恐竜博物館、禅の聖地・永平寺、そして冬の王様・越前ガニ！', highlights: ['東尋坊＆越前海岸の夕日', '福井県立恐竜博物館', '大本山永平寺＆越前ガニ'], climate: '新幹線延伸で東京から一直線！', bestSeason: '4月〜6月・10月〜11月' },
  { id: 'jp-yamanashi', nameJa: '山梨県', shortNameJa: '山梨', nameEn: 'Yamanashi', icon: 'mountain', costTier: '¥¥¥', spot: '河口湖と五重塔越しに望む霊峰富士山、忍野八海の湧水、昇仙峡の渓谷美にシャインマスカット＆日本ワイン！', highlights: ['新倉山浅間公園＆河口湖の富士山', '忍野八海＆山中湖', '勝沼ワイナリー＆ぶどう・ほうとう'], climate: '高地で夏涼しく冬は富士山クリア', bestSeason: '10月〜2月・4月〜5月' },
  { id: 'jp-nagano', nameJa: '長野県', shortNameJa: '長野', nameEn: 'Nagano', icon: 'mountain', costTier: '¥¥¥', spot: '神の降りる清流・上高地、漆黒の国宝・松本城、洗練リゾート軽井沢、湯けむりに浸かる地獄谷の雪猿＆信州そば！', highlights: ['上高地の河童橋＆大正池', '国宝・松本城＆軽井沢', '地獄谷野猿公苑＆戸隠・阿智村の星空'], climate: '夏は爽快避暑地・冬は白馬スキー', bestSeason: '5月〜10月・1月〜2月' },
  { id: 'jp-gifu', nameJa: '岐阜県', shortNameJa: '岐阜', nameEn: 'Gifu', icon: 'castle', costTier: '¥¥', spot: '日本の原風景・世界遺産白川郷の合掌造り、古い町並みの飛騨高山、名湯・下呂温泉、そして神秘のモネの池＆飛騨牛！', highlights: ['白川郷の合掌造り集落', '飛騨高山の古い町並み＆飛騨牛', '下呂温泉＆モネの池'], climate: '四季折々（冬の白川郷は絶景）', bestSeason: '4月〜5月・10月〜11月・1〜2月' },
  { id: 'jp-shizuoka', nameJa: '静岡県', shortNameJa: '静岡', nameEn: 'Shizuoka', icon: 'mountain', costTier: '¥¥¥', spot: '三保松原・日本平の富士山パノラマ、伊豆半島の温泉＆城ヶ崎海岸・河津桜、大井川鐵道のSLに浜松うなぎ＆さわやか！', highlights: ['伊豆温泉＆熱海・修善寺', '三保松原・寸又峡「夢のつり橋」', '静岡おでん・うなぎ＆さわやか'], climate: '太平洋側で一年中温暖・冬は富士絶景', bestSeason: '2月〜5月・10月〜12月' },
  { id: 'jp-aichi', nameJa: '愛知県', shortNameJa: '愛知', nameEn: 'Aichi', icon: 'castle', costTier: '¥¥', spot: '金のしゃちほこ輝く名古屋城、ジブリパーク、国宝・犬山城の城下町食べ歩き、そしてひつまぶし・味噌カツ・モーニング！', highlights: ['ジブリパーク＆名古屋城', '国宝・犬山城と城下町', 'ひつまぶし・手羽先＆喫茶店文化'], climate: '新幹線アクセス最高・四季明瞭', bestSeason: '3月〜5月・10月〜11月' },
  { id: 'jp-mie', nameJa: '三重県', shortNameJa: '三重', nameEn: 'Mie', icon: 'torii', costTier: '¥¥¥', spot: '日本人の心のふるさと・伊勢神宮とおかげ横丁の赤福、美しいリアス海岸の伊勢志摩、そして名峰＆松阪牛！', highlights: ['伊勢神宮＆おかげ横丁', '伊勢志摩・英虞湾＆鳥羽水族館', '松阪牛＆ナガシマスパーランド'], climate: '南部は温暖で海景色が鮮やか', bestSeason: '3月〜5月・10月〜11月' },
  { id: 'jp-shiga', nameJa: '滋賀県', shortNameJa: '滋賀', nameEn: 'Shiga', icon: 'castle', costTier: '¥¥', spot: '日本最大の湖・琵琶湖と湖上に佇む白髭神社の大鳥居、国宝・彦根城、メタセコイア並木と焼きたてバームクーヘンのラ コリーナ！', highlights: ['彦根城＆メタセコイア並木', '白髭神社＆びわ湖テラス', 'ラ コリーナ近江八幡＆近江牛'], climate: '京都から電車すぐの穴場癒し旅', bestSeason: '4月〜6月・10月〜11月' },
  { id: 'jp-kyoto', nameJa: '京都府', shortNameJa: '京都', nameEn: 'Kyoto', icon: 'torii', costTier: '¥¥¥', spot: '朱の千本鳥居の伏見稲荷、清水寺＆祇園の石畳、嵐山の竹林、金閣寺に宇治抹茶スイーツ＆日本三景の天橋立！', highlights: ['伏見稲荷・清水寺＆金閣寺', '嵐山竹林＆祇園・先斗町', '宇治の抹茶＆天橋立・伊根の舟屋'], climate: '春の桜＆11月紅葉は世界最高峰', bestSeason: '3月下旬〜4月・11月' },
  { id: 'jp-osaka', nameJa: '大阪府', shortNameJa: '大阪', nameEn: 'Osaka', icon: 'market', costTier: '¥¥', spot: 'ネオン輝く道頓堀のたこ焼き・お好み焼き、威風堂々の大阪城、ユニバーサル・スタジオ・ジャパンに海遊館！元気100倍の食い倒れの街。', highlights: ['USJ＆海遊館', '道頓堀・黒門市場の食い倒れ', '大阪城＆新世界・梅田スカイビル'], climate: '四季明瞭・食べ歩き＆テーマパーク天国', bestSeason: '3月〜5月・10月〜11月' },
  { id: 'jp-hyogo', nameJa: '兵庫県', shortNameJa: '兵庫', nameEn: 'Hyogo', icon: 'castle', costTier: '¥¥¥', spot: '純白の世界遺産・姫路城、異国情緒の神戸港・北野異人館、天空の城・竹田城跡、そして浴衣で巡る城崎温泉＆有馬温泉！', highlights: ['世界遺産・姫路城（白鷺城）', '神戸港・北野＆神戸牛', '城崎温泉＆有馬温泉・竹田城跡'], climate: '瀬戸内側は温暖・北部は冬の蟹最高', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-nara', nameJa: '奈良県', shortNameJa: '奈良', nameEn: 'Nara', icon: 'park', costTier: '¥¥', spot: '愛らしい鹿と歩く奈良公園と東大寺大仏殿、朱が美しい春日大社、桜の名所・吉野山に古き町並みのならまちカフェ！', highlights: ['奈良公園の鹿＆東大寺大仏', '春日大社＆ならまち散歩', '吉野山の千本桜＆かき氷巡り'], climate: '京都・大阪から電車で40分の癒し古都', bestSeason: '4月・10月〜11月' },
  { id: 'jp-wakayama', nameJa: '和歌山県', shortNameJa: '和歌山', nameEn: 'Wakayama', icon: 'waterfall', costTier: '¥¥', spot: '世界遺産・熊野古道と朱の三重塔越しに落ちる日本一の那智の滝、パンダ＆温泉の白浜リゾート、天空の聖地・高野山！', highlights: ['那智の滝＆熊野古道', '高野山・奥之院の神秘', '白良浜ビーチ＆アドベンチャーワールド'], climate: '黒潮の恵みで温暖・夏は白浜ビーチ最高', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-tottori', nameJa: '鳥取県', shortNameJa: '鳥取', nameEn: 'Tottori', icon: 'canyon', costTier: '¥¥', spot: '日本海へと広がる壮大な鳥取砂丘でのサンセット＆ラクダ体験、絶景の浦富海岸、名探偵コナン＆水木しげるロードに松葉ガニ！', highlights: ['鳥取砂丘＆砂の美術館', '浦富海岸＆大山', '白壁土蔵群＆境港の海の幸'], climate: '春・秋は爽やか、冬はカニシーズン', bestSeason: '4月〜5月・9月〜11月' },
  { id: 'jp-shimane', nameJa: '島根県', shortNameJa: '島根', nameEn: 'Shimane', icon: 'torii', costTier: '¥¥', spot: '縁結びの最強聖地・出雲大社と大しめ縄、美しい夕日の宍道湖、国宝・松江城、世界遺産・石見銀山に美肌の玉造温泉！', highlights: ['出雲大社＆稲佐の浜夕陽', '松江城＆宍道湖クルーズ', '足立美術館＆石見銀山'], climate: '10月（神在月）の参拝が特別！', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-okayama', nameJa: '岡山県', shortNameJa: '岡山', nameEn: 'Okayama', icon: 'canal', costTier: '¥¥', spot: '白壁と柳が川面に映る倉敷美観地区、日本三名園・岡山後楽園、ジーンズの聖地・児島に絶品白桃＆シャインマスカット！', highlights: ['倉敷美観地区＆大原美術館', '岡山後楽園＆岡山城', 'フルーツ王国（桃・ぶどう）＆瀬戸大橋'], climate: '「晴れの国」と呼ばれる穏やかな気候', bestSeason: '4月〜5月・7月〜10月' },
  { id: 'jp-hiroshima', nameJa: '広島県', shortNameJa: '広島', nameEn: 'Hiroshima', icon: 'torii', costTier: '¥¥', spot: '海に浮かぶ朱の大鳥居・宮島の厳島神社、坂の街・尾道としまなみ海道サイクリング、平和記念公園＆熱々のお好み焼きと牡蠣！', highlights: ['宮島・厳島神社＆もみじ饅頭', '尾道＆しまなみ海道', '平和記念公園＆広島お好み焼き'], climate: '瀬戸内海は晴れ多く穏やか', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-yamaguchi', nameJa: '山口県', shortNameJa: '山口', nameEn: 'Yamaguchi', icon: 'bridge', costTier: '¥¥', spot: 'エメラルドの海へ伸びる絶景・角島大橋、赤い鳥居が123基並ぶ元乃隅神社、優美な錦帯橋に秋吉台カルスト＆下関ふぐ！', highlights: ['角島大橋の絶景ドライブ', '元乃隅神社＆錦帯橋', '秋吉台＆下関唐戸市場'], climate: '温暖で海絶景ドライブ天国', bestSeason: '4月〜5月・9月〜10月' },
  { id: 'jp-tokushima', nameJa: '徳島県', shortNameJa: '徳島', nameEn: 'Tokushima', icon: 'waterfall', costTier: '¥¥', spot: '世界最大級の大迫力「鳴門のうずしお」、スリル満点のかずら橋、世界中の名画陶板が圧巻の大塚国際美術館＆阿波踊り！', highlights: ['鳴門のうずしおクルーズ', '大塚国際美術館', '祖谷のかずら橋＆徳島ラーメン'], climate: '温暖・8月のお盆は阿波踊り！', bestSeason: '3月〜5月・8月・10月' },
  { id: 'jp-kagawa', nameJa: '香川県', shortNameJa: '香川', nameEn: 'Kagawa', icon: 'museum', costTier: '¥¥', spot: '現代アートの聖地・直島＆豊島、天空の鏡「父母ヶ浜」の夕陽、特別名勝・栗林公園、こんぴらさん＆本場讃岐うどん巡り！', highlights: ['直島・豊島のアート巡り', '父母ヶ浜のウユニ風リフレクション', '栗林公園＆讃岐うどん梯子'], climate: '雨少なく穏やかな瀬戸内の楽園', bestSeason: '4月〜6月・9月〜11月' },
  { id: 'jp-ehime', nameJa: '愛媛県', shortNameJa: '愛媛', nameEn: 'Ehime', icon: 'thermal', costTier: '¥¥', spot: '日本最古の湯・道後温泉本館、海に一番近い駅「下灘駅」の夕暮れ、現存天守の松山城、しまなみ海道＆みかんスイーツ！', highlights: ['道後温泉本館の街歩き', '下灘駅の絶景夕日', '松山城＆蛇口みかんジュース'], climate: '温暖でサイクリング＆温泉天国', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-kochi', nameJa: '高知県', shortNameJa: '高知', nameEn: 'Kochi', icon: 'waterfall', costTier: '¥¥', spot: '「仁淀ブルー」の澄み切った清流、最後の清流・四万十川の沈下橋、ひろめ市場で食べる塩タタキの藁焼きカツオ＆高知城！', highlights: ['仁淀ブルー＆四万十川', '桂浜＆高知城', 'ひろめ市場の藁焼きカツオ'], climate: '南国温暖で太陽たっぷり', bestSeason: '4月〜5月・9月〜11月' },
  { id: 'jp-fukuoka', nameJa: '福岡県', shortNameJa: '福岡', nameEn: 'Fukuoka', icon: 'market', costTier: '¥¥', spot: '博多・天神の屋台と絶品とんこつラーメン・もつ鍋・明太子、学問の神様・太宰府天満宮、夕陽の糸島リゾート＆カフェ！', highlights: ['博多屋台・もつ鍋・ラーメン', '糸島の海辺カフェ＆夫婦岩', '太宰府天満宮＆門司港レトロ'], climate: '空港が街のど真ん中で最強便利', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-saga', nameJa: '佐賀県', shortNameJa: '佐賀', nameEn: 'Saga', icon: 'thermal', costTier: '¥¥', spot: '嬉野・武雄の美肌温泉と映える図書館、有田焼・伊万里焼の器探し、呼子の透明な活きイカ造りに吉野ヶ里遺跡＆バルーン！', highlights: ['嬉野温泉＆武雄市図書館', '呼子の透明イカ＆有田焼', '吉野ヶ里遺跡＆バルーンフェスタ'], climate: '穏やかで温泉と器めぐりが心地よい', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-nagasaki', nameJa: '長崎県', shortNameJa: '長崎', nameEn: 'Nagasaki', icon: 'castle', costTier: '¥¥', spot: '世界新三大夜景・稲佐山、グラバー園と大浦天主堂、異国情緒のハウステンボス、軍艦島クルーズ＆佐世保バーガー！', highlights: ['稲佐山夜景＆グラバー園', 'ハウステンボス＆九十九島', '軍艦島・五島列島＆ちゃんぽん'], climate: '温暖で四季通じて旅しやすい', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-kumamoto', nameJa: '熊本県', shortNameJa: '熊本', nameEn: 'Kumamoto', icon: 'thermal', costTier: '¥¥', spot: '地球規模の雄大な阿蘇カルデラと大観峰、名湯・黒川温泉の露天風呂めぐり、威風堂々の熊本城＆極上馬刺しとあか牛丼！', highlights: ['阿蘇山・大観峰＆草千里', '黒川温泉の入湯手形めぐり', '熊本城＆天草のイルカウォッチ'], climate: '阿蘇は夏涼しく新緑＆ススキが絶景', bestSeason: '4月〜5月・9月〜11月' },
  { id: 'jp-oita', nameJa: '大分県', shortNameJa: '大分', nameEn: 'Oita', icon: 'thermal', costTier: '¥¥', spot: '日本一の「おんせん県」！朝霧の金鱗湖が神秘的な由布院、色鮮やかな別府地獄めぐり、関アジ・関サバ＆とり天！', highlights: ['由布院の金鱗湖＆食べ歩き', '別府地獄めぐり＆砂湯', '九重“夢”大吊橋＆とり天'], climate: '冬も湯けむり天国で一年中快適', bestSeason: '4月〜5月・10月〜2月' },
  { id: 'jp-miyazaki', nameJa: '宮崎県', shortNameJa: '宮崎', nameEn: 'Miyazaki', icon: 'waterfall', costTier: '¥¥', spot: '真名井の滝をボートでくぐる神話の絶景・高千穂峡、波状岩に囲まれた青島神社、太陽の南国ロード＆本場チキン南蛮・マンゴー！', highlights: ['高千穂峡の手漕ぎボート', '青島神社＆日南海岸・モアイ', '宮崎牛・チキン南蛮＆マンゴー'], climate: '晴天率全国トップクラスの南国', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-kagoshima', nameJa: '鹿児島県', shortNameJa: '鹿児島', nameEn: 'Kagoshima', icon: 'mountain', costTier: '¥¥', spot: '錦江湾越しに雄大な噴煙を上げる桜島、もののけの森・世界遺産屋久島、指宿の天然砂むし温泉＆奄美大島の透明海！', highlights: ['桜島＆仙巌園の絶景', '世界遺産・屋久島の苔の森', '指宿砂むし温泉・奄美大島＆黒豚'], climate: '本土は温暖、離島は亜熱帯', bestSeason: '4月〜5月・10月〜11月' },
  { id: 'jp-okinawa', nameJa: '沖縄県', shortNameJa: '沖縄', nameEn: 'Okinawa', icon: 'beach', costTier: '¥¥¥', spot: '息を呑む宮古ブルー＆石垣川平湾の海！美ら海水族館、竹富島の水牛車、ウミガメと泳ぐシュノーケリング＆沖縄そば！', highlights: ['宮古島・伊良部大橋＆前浜ビーチ', '石垣島・川平湾＆竹富島', '美ら海水族館・古宇利島＆沖縄そば'], climate: '亜熱帯海洋性（冬も20℃前後で快適）', bestSeason: '4月〜6月・9月〜10月' },
];

export const JAPAN_PREFECTURES: WorldCountryMeta[] = RAW_JAPAN_PREFECTURES.map((p) => ({
  id: p.id,
  nameJa: p.nameJa,
  shortNameJa: p.shortNameJa,
  nameEn: `${p.nameEn}, Japan`,
  flag: '🇯🇵',
  continent: 'アジア',
  icon: p.icon,
  summary: p.spot,
  highlights: p.highlights,
  costTier: p.costTier,
  costDetail:
    p.costTier === '¥¥¥'
      ? '1日目安 ¥15,000〜¥28,000'
      : '1日目安 ¥11,000〜¥22,000',
  difficulty: 1,
  difficultyNote: '鉄道・バス・レンタカー完備で言葉の壁も治安の心配もゼロ！',
  climate: p.climate,
  bestSeason: p.bestSeason,
}));

export const JAPAN_PREFECTURE_BY_ID: Record<string, WorldCountryMeta> = Object.fromEntries(
  JAPAN_PREFECTURES.map((p) => [p.id, p])
);
