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
}

export const CAR_PHOTOS: Record<string, CarPhotoSource> = {
  'byd-atto3-6048': {
    file: 'byd-atto3-6048.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Atto_3_1X7A6495.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'xpeng-g6-685': {
    file: 'xpeng-g6-685.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_G6_(2025)_IAA_2025_DSC_2057.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
  },
  'xpeng-g6-808': {
    file: 'xpeng-g6-808.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_G6_(2025)_IAA_2025_DSC_1799.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
  },
  'byd-song-plus-718': {
    file: 'byd-song-plus-718.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Seal_U_EV_DSC_8762.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'byd-sealion7-825': {
    file: 'byd-sealion7-825.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Sealion_07_EV_DSC_8264_(cropped).jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'byd-dolphin-6048': {
    file: 'byd-dolphin-6048.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Dolphin_(Global_version)_IMG_9507.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
  },
  'byd-seagull-3888': {
    file: 'byd-seagull-3888.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:2023_BYD_Seagull_(front).jpg',
    author: 'User3204',
    licence: 'CC BY-SA 4.0',
  },
  'tesla-modely-lr': {
    file: 'tesla-modely-lr.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Tesla_Model_Y_(2025)_DSC_8297.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'zeekr-7x-75': {
    file: 'zeekr-7x-75.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Zeekr_7X_001.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC0',
  },
  'leapmotor-c10-bev-699': {
    file: 'leapmotor-c10-bev-699.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Leapmotor_C10_EV_DSC_8756.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'geely-ex5-6022': {
    file: 'geely-ex5-6022.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Geely_Galaxy_E5_001.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC0',
  },
  'byd-tang-1088': {
    file: 'byd-tang-1088.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Tang_EV_2025.jpg',
    author: 'Captainmorlypogi1959',
    licence: 'CC BY-SA 4.0',
  },
  'xiaomi-yu7-std': {
    file: 'xiaomi-yu7-std.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Xiaomi_YU7_Titanium_Silver_Metallic_01.jpg',
    author: 'Ethan Llamas',
    licence: 'CC BY-SA 4.0',
  },
  'xiaomi-yu7-pro': {
    file: 'xiaomi-yu7-pro.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Xiaomi_YU7_beige_front.jpg',
    author: 'CVCC-2001',
    licence: 'CC BY 4.0',
  },
  'xiaomi-yu7-max': {
    file: 'xiaomi-yu7-max.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Xiaomi_YU7_front.jpg',
    author: 'CVCC-2001',
    licence: 'CC BY 4.0',
  },
  'byd-seal-825': {
    file: 'byd-seal-825.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Seal_IAA_2023_1X7A0026.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
  },
  'byd-han-854': {
    file: 'byd-han-854.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:BYD_Han_EV_IAA_2023_1X7A0645.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
  },
  'nio-et5-75': {
    file: 'nio-et5-75.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:NIO_ET5_Motorworld_Munich_1X7A0049.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
  },
  'nio-es6-75': {
    file: 'nio-es6-75.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:NIO_ES6_II_001.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC BY-SA 4.0',
  },
  'zeekr-001-95': {
    file: 'zeekr-001-95.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Zeekr_001_facelift_001.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC0',
  },
  'zeekr-x-66': {
    file: 'zeekr-x-66.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:2023_Zeekr_X_(front).jpg',
    author: 'User3204',
    licence: 'CC BY-SA 4.0',
  },
  'li-l6-erev': {
    file: 'li-l6-erev.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Li_Auto_L6_003.jpg',
    author: '毕明明',
    licence: 'CC BY-SA 4.0',
  },
  'deepal-s07-7997': {
    file: 'deepal-s07-7997.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Deepal_S07_IAA_2025_DSC_1897.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'xpeng-g9-782': {
    file: 'xpeng-g9-782.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_G9_(2025)_IAA_2025_DSC_2054.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
  },
  'xpeng-p7-827': {
    file: 'xpeng-p7-827.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_P7,_IAA_Summit_2025,_Munich_(20250908-P1049569).jpg',
    author: 'Matti Blume',
    licence: 'CC BY-SA 4.0',
  },
  'xpeng-mona-m03-622': {
    file: 'xpeng-mona-m03-622.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:XPeng_Mona_M03_002.jpg',
    author: 'JustAnotherCarDesigner',
    licence: 'CC0',
  },
  'tesla-model3-lr': {
    file: 'tesla-model3-lr.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Tesla_Model_3_(2023)_MYLE_Festival_2025_DSC_9556_(cropped).jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'hyundai-ioniq5-774': {
    file: 'hyundai-ioniq5-774.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Hyundai_Ioniq_5_1X7A0847.jpg',
    author: 'Alexander-93',
    licence: 'CC BY-SA 4.0',
  },
  'kia-ev6-774': {
    file: 'kia-ev6-774.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Kia_EV6_(2024%E2%80%93)_Autofr%C3%BChling_Ulm_2025_DSC_8698.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'kia-ev9-998': {
    file: 'kia-ev9-998.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Kia_EV9_1X7A2472.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'mg-mg4-64': {
    file: 'mg-mg4-64.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:MG4_EV_Automesse_Ludwigsburg_2022_1X7A5920.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'vw-id4-77': {
    file: 'vw-id4-77.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Volkswagen_ID.4_1X7A0360.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'volvo-ex30-69': {
    file: 'volvo-ex30-69.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Volvo_EX30_1X7A1950.jpg',
    author: 'Alexander Migl',
    licence: 'CC BY-SA 4.0',
  },
  'chery-omoda-e5-61': {
    file: 'chery-omoda-e5-61.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:2025_Chery_Omoda_E5_front.jpg',
    author: 'LuvsMG481',
    licence: 'CC BY-SA 4.0',
  },
  'neta-x-636': {
    file: 'neta-x-636.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Neta_X_MY2025_IMG01.jpg',
    author: 'Poprace',
    licence: 'CC0',
  },
}

export function carPhoto(modelId: string): CarPhotoSource | undefined {
  return CAR_PHOTOS[modelId]
}
