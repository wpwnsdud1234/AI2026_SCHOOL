import { DishItem, NeisMealRow, ProcessedMeal, SchoolInfo } from '../types';

/**
 * Clean up HTML tags and entities in string
 */
function cleanText(text: string): string {
  if (!text) return '';
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

/**
 * Parse DDISH_NM from NEIS into structured DishItems
 * e.g. "현미밥<br/>쇠고기미역국 (5.6.16)<br/>돈육불고기 (1.5.6.10.13)"
 */
export function parseDishNm(rawDdish: string): DishItem[] {
  if (!rawDdish) return [];

  // Split by <br/> or newlines
  const rawLines = rawDdish.split(/<br\s*\/?>|\n/i);
  const items: DishItem[] = [];

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Match allergy information in parentheses at the end e.g. "(1.5.6.10)" or "(1, 5, 6)" or " (5)"
    const match = trimmed.match(/^(.*?)\s*[\(\[]([\d\.\,\s]+)[\)\]]\s*$/);
    if (match) {
      const name = match[1].trim();
      const allergyStr = match[2];
      // Split allergy numbers by dot, comma, or space
      const allergies = allergyStr
        .split(/[\.\,\s]+/)
        .map((num) => parseInt(num.trim(), 10))
        .filter((num) => !isNaN(num) && num > 0);

      items.push({ name, allergies });
    } else {
      // No allergy codes attached
      items.push({ name: trimmed, allergies: [] });
    }
  }

  return items;
}

/**
 * Parse NTR_INFO string from NEIS
 * e.g. "탄수화물(g) : 85.2<br/>단백질(g) : 32.1<br/>지방(g) : 18.4"
 */
export function parseNutrients(rawNtr?: string): { name: string; value: string }[] {
  if (!rawNtr) return [];

  const lines = rawNtr.split(/<br\s*\/?>|\n/i);
  const result: { name: string; value: string }[] = [];

  for (const line of lines) {
    const cleaned = line.trim();
    if (!cleaned) continue;

    const parts = cleaned.split(':');
    if (parts.length >= 2) {
      const name = parts[0].trim();
      const value = parts.slice(1).join(':').trim();
      result.push({ name, value });
    } else {
      result.push({ name: cleaned, value: '' });
    }
  }

  return result;
}

/**
 * Parse ORGC_INFO string from NEIS
 * e.g. "쌀 : 국내산<br/>배추 : 국내산"
 */
export function parseOrigins(rawOrgc?: string): { name: string; origin: string }[] {
  if (!rawOrgc) return [];

  const lines = rawOrgc.split(/<br\s*\/?>|\n/i);
  const result: { name: string; origin: string }[] = [];

  for (const line of lines) {
    const cleaned = line.trim();
    if (!cleaned) continue;

    const parts = cleaned.split(':');
    if (parts.length >= 2) {
      const name = parts[0].trim();
      const origin = parts.slice(1).join(':').trim();
      result.push({ name, origin });
    }
  }

  return result;
}

/**
 * Convert raw NeisMealRow into ProcessedMeal
 */
export function processMealRow(row: NeisMealRow): ProcessedMeal {
  return {
    typeCode: row.MMEAL_SC_CODE,
    typeName: row.MMEAL_SC_NM || (row.MMEAL_SC_CODE === '1' ? '조식' : row.MMEAL_SC_CODE === '2' ? '중식' : '석식'),
    dishes: parseDishNm(row.DDISH_NM),
    calorie: row.CAL_INFO || '',
    nutrients: parseNutrients(row.NTR_INFO),
    origins: parseOrigins(row.ORGC_INFO),
    rawDdish: row.DDISH_NM,
  };
}

/**
 * Fetch school meals from NEIS Open API
 */
export async function fetchMealData(
  officeCode: string,
  schoolCode: string,
  fromYmd: string,
  toYmd?: string
): Promise<NeisMealRow[]> {
  const endDate = toYmd || fromYmd;
  const isRange = fromYmd !== endDate;

  let url = `https://open.neis.go.kr/hub/mealServiceDietInfo?type=json&pIndex=1&pSize=100&ATPT_OFCDC_SC_CODE=${officeCode}&SD_SCHUL_CODE=${schoolCode}`;

  if (isRange) {
    url += `&MLSV_FROM_YMD=${fromYmd}&MLSV_TO_YMD=${endDate}`;
  } else {
    url += `&MLSV_YMD=${fromYmd}`;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`);
    }

    const data = await response.json();

    // Check NEIS response structure
    if (data.mealServiceDietInfo) {
      const rows: NeisMealRow[] = data.mealServiceDietInfo[1]?.row || [];
      return rows;
    }

    // Check if result was "INFO-200" (No data found e.g. weekend/holiday)
    if (data.RESULT) {
      if (data.RESULT.CODE === 'INFO-200') {
        return []; // Normal empty result
      }
      throw new Error(data.RESULT.MESSAGE || 'NEIS API 오류가 발생했습니다.');
    }

    return [];
  } catch (error: any) {
    console.error('NEIS API fetch error:', error);
    throw error;
  }
}

/**
 * Search schools by name using NEIS schoolInfo API
 */
export async function searchSchools(schoolName: string): Promise<SchoolInfo[]> {
  if (!schoolName || schoolName.trim().length < 2) {
    return [];
  }

  const encodedName = encodeURIComponent(schoolName.trim());
  const url = `https://open.neis.go.kr/hub/schoolInfo?type=json&pIndex=1&pSize=30&SCHUL_NM=${encodedName}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}`);
    }

    const data = await response.json();

    if (data.schoolInfo) {
      const rows = data.schoolInfo[1]?.row || [];
      return rows.map((r: any) => ({
        ATPT_OFCDC_SC_CODE: r.ATPT_OFCDC_SC_CODE,
        ATPT_OFCDC_SC_NM: r.ATPT_OFCDC_SC_NM,
        SD_SCHUL_CODE: r.SD_SCHUL_CODE,
        SCHUL_NM: r.SCHUL_NM,
        LCTN_SC_NM: r.LCTN_SC_NM,
        ORG_RDNMA: r.ORG_RDNMA,
        SCHUL_KND_SC_NM: r.SCHUL_KND_SC_NM,
      }));
    }

    return [];
  } catch (error) {
    console.error('School search error:', error);
    return [];
  }
}
