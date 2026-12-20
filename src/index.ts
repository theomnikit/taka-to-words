/**
 * Taka to Words: Bangladeshi taka written out in Bengali and English on the lakh and crore scale,
 * with poisha, formal (শত/লক্ষ) and everyday (শো/লাখ) styles, and Bengali digits. Zero dependencies.
 */

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'] as const;
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'] as const;

function underHundred(n: number): string {
  if (n < 20) return ONES[n]!;
  const tens = TENS[Math.floor(n / 10)]!;
  const ones = ONES[n % 10]!;
  return ones ? `${tens} ${ones}` : tens;
}

function underThousand(n: number): string {
  const hundreds = Math.floor(n / 100);
  const tail = underHundred(n % 100);
  const head = hundreds ? `${ONES[hundreds]} Hundred` : '';
  return head && tail ? `${head} ${tail}` : head || tail;
}

const INDIAN_SCALE = [
  { value: 10_000_000, name: 'Crore' },
  { value: 100_000, name: 'Lakh' },
  { value: 1_000, name: 'Thousand' },
] as const;

function numberToWordsIndian(value: number): string {
  const n = Math.floor(Math.abs(value));
  if (!Number.isFinite(n) || n === 0) return 'Zero';
  const parts: string[] = [];
  let rest = n;
  for (const step of INDIAN_SCALE) {
    const count = Math.floor(rest / step.value);
    if (count > 0) {
      parts.push(`${count > 999 ? numberToWordsIndian(count) : underThousand(count)} ${step.name}`);
      rest -= count * step.value;
    }
  }
  if (rest > 0) parts.push(underThousand(rest));
  return parts.join(' ');
}

// prettier-ignore
export const BN_0_99 = [
  'শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়',
  'দশ', 'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ',
  'বিশ', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আঠাশ', 'উনত্রিশ',
  'ত্রিশ', 'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'উনচল্লিশ',
  'চল্লিশ', 'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'উনপঞ্চাশ',
  'পঞ্চাশ', 'একান্ন', 'বায়ান্ন', 'তিপান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপান্ন', 'সাতান্ন', 'আটান্ন', 'উনষাট',
  'ষাট', 'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'উনসত্তর',
  'সত্তর', 'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'উনআশি',
  'আশি', 'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'অষ্টআশি', 'উননব্বই',
  'নব্বই', 'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই',
] as const;

export const BN_STYLES = ['formal', 'everyday'] as const;
export type BnStyle = (typeof BN_STYLES)[number];
const SCALE: Record<BnStyle, { hundred: string; lakh: string }> = {
  formal: { hundred: 'শত', lakh: 'লক্ষ' },
  everyday: { hundred: 'শো', lakh: 'লাখ' },
};

function bnUnder1000(n: number, style: BnStyle): string {
  if (n === 0) return '';
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const head = h ? `${BN_0_99[h]}${SCALE[style].hundred}` : '';
  const tail = rest ? BN_0_99[rest]! : '';
  return head && tail ? `${head} ${tail}` : head || tail;
}

/** A whole number in Bengali words on the lakh and crore scale. */
export function bengaliNumber(value: number, style: BnStyle = 'formal'): string {
  const n = Math.floor(Math.abs(value));
  if (!Number.isFinite(n) || n === 0) return BN_0_99[0];
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1e3);
  const rest = n % 1e3;
  const parts: string[] = [];
  if (crore) parts.push(`${crore > 999 ? bengaliNumber(crore, style) : bnUnder1000(crore, style)} কোটি`);
  if (lakh) parts.push(`${BN_0_99[lakh]} ${SCALE[style].lakh}`);
  if (thousand) parts.push(`${BN_0_99[thousand]} হাজার`);
  if (rest) parts.push(bnUnder1000(rest, style));
  return parts.join(' ');
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
/** Latin digits -> Bengali digits (০-৯); everything else unchanged. */
export function toBengaliDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]!);
}

/** Lakh grouping: 12345678, 5 -> "1,23,45,678.05". */
export function groupLakh(units: number, poisha: number): string {
  const s = String(units);
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const head = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}` : last3;
  return poisha > 0 ? `${head}.${String(poisha).padStart(2, '0')}` : head;
}

export const MAX_AMOUNT = 9_999_999_999_999.99;

export interface TakaInput {
  amount: number;
  style: BnStyle;
  currencyWords: boolean;
  only: boolean;
  bengaliDigits: boolean;
}

export interface TakaResult {
  bengali: string;
  english: string;
  taka: number;
  poisha: number;
  negative: boolean;
  figure: string;
  rounded: number;
}

export function validateTaka(input: TakaInput): string | null {
  if (!input || typeof input.amount !== 'number' || !Number.isFinite(input.amount)) return 'Enter an amount in taka';
  if (input.amount < -MAX_AMOUNT || input.amount > MAX_AMOUNT) return 'That amount is too large to write out';
  if (!(BN_STYLES as readonly string[]).includes(input.style)) return 'Invalid style';
  return null;
}

export function takaToWords(input: TakaInput): TakaResult {
  const err = validateTaka(input);
  if (err) throw new RangeError(err);
  const total = Math.round(Number((Math.abs(input.amount) * 100).toPrecision(15)));
  const taka = Math.floor(total / 100);
  const poisha = total % 100;
  const negative = input.amount < 0 && total > 0;

  const bnParts = [bengaliNumber(taka, input.style)];
  if (input.currencyWords) bnParts.push('টাকা');
  if (poisha) bnParts.push(`${bengaliNumber(poisha, input.style)} পয়সা`);
  if (input.only) bnParts.push('মাত্র');
  let bengali = bnParts.join(' ');
  if (negative) bengali = `ঋণ ${bengali}`;

  const enParts: string[] = [];
  if (input.currencyWords) enParts.push('Taka');
  enParts.push(numberToWordsIndian(taka));
  if (poisha) enParts.push(`and ${numberToWordsIndian(poisha)} Poisha`);
  if (input.only) enParts.push('Only');
  let english = enParts.join(' ');
  if (negative) english = `Minus ${english}`;

  const plain = `${negative ? '-' : ''}৳${groupLakh(taka, poisha)}`;
  return { bengali, english, taka, poisha, negative, figure: input.bengaliDigits ? toBengaliDigits(plain) : plain, rounded: (negative ? -1 : 1) * (total / 100) };
}

export const DEFAULTS: TakaInput = { amount: 125_000, style: 'formal', currencyWords: true, only: true, bengaliDigits: true };

export const PRESETS = [15_500, 125_000, 4_50_000.5, 1_25_00_000] as const;

export function encodeShare(input: TakaInput): string {
  const err = validateTaka(input);
  if (err) throw new RangeError(err);
  const p = new URLSearchParams({ a: String(input.amount) });
  if (input.style !== 'formal') p.set('s', input.style);
  if (!input.currencyWords) p.set('t', '0');
  if (!input.only) p.set('o', '0');
  if (!input.bengaliDigits) p.set('d', 'latn');
  return p.toString();
}

export function decodeShare(search: string): TakaInput | null {
  const p = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  if (!p.has('a')) return null;
  const parsed: TakaInput = {
    amount: Number(p.get('a')),
    style: (p.get('s') ?? 'formal') as BnStyle,
    currencyWords: p.get('t') !== '0',
    only: p.get('o') !== '0',
    bengaliDigits: p.get('d') !== 'latn',
  };
  return validateTaka(parsed) ? null : parsed;
}
