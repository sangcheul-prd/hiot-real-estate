import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | null | undefined): string {
  if (!price) return '-';

  if (price >= 100000000) {
    return `${(price / 100000000).toFixed(1)}억`;
  } else if (price >= 10000) {
    return `${(price / 10000).toFixed(0)}만`;
  }
  return price.toString();
}

export function formatArea(sqm: number): string {
  const pyeong = (sqm / 3.3058).toFixed(1);
  return `${sqm}㎡ (${pyeong}평)`;
}

export function formatTransactionType(
  type: string,
  salePrice?: number,
  deposit?: number,
  monthlyRent?: number
): string {
  // 가격 정보가 없으면 단순히 타입만 반환
  if (salePrice === undefined && deposit === undefined && monthlyRent === undefined) {
    switch (type) {
      case 'SALE':
        return '매매';
      case 'JEONSE':
        return '전세';
      case 'MONTHLY_RENT':
        return '월세';
      case 'SHORT_RENT':
        return '단기임대';
      default:
        return type;
    }
  }
  
  // 가격 정보가 있으면 가격과 함께 반환
  switch (type) {
    case 'SALE':
      return `매매 ${formatPrice(salePrice)}`;
    case 'JEONSE':
      return `전세 ${formatPrice(deposit)}`;
    case 'MONTHLY_RENT':
      return `월세 ${formatPrice(deposit)}/${formatPrice(monthlyRent)}`;
    case 'SHORT_RENT':
      return `단기 ${formatPrice(deposit)}/${formatPrice(monthlyRent)}`;
    default:
      return type;
  }
}

export function formatPropertyType(type: string): string {
  const types: Record<string, string> = {
    APARTMENT: '아파트',
    OFFICETEL: '오피스텔',
    VILLA: '빌라',
    ONE_ROOM: '원룸',
    TWO_ROOM: '투룸',
    HOUSE: '단독주택',
    COMMERCIAL: '상가',
    OFFICE: '사무실',
    LAND: '토지',
    FACTORY: '공장',
  };
  return types[type] || type;
}
