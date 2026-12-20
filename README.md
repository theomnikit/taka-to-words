# taka-to-words

Bangladeshi taka in Bengali and English words on the lakh and crore scale, with poisha, cheque-style `টাকা ... মাত্র` / `Taka ... Only`, and Bengali digits (`০-৯`). Pure TypeScript, zero dependencies, ESM and CommonJS.

## Install

```sh
npm install taka-to-words
```

## Usage

```ts
import { takaToWords, bengaliNumber, groupLakh, toBengaliDigits } from 'taka-to-words';

// 1. Cheque line in Bengali and English (formal style: শত/লক্ষ)
takaToWords({ amount: 125000, style: 'formal', currencyWords: true, only: true, bengaliDigits: true });
// { bengali: "এক লক্ষ পঁচিশ হাজার টাকা মাত্র", english: "Taka One Lakh Twenty Five Thousand Only", figure: "৳১,২৫,০০০", ... }

// 2. Everyday style (শো/লাখ) with poisha
takaToWords({ amount: 450000.5, style: 'everyday', currencyWords: true, only: true, bengaliDigits: false });
// { bengali: "চার লাখ পঞ্চাশ হাজার টাকা পঞ্চাশ পয়সা মাত্র", figure: "৳4,50,000.50", ... }

// 3. Number-only helper and lakh grouping
bengaliNumber(12345678); // "এক কোটি তেইশ লক্ষ পঁয়তাল্লিশ হাজার ছয়শত আটাত্তর"
toBengaliDigits(groupLakh(12345678, 5)); // "১,২৩,৪৫,৬৭৮.০৫"
```

Live tool: https://theomnikit.com/money/taka-to-words

## License

MIT © 2026 theomnikit
