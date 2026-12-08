// Car photo sources — one freely-licensed photo per model, all from
// Wikimedia Commons (CC BY / CC BY-SA / CC0). The full per-model table
// with file-page URLs lives in docs/car-photos.md; this map is what the
// UI reads. A model absent from this map falls back to the BrandTile.
// No dealer, marketplace, or AI-generated images are used anywhere.

export interface CarPhotoSource {
  file: string
  source: string
  author: string
  licence: string
  /** Byte size of the shipped JPEG, for the integrity test. */
  bytes: number
  /** SHA-256 of the shipped JPEG, for the integrity test. */
  sha256: string
}

export const CAR_PHOTOS: Record<string, CarPhotoSource> = {
  'byd-atto3-6048': {
    file: 'byd-atto3-6048.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Atto_3_1X7A6495.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 152841,
    sha256: '1c9f7f073d41843b01df6a27f6a54cfb955b51608dbce01553b05991833f81d1',
  },
  'xpeng-g6-685': {
    file: 'xpeng-g6-685.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_G6_(2025)_IAA_2025_DSC_2057.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 140979,
    sha256: 'c829581da6ea1c5422d5c0fd79a44017d28e9da79342b1c60d32cfd324232170',
  },
  'xpeng-g6-808': {
    file: 'xpeng-g6-808.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_G6_(2025)_IAA_2025_DSC_1799.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 145689,
    sha256: 'f8c92e2140da0f3265182fdf216be76d407dfe2fbf0b58d75ef74362fd29a782',
  },
  'byd-song-plus-718': {
    file: 'byd-song-plus-718.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Seal_U_EV_DSC_8762.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 149535,
    sha256: '29beb39b550533a90dc0034d8cd826052719376b0186726da7678d4c1f0d0433',
  },
  'byd-sealion7-825': {
    file: 'byd-sealion7-825.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Sealion_07_EV_DSC_8264_(cropped).jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 153293,
    sha256: '59305496774ab6cdd769868ea466ac0c4fc954ebebb444fcb9d6782ce95e32da',
  },
  'byd-dolphin-6048': {
    file: 'byd-dolphin-6048.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Dolphin_(Global_version)_IMG_9507.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 153396,
    sha256: '2f7e94b420d26679adb6b4ed575fd306348b1e5b2a2d76c789d022d925188ad9',
  },
  'byd-seagull-3888': {
    file: 'byd-seagull-3888.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:2023_BYD_Seagull_(front).jpg',
    author: 'User3204',
    licence: 'CC BY-SA 4.0',
    bytes: 150815,
    sha256: '5849f86123da669d0b53a815c5884277027edee0245ca21c4e16bab07dcaa8ac',
  },
  'tesla-modely-lr': {
    file: 'tesla-modely-lr.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Tesla_Model_Y_(2025)_DSC_8297.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 140152,
    sha256: '9fdaf6d4c2d131623d2af06d6697c5cd3837a26c6174a6910db58970fc0bea09',
  },
  'zeekr-7x-75': {
    file: 'zeekr-7x-75.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Zeekr_7X_001.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC0',
    bytes: 151089,
    sha256: 'd0646f4a7a17c317270b7bf3964481a7ea2b7c519bf4ef4847ccdd875c16ffb0',
  },
  'leapmotor-c10-bev-699': {
    file: 'leapmotor-c10-bev-699.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Leapmotor_C10_EV_DSC_8756.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 147527,
    sha256: 'ba62075f90b78353763717ad3df2d7c70ac97a93ba58792ea959d4f33832ff91',
  },
  'geely-ex5-6022': {
    file: 'geely-ex5-6022.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Geely_Galaxy_E5_001.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC0',
    bytes: 143049,
    sha256: '4c512c65c01d48ce4d1c0c293cbdf8e9cdc748bab13d706fef4da356a65b274c',
  },
  'byd-tang-1088': {
    file: 'byd-tang-1088.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Tang_EV_2025.jpg',
    author: 'Captainmorlypogi1959',
    licence: 'CC BY-SA 4.0',
    bytes: 124091,
    sha256: 'cf1da589a6dd9fb889894235166851c0ea73191cfe969270dc39eac699d6fa43',
  },
  'xiaomi-yu7-std': {
    file: 'xiaomi-yu7-std.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Xiaomi_YU7_Titanium_Silver_Metallic_01.jpg',
    author: 'Ethan Llamas',
    licence: 'CC BY-SA 4.0',
    bytes: 118880,
    sha256: 'e1953551874af81815d81bafee19bd951776ffde1aad534957d2f00faea3d308',
  },
  'xiaomi-yu7-pro': {
    file: 'xiaomi-yu7-pro.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Xiaomi_YU7_beige_front.jpg',
    author: 'CVCC-2001',
    licence: 'CC BY 4.0',
    bytes: 153248,
    sha256: 'c5ac8b2243abf46105246e0b8f14209b987e9047c9748eaa81850f0932d06673',
  },
  'xiaomi-yu7-max': {
    file: 'xiaomi-yu7-max.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Xiaomi_YU7_front.jpg',
    author: 'CVCC-2001',
    licence: 'CC BY 4.0',
    bytes: 99592,
    sha256: '3313d9ea24770a9d1da898ac9cc710309c3a9c19d5b55ab25bb5c2a4996f3c28',
  },
  'byd-seal-825': {
    file: 'byd-seal-825.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Seal_IAA_2023_1X7A0026.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 126005,
    sha256: 'b4bc1738886915dc41a0cc06f5bd1243b758174302d4af2183be4d414f7a7f6e',
  },
  'byd-han-854': {
    file: 'byd-han-854.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Han_EV_IAA_2023_1X7A0645.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 149519,
    sha256: '8618268631f8615ab2eb7ec2db9e011f7c161232698c3a604463b4a81b457f25',
  },
  'nio-et5-75': {
    file: 'nio-et5-75.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:NIO_ET5_Motorworld_Munich_1X7A0049.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 144416,
    sha256: 'df49c8caf02ada0de1be0e635567e752b4110a492b6e77ca0e5ec0fe993d6e60',
  },
  'nio-es6-75': {
    file: 'nio-es6-75.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:NIO_ES6_II_001.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC BY-SA 4.0',
    bytes: 153144,
    sha256: '35019fd993fdcce84d707f5aafc4d5365c707f263a2b96e4a88ee286281e49df',
  },
  'zeekr-001-95': {
    file: 'zeekr-001-95.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Zeekr_001_facelift_001.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC0',
    bytes: 142790,
    sha256: '05d42ec9783160060e0b6e837cd3f9cb209c9325c34ad31ca5e52f72713b4bfa',
  },
  'zeekr-x-66': {
    file: 'zeekr-x-66.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:2023_Zeekr_X_(front).jpg',
    author: 'User3204',
    licence: 'CC BY-SA 4.0',
    bytes: 140345,
    sha256: '83ced0eb389090112b612bf4e7f5910ffd4ce0e0bcd00be199bde24cc7bbf8a2',
  },
  'li-l6-erev': {
    file: 'li-l6-erev.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Li_Auto_L6_003.jpg',
    author: '毕明明',
    licence: 'CC BY-SA 4.0',
    bytes: 136396,
    sha256: '5f14be65d9853ba033eb13dc4ef81807db8c1b48960575b6730c97a640214fff',
  },
  'deepal-s07-7997': {
    file: 'deepal-s07-7997.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Deepal_S07_IAA_2025_DSC_1897.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 138403,
    sha256: 'fc12e1dff7d5392e41712b8d1e807ae5faaab72e9ad6357b28ea4177eecd25c2',
  },
  'xpeng-g9-782': {
    file: 'xpeng-g9-782.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_G9_(2025)_IAA_2025_DSC_2054.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 152959,
    sha256: 'a45f6fa584ef2b39fef6cff4881b1be5244ab47c5d45b8b5697b671dea960a22',
  },
  'xpeng-p7-827': {
    file: 'xpeng-p7-827.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_P7,_IAA_Summit_2025,_Munich_(20250908-P1049569).jpg',
    author: 'Matti Blume',
    licence: 'CC BY-SA 4.0',
    bytes: 153071,
    sha256: '360e1c82c1f082de23b60ae1c91b8861fd3646a14564ad53f5f46f3a764fad02',
  },
  'xpeng-mona-m03-622': {
    file: 'xpeng-mona-m03-622.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_Mona_M03_002.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC0',
    bytes: 151555,
    sha256: 'fdab61e93293f68d0dd551a8e929244e45d6f93a66c0f7d1e347448b51ba93ff',
  },
  'tesla-model3-lr': {
    file: 'tesla-model3-lr.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Tesla_Model_3_(2023)_MYLE_Festival_2025_DSC_9556_(cropped).jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 151878,
    sha256: '9290642d62e53587163aff1ee3bf26ae9942125a4ea1508a4494a4dd4fd89569',
  },
  'hyundai-ioniq5-774': {
    file: 'hyundai-ioniq5-774.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Hyundai_Ioniq_5_1X7A0847.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 147236,
    sha256: '3079d588fcf2dc9b4a164b7c8ee0311b891be940c37344179be540ece10674cf',
  },
  'kia-ev6-774': {
    file: 'kia-ev6-774.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Kia_EV6_(2024%E2%80%93)_Autofr%C3%BChling_Ulm_2025_DSC_8698.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 143444,
    sha256: 'c05ad5683fdbe05eddca7cfaeeaf50aa43902e1ecbbdcb89d749a9fafce2b7d3',
  },
  'kia-ev9-998': {
    file: 'kia-ev9-998.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Kia_EV9_1X7A2472.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 114269,
    sha256: '881713faee1eb6af6eee13a86ea8f5e1e0a6c60a70fb1a42aee8cb45ae79c218',
  },
  'mg-mg4-64': {
    file: 'mg-mg4-64.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:MG4_EV_Automesse_Ludwigsburg_2022_1X7A5920.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 137255,
    sha256: '63d09f9ec38bfa10eae4be289b215be3e54864ab510e6c36e2032178fa5d52fe',
  },
  'vw-id4-77': {
    file: 'vw-id4-77.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Volkswagen_ID.4_1X7A0360.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
    bytes: 145108,
    sha256: 'c6af14aa70677e159f5cf92ae32ec1ac7e69c8fc07b7236c679b116e0454d622',
  },
  'volvo-ex30-69': {
    file: 'volvo-ex30-69.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Volvo_EX30_1X7A1950.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
    bytes: 137011,
    sha256: '52f6a8d3c7e9e14c158d9ad8ae900fec546f2b34bbd0b239cfd981c31446a36a',
  },
  'chery-omoda-e5-61': {
    file: 'chery-omoda-e5-61.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:2025_Chery_Omoda_E5_front.jpg',
    author: 'LuvsMG481',
    licence: 'CC BY-SA 4.0',
    bytes: 132866,
    sha256: 'c254bc338e27a5f0e55fedaed9d128d07d8e008df6e544e23d97ba7d15931316',
  },
  'neta-x-636': {
    file: 'neta-x-636.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Neta_X_MY2025_IMG01.jpg',
    author: 'Poprace',
    licence: 'CC0',
    bytes: 147405,
    sha256: 'f49d860ec935c7350d7f58fb2366baf40c57eee58ce10c66c63407c77fe80c03',
  },
}

/** Bare-basename guard: the file value is interpolated into the img src,
 * so it must be a plain `<model-id>.jpg` with no path, `..`, or scheme. */
const PHOTO_FILE = /^[a-z0-9-]+\.jpg$/

export function carPhoto(modelId: string): CarPhotoSource | undefined {
  const photo = CAR_PHOTOS[modelId]
  if (!photo || !PHOTO_FILE.test(photo.file)) return undefined
  return photo
}
