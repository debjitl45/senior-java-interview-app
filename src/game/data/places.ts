import type { CompanyId } from '../types';

/** Every photograph here is from Wikimedia Commons. */
export interface PhotoCredit {
  author: string;
  license: string;
  licenseUrl?: string;
  source: string;
}

export interface Place {
  /** What the comic calls the place, e.g. "Gachibowli, Hyderabad". */
  where: string;
  /** What the photo really shows, when no free photo of the place itself exists. The credits say so. */
  shows?: string;
  /** Where the company's sign is on the photo, in percent across and down, so crops and captions can keep it in view. */
  sign: [x: number, y: number];
  credit: PhotoCredit;
}

/** The building in `companies/<id>.webp`. */
export const COMPANY_PLACES: Record<CompanyId, Place> = {
  googly: { where: 'Mundhwa, Pune', sign: [39, 18], credit: { author: 'DesiBoy101', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0', source: 'https://commons.wikimedia.org/wiki/File:Google_Pune_office_in_Mundhwa.jpg' } },
  amazin: { where: 'Financial District, Hyderabad', sign: [60, 22], credit: { author: 'Kavali Chandrakanth KCK', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:Amazon_Hyderabad_Campus_Telangana_India.jpg' } },
  basebook: { where: 'RMZ Ecoworld, Bengaluru', sign: [88, 20], credit: { author: 'Jarvis crypter', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:RMZ_Ecoworld.jpg' } },
  macrosoft: { where: 'Gachibowli, Hyderabad', sign: [37, 40], credit: { author: 'Naveenji', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Microsoft_hyd.jpg' } },
  pear: { where: 'Financial District, Hyderabad', sign: [47, 30], credit: { author: 'Kavali Chandrakanth KCK', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:TGSRTC_Super_Luxury_Bus_At_Apple_Office_Hyderabad.jpg' } },
  netflux: { where: 'Bandra Kurla Complex, Mumbai', sign: [37, 13], credit: { author: 'Rakesh', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:ICICI_Towers,_BKC_(289443859).jpg' } },
  envydia: { where: 'Pune', sign: [41, 49], credit: { author: 'Chaitrali Thorat', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Nvidia_Pune.jpg' } },
  jpmoregain: { where: 'Hyderabad', sign: [46, 24], credit: { author: 'Radhamadhab Sarangi', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:JP_Morgan_Tower,_Hyderabad,_India.jpg' } },
  goldmine: { where: 'UB City, Bengaluru', sign: [65, 83], credit: { author: 'Manoharhd', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Concorde_Tower_Bangalore.jpg' } },
  mortgage: { where: 'Powai, Mumbai', sign: [47, 69], credit: { author: 'Jishnu12684', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:Hiranandani_Business_Park.jpg' } },
  kittibank: { where: 'EON IT Park, Kharadi, Pune', sign: [55, 29], credit: { author: 'BhushanWikipedian', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Cluster_A_,_EON_FREE_ZONE.jpg' } },
  barclaze: { where: 'Gera Commerzone, Kharadi, Pune', shows: 'World Trade Center, Kharadi, Pune', sign: [30, 30], credit: { author: 'DesiBoy101', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0', source: 'https://commons.wikimedia.org/wiki/File:World_Trade_Center,_Kharadi.jpg' } },
  wellscargo: { where: 'Marathahalli, Bengaluru', sign: [51, 18], credit: { author: 'Gpkp', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Wells_Fargo,_Embassy_TechVillage,_Bengaluru_(2026)_04.jpg' } },
  salesfarce: { where: 'Financial District, Hyderabad', sign: [29, 36], credit: { author: 'iMahesh', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Waverock_buildings_in_Financial_district_(1).jpg' } },
  oober: { where: 'Bagmane Tech Park, Bengaluru', sign: [65, 22], credit: { author: 'PageImp', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Bagmane-Tech-Park-BLR.jpg' } },
  hpacket: { where: 'ITPL, Whitefield, Bengaluru', sign: [11, 70], credit: { author: 'PageImp', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:ITPL-Whitefield-Bangalore1.jpg' } },
  flopkart: { where: 'Embassy TechVillage, Bengaluru', sign: [52, 21], credit: { author: 'Abhi071195', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Embassy_Tech_Village.jpg' } },
  twiggy: { where: 'HSR Layout, Bengaluru', sign: [78, 54], credit: { author: 'Satyans', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Nous_Infosystems_HSR_Annex2_Building.jpg' } },
  paytym: { where: 'Noida', sign: [36, 43], credit: { author: 'Sunil Kumar', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:IT_Park,_Noida,_Uttar_Pradesh_(2011-06-18).jpg' } },
  tipro: { where: 'Sarjapur Road, Bengaluru', sign: [49, 41], credit: { author: 'Rameshng', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:S3_and_S4_Building_SJP2_Wipro_Sarjapur_office_Photo_182805.jpg' } },
  teacs: { where: 'SIPCOT IT Park, Chennai', sign: [57, 26], credit: { author: 'Naveen.kumar.kotta', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:TCS_SIPCOT_Building.jpg' } },
  infosis: { where: 'Mysuru', sign: [55, 25], credit: { author: 'L’Astorina', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0', source: 'https://commons.wikimedia.org/wiki/File:Infosys_Mysore_Campus.jpg' } },
  accenshure: { where: 'Bannerghatta Road, Bengaluru', sign: [46, 33], credit: { author: 'Rameshng', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Accenture_building_Bennarghatta_road.JPG' } },
  airtell: { where: 'Bannerghatta Road, Bengaluru', sign: [48, 47], credit: { author: 'Rameshng', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Airtel_Bennargatta_road_bangalore.JPG' } },
  jiyo: { where: 'Ghansoli, Navi Mumbai', sign: [77, 49], credit: { author: 'NiiteshPattiil', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Reliance_Jio_View_From_Gavli_Dev.jpg' } },
  jha2: { where: 'Laxmi Nagar, Delhi', sign: [49, 38], credit: { author: 'Ashish itct', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Laxmi_Nagar_Metro_station.jpg' } },
};

export const placeOf = (id: CompanyId): Place => COMPANY_PLACES[id];

/** Real streets and tech parks (`places/outside-<n>.webp`, counting from 1) that open an office story. */
export const OUTSIDE: { where: string; line: string; credit: PhotoCredit }[] = [
  { where: 'Silk Board junction, Bengaluru', line: 'Silk Board, Bengaluru. Four kilometres from the office. Fifty minutes, on a good day.', credit: { author: 'Ashwin Kumar', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:Silk_Board_(4660852488).jpg' } },
  { where: 'Ejipura signal, Bengaluru', line: 'Ejipura signal, Bengaluru. The light had turned green three times. Nobody had moved.', credit: { author: 'psubhashish', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', source: 'https://commons.wikimedia.org/wiki/File:Vehicles_stuck_in_traffic_at_Egipura_signal,_Bangalore.jpg' } },
  { where: 'EON IT Park, Pune', line: 'Kharadi, Pune. Our other office. Same carpet, same escalations.', credit: { author: 'BhushanWikipedian', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:EON_IT_Park.jpg' } },
  { where: 'HITEC City, Hyderabad', line: 'HITEC City, Hyderabad. Our other office. Their lights were still on too.', credit: { author: 'Mohammad Anees Qamar', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0', source: 'https://commons.wikimedia.org/wiki/File:Hyderabad_Hi-Tech_City_Skyline_at_Night_%E2%80%93_India%27s_Emerging_Silicon_Valley_(2025).jpg' } },
  { where: 'MG Road metro station, Bengaluru', line: 'MG Road, Bengaluru. The last metro was about to leave. We weren’t.', credit: { author: 'StoriesofKabeera', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:MG_Road_Metro_Station,_Bangalore.jpg' } },
  { where: 'Marathahalli Junction, Bengaluru', line: 'Marathahalli, Bengaluru. The traffic never slept. Neither did whoever was on call.', credit: { author: 'Ashwin Kumar', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', source: 'https://commons.wikimedia.org/wiki/File:Marathahalli_Junction_(8423100595).jpg' } },
];

/** City views used as backdrops. */
export const CITY_PHOTOS: { what: string; credit: PhotoCredit }[] = [
  { what: 'Vidhana Soudha, Bengaluru', credit: { author: 'Gpkp', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Vidhana_Soudha_in_night_1.jpg' } },
  { what: 'UB City, Bengaluru', credit: { author: 'Saad Faruque', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', source: 'https://commons.wikimedia.org/wiki/File:UB_City_(5392886532).jpg' } },
  { what: 'Cubbon Park, Bengaluru', credit: { author: 'Abhiman Singh', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en', source: 'https://commons.wikimedia.org/wiki/File:Cubbon_Park_(48186335396).jpg' } },
  { what: 'Nandi Hills', credit: { author: 'Nihal Alakkal', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', source: 'https://commons.wikimedia.org/wiki/File:Sun_Rising_scene_from_the_top_of_Nandi_Hills,_Banglore.jpg' } },
  ...OUTSIDE.map(({ where, credit }) => ({ what: where, credit })),
];
