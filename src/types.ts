export interface SchoolInfo {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  LCTN_SC_NM?: string;
  ORG_RDNMA?: string;
  SCHUL_KND_SC_NM?: string;
}

export interface NeisMealRow {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  MMEAL_SC_CODE: string; // "1": 조식, "2": 중식, "3": 석식
  MMEAL_SC_NM: string;
  MLSV_YMD: string; // YYYYMMDD
  MLSV_FND_YMD?: string;
  DDISH_NM: string; // 메뉴 string with <br/> and allergy info e.g. "현미밥<br/>미역국 (5.6)"
  ORGC_INFO?: string; // 원산지
  CAL_INFO?: string; // 칼로리 e.g. "650.5 Kcal"
  NTR_INFO?: string; // 영양정보
}

export interface DishItem {
  name: string;
  allergies: number[];
}

export interface ProcessedMeal {
  typeCode: string; // "1", "2", "3"
  typeName: string; // "조식", "중식", "석식"
  dishes: DishItem[];
  calorie: string;
  nutrients: { name: string; value: string }[];
  origins: { name: string; origin: string }[];
  rawDdish: string;
}

export interface DayMealData {
  date: string; // YYYYMMDD
  dateFormatted: string; // YYYY-MM-DD
  meals: ProcessedMeal[];
  loading: boolean;
  error?: string;
}

export const ALLERGY_MAP: Record<number, string> = {
  1: '난류(계란)',
  2: '우유',
  3: '메밀',
  4: '땅콩',
  5: '대두',
  6: '밀',
  7: '고등어',
  8: '게',
  9: '새우',
  10: '돼지고기',
  11: '복숭아',
  12: '토마토',
  13: '아황산류',
  14: '호두',
  15: '닭고기',
  16: '쇠고기',
  17: '오징어',
  18: '조개류(굴,전복,홍합 등)',
  19: '잣',
};

// Default school requested in prompt URL (부산소프트웨어마이스터고등학교 C10 / 7150111)
export const DEFAULT_SCHOOL: SchoolInfo = {
  ATPT_OFCDC_SC_CODE: 'C10',
  ATPT_OFCDC_SC_NM: '부산광역시교육청',
  SD_SCHUL_CODE: '7150111',
  SCHUL_NM: '부산소프트웨어마이스터고등학교',
  LCTN_SC_NM: '부산광역시',
};
