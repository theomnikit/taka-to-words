import { describe, it, expect } from 'vitest';
import { BN_0_99, bengaliNumber, takaToWords, toBengaliDigits, groupLakh, validateTaka, encodeShare, decodeShare, DEFAULTS, MAX_AMOUNT, PRESETS } from '../src/index';

describe('hand-written words for a cheque', () => {
  it('spells the numbers people check', () => {
    expect(BN_0_99[20]).toBe('বিশ');
    expect(bengaliNumber(20)).toBe('বিশ');
    expect(bengaliNumber(100)).toBe('একশত');
    expect(bengaliNumber(500)).toBe('পাঁচশত');
    expect(bengaliNumber(1_000)).toBe('এক হাজার');
    expect(bengaliNumber(1_001)).toBe('এক হাজার এক');
    expect(bengaliNumber(1_25_000)).toBe('এক লক্ষ পঁচিশ হাজার');
    expect(bengaliNumber(1_25_000, 'everyday')).toBe('এক লাখ পঁচিশ হাজার');
    expect(bengaliNumber(10_00_000)).toBe('দশ লক্ষ');
    expect(bengaliNumber(1_00_00_000)).toBe('এক কোটি');
    expect(bengaliNumber(1_23_45_678)).toBe('এক কোটি তেইশ লক্ষ পঁয়তাল্লিশ হাজার ছয়শত আটাত্তর');
  });
  it('keeps counting in crore above a hundred crore', () => {
    expect(bengaliNumber(1e9)).toBe('একশত কোটি');
    expect(bengaliNumber(1e10)).toBe('এক হাজার কোটি');
    expect(bengaliNumber(99_999_99_99_99_999)).toBe('নিরানব্বই লক্ষ নিরানব্বই হাজার নয়শত নিরানব্বই কোটি নিরানব্বই লক্ষ নিরানব্বই হাজার নয়শত নিরানব্বই');
  });
});

describe('taka amounts', () => {
  it('writes the cheque line in Bengali and English: hand-worked 1,25,000', () => {
    const r = takaToWords(DEFAULTS);
    expect(r.bengali).toBe('এক লক্ষ পঁচিশ হাজার টাকা মাত্র');
    expect(r.english).toBe('Taka One Lakh Twenty Five Thousand Only');
    expect(r.figure).toBe('৳১,২৫,০০০');
  });
  it('adds the poisha, singular-free in Bengali', () => {
    const r = takaToWords({ ...DEFAULTS, amount: 4_50_000.5 });
    expect(r.bengali).toBe('চার লক্ষ পঞ্চাশ হাজার টাকা পঞ্চাশ পয়সা মাত্র');
    expect(r.english).toBe('Taka Four Lakh Fifty Thousand and Fifty Poisha Only');
    expect(r.figure).toBe('৳৪,৫০,০০০.৫০');
  });
  it('drops টাকা and মাত্র when asked, uses Latin digits, and writes zero and negatives', () => {
    expect(takaToWords({ ...DEFAULTS, amount: 21, currencyWords: false, only: false }).bengali).toBe('একুশ');
    expect(takaToWords({ ...DEFAULTS, amount: 1_500, bengaliDigits: false }).figure).toBe('৳1,500');
    expect(takaToWords({ ...DEFAULTS, amount: 0 }).bengali).toBe('শূন্য টাকা মাত্র');
    const n = takaToWords({ ...DEFAULTS, amount: -250.25 });
    expect(n.bengali).toBe('ঋণ দুইশত পঞ্চাশ টাকা পঁচিশ পয়সা মাত্র');
    expect(n.english).toBe('Minus Taka Two Hundred Fifty and Twenty Five Poisha Only');
  });
  it('rounds to the poisha without float drift', () => {
    expect(takaToWords({ ...DEFAULTS, amount: 1.005 }).poisha).toBe(1);
    expect(takaToWords({ ...DEFAULTS, amount: 1_234.567 })).toMatchObject({ taka: 1_234, poisha: 57 });
  });
  it('digits and grouping', () => {
    expect(toBengaliDigits('0123456789')).toBe('০১২৩৪৫৬৭৮৯');
    expect(groupLakh(12_345_678, 5)).toBe('1,23,45,678.05');
    expect(groupLakh(999, 0)).toBe('999');
  });
});

describe('validation and share links', () => {
  it('rejects what cannot be written', () => {
    expect(validateTaka(DEFAULTS)).toBeNull();
    expect(validateTaka({ ...DEFAULTS, amount: Number.NaN })).toBe('Enter an amount in taka');
    expect(validateTaka({ ...DEFAULTS, amount: MAX_AMOUNT * 10 })).toBe('That amount is too large to write out');
  });
  it('round-trips the share link', () => {
    const s = { amount: 4_50_000.5, style: 'everyday', currencyWords: false, only: true, bengaliDigits: false } as const;
    expect(decodeShare(encodeShare(s))).toEqual(s);
    expect(encodeShare(DEFAULTS)).toBe('a=125000');
    expect(decodeShare('s=formal')).toBeNull();
    expect(decodeShare('a=5&s=x')).toBeNull();
  });
  it('examples are valid', () => {
    for (const a of PRESETS) expect(validateTaka({ ...DEFAULTS, amount: a })).toBeNull();
  });
});
