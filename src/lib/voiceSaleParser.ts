import type { KhataEntry, ParsedVoiceSale, ShopCurrentItem } from '@/types/kiranaiq';

interface AliasMapping {
  keywords: string[];
  canonicalName: string;
}

const KNOWN_ALIASES: AliasMapping[] = [
  {
    keywords: ['maaza', 'mazza', 'maza', 'maaaza', 'माज़ा', 'ಮಾಜಾ'],
    canonicalName: 'Maaza Mango Drink',
  },
  {
    keywords: ['amul kool', 'kool', 'cold coffee', 'कोल्ड कॉफी'],
    canonicalName: 'Amul Kool Cold Coffee (180ml)',
  },
  {
    keywords: ['dark fantasy', 'fantasy', 'choco biscuit', 'चोको बिस्कुट'],
    canonicalName: 'Sunfeast Dark Fantasy Choco Fill',
  },
  {
    keywords: ['amul milk', 'milk', 'doodh', 'dudh', 'दूध', 'ಹಾಲು'],
    canonicalName: 'Amul Milk 500ml',
  },
  {
    keywords: ['parle', 'parle-g', 'parleg', 'biscuit', 'biscuits', 'बिस्कुट', 'ಬಿಸ್ಕತ್ತು'],
    canonicalName: 'Parle-G Biscuits',
  },
  {
    keywords: ['tata tea', 'tea', 'chai', 'chaha', 'चाय', 'ಟೀ', 'ಚಹಾ'],
    canonicalName: 'Tata Tea 250g',
  },
  {
    keywords: ['bread', 'pav', 'ब्रेड', 'ಬ್ರೆಡ್'],
    canonicalName: 'Fresh Bread',
  },
  {
    keywords: ['egg', 'eggs', 'anda', 'ande', 'अंडा', 'अंडे', 'ಮೊಟ್ಟೆ'],
    canonicalName: 'Farm Eggs (6-Pack)',
  },
  {
    keywords: ['maggi', 'noodles', 'मैगी', 'ಮ್ಯಾಗಿ'],
    canonicalName: 'Maggi Masala 2-Minute Noodles',
  },
  {
    keywords: ['lays', 'chips', 'चिप्स'],
    canonicalName: "Lay's India's Magic Masala",
  },
  {
    keywords: ['lassi', 'लस्सी'],
    canonicalName: 'Amul Rose Lassi (200ml)',
  },
];

const QUESTION_OR_ADVICE_MARKERS = [
  '?',
  'what is',
  'what are',
  'which ',
  'should i',
  'how much profit',
  'trending',
  'trend',
  'kya lena',
  'kya laau',
  'kaun sa',
  'chahiye',
  'suggestion',
  'recommend',
  'ट्रेंड',
  'अगला',
  'ಮುಂದೆ',
  'ಟ್ರೆಂಡಿಂಗ್',
];

const SALE_ACTION_VERBS = [
  'gaya',
  'gya',
  'gayi',
  'becha',
  'bechi',
  'bik',
  'bika',
  'sold',
  'sale',
  'likh',
  'add',
  'गया',
  'बेचा',
  'बिका',
  'लिख',
  'ಮಾರಾಟ',
  'ಹೋಯಿತು',
];

const KHATA_MARKERS = [
  'khata',
  'khate',
  'udhaar',
  'udhar',
  'credit',
  'likh do',
  'likho',
  'खाता',
  'खाते',
  'उधार',
  'ಖಾತಾ',
  'ಉದರಿ',
];

const CURRENCY_MARKERS = [
  'rs',
  'rupaye',
  'rupay',
  'rupees',
  'rupee',
  'inr',
  '₹',
  'रुपये',
  'ರೂಪಾಯಿ',
];

const STOP_WORDS = new Set([
  'aj',
  'aaj',
  'today',
  'kal',
  'nka',
  'ka',
  'ki',
  'ke',
  'ko',
  'se',
  'mein',
  'rs',
  'rupaye',
  'rupay',
  'rupees',
  'rupee',
  'inr',
  'gaya',
  'gya',
  'gayi',
  'becha',
  'bechi',
  'bik',
  'bika',
  'sold',
  'sale',
  'add',
  'karo',
  'likh',
  'likho',
  'do',
  'khata',
  'khate',
  'udhaar',
  'udhar',
  'credit',
  'for',
  'of',
  'in',
  'to',
  'worth',
  'packet',
  'packets',
  'pack',
  'packs',
  'bottle',
  'bottles',
  'unit',
  'units',
  'pcs',
  'piece',
  'pieces',
  'आज',
  'का',
  'की',
  'के',
  'में',
  'रुपये',
  'गया',
  'बेचा',
  'बिका',
  'खाता',
  'खाते',
  'उधार',
  'लिख',
  'दो',
  'ಇಂದು',
  'ರೂಪಾಯಿ',
  'ಮಾರಾಟ',
  'ಹೋಯಿತು',
  'ಖಾತಾ',
  'ಉದರಿ',
]);

function toTitleCase(input: string): string {
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function findMatchingShelfItem(
  normalizedText: string,
  shelfItems: ShopCurrentItem[]
): { item?: ShopCurrentItem; canonical?: string } {
  for (const alias of KNOWN_ALIASES) {
    if (alias.keywords.some((kw) => normalizedText.includes(kw))) {
      const shelfMatch = shelfItems.find((s) => {
        const lowerName = s.name_en.toLowerCase();
        return (
          lowerName === alias.canonicalName.toLowerCase() ||
          alias.keywords.some((kw) => kw.length >= 3 && lowerName.includes(kw))
        );
      });
      return {
        item: shelfMatch,
        canonical: shelfMatch?.name_en ?? alias.canonicalName,
      };
    }
  }

  for (const shelf of shelfItems) {
    const words = shelf.name_en
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !/^\d/.test(w));
    if (words.some((w) => normalizedText.includes(w))) {
      return { item: shelf, canonical: shelf.name_en };
    }
  }

  return {};
}

function matchKhataCustomer(
  clean: string,
  lower: string,
  khataList: KhataEntry[]
): { customerName?: string; khataCustomerId?: string; matchedTokens: string[] } {
  for (const entry of khataList) {
    const nameTokens = entry.customer_name
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    if (nameTokens.some((tok) => new RegExp(`\\b${tok}\\b`, 'i').test(lower))) {
      return {
        customerName: entry.customer_name,
        khataCustomerId: entry.id,
        matchedTokens: nameTokens,
      };
    }
  }

  // Fallback extract name before "ke khate" / "khata" / "udhaar"
  const beforeKhate = clean.match(
    /^([a-zA-Z]{2,20})\s+(?:ke\s+khate|khate|khata|udhaar|udhar|\d+\s*(?:rs|rupaye|udhaar))/i
  );
  if (beforeKhate) {
    const candidate = beforeKhate[1].trim();
    if (!STOP_WORDS.has(candidate.toLowerCase())) {
      return {
        customerName: toTitleCase(candidate),
        matchedTokens: [candidate.toLowerCase()],
      };
    }
  }

  const inKhata = clean.match(/\bin\s+([a-zA-Z]{2,20})\s+khata\b/i);
  if (inKhata) {
    const candidate = inKhata[1].trim();
    return {
      customerName: toTitleCase(candidate),
      matchedTokens: [candidate.toLowerCase()],
    };
  }

  return { customerName: 'Regular Khata Customer', matchedTokens: [] };
}

export function parseVoiceSaleTranscript(
  rawTranscript: string,
  shelfItems: ShopCurrentItem[] = [],
  khataList: KhataEntry[] = []
): ParsedVoiceSale {
  const clean = rawTranscript.trim();
  const lower = clean.toLowerCase();

  if (
    !clean ||
    QUESTION_OR_ADVICE_MARKERS.some((marker) => lower.includes(marker))
  ) {
    return {
      isSaleIntent: false,
      product_name: '',
      total_amount_inr: 0,
      quantity: 1,
      sale_date: 'Today',
      payment_mode: 'cash',
      confidence: 'medium',
    };
  }

  const isKhata = KHATA_MARKERS.some((m) => lower.includes(m));
  const hasVerb = SALE_ACTION_VERBS.some(
    (v) =>
      new RegExp(`(^|\\s|[^a-z])${v}($|\\s|[^a-z])`, 'i').test(lower) ||
      lower.includes(v)
  );
  const hasCurrency = CURRENCY_MARKERS.some((c) => lower.includes(c));

  const numberMatches = Array.from(lower.matchAll(/\d+(?:\.\d+)?/g)).map((m) =>
    Math.round(Number(m[0]))
  );

  if (numberMatches.length === 0 || (!hasVerb && !hasCurrency && !isKhata)) {
    return {
      isSaleIntent: false,
      product_name: '',
      total_amount_inr: 0,
      quantity: 1,
      sale_date: 'Today',
      payment_mode: 'cash',
      confidence: 'medium',
    };
  }

  let totalAmount = 0;
  const currencyBefore = lower.match(/(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)/i);
  const currencyAfter = lower.match(
    /(\d+(?:\.\d+)?)\s*(?:rs\.?|rupaye|rupay|rupees|rupee|inr|₹|रुपये|ರೂಪಾಯಿ)/i
  );

  if (currencyAfter) {
    totalAmount = Math.round(Number(currencyAfter[1]));
  } else if (currencyBefore) {
    totalAmount = Math.round(Number(currencyBefore[1]));
  } else {
    totalAmount = Math.max(...numberMatches);
  }

  if (totalAmount <= 0) {
    return {
      isSaleIntent: false,
      product_name: '',
      total_amount_inr: 0,
      quantity: 1,
      sale_date: 'Today',
      payment_mode: 'cash',
      confidence: 'medium',
    };
  }

  let quantity = 1;
  const qtyWithUnitMatch = lower.match(
    /\b(\d+)\s+(?:packets?|packs?|bottles?|pcs?|pieces?|units?)\b/i
  );
  if (qtyWithUnitMatch) {
    const parsedQty = Number(qtyWithUnitMatch[1]);
    if (parsedQty >= 1 && parsedQty <= 100 && parsedQty !== totalAmount) {
      quantity = parsedQty;
    }
  } else if (numberMatches.length >= 2) {
    const otherNum = numberMatches.find(
      (n) => n !== totalAmount && n >= 1 && n <= 50
    );
    if (otherNum) {
      quantity = otherNum;
    }
  }

  const khataMatch = isKhata
    ? matchKhataCustomer(clean, lower, khataList)
    : { matchedTokens: [] };

  const matched = findMatchingShelfItem(lower, shelfItems);
  let productName = matched.canonical ?? '';

  if (!productName) {
    const customerTokenSet = new Set(khataMatch.matchedTokens);
    const residualWords = clean
      .replace(/[₹.,!]/g, ' ')
      .split(/\s+/)
      .filter((token) => {
        const low = token.toLowerCase();
        if (!low || /^\d+$/.test(low)) return false;
        if (STOP_WORDS.has(low)) return false;
        if (customerTokenSet.has(low)) return false;
        return true;
      });
    productName =
      residualWords.length > 0
        ? toTitleCase(residualWords.join(' '))
        : isKhata
        ? 'Counter Khata Entry'
        : 'Counter Sale Item';
  }

  return {
    isSaleIntent: true,
    product_name: productName,
    matched_item_id: matched.item?.id,
    total_amount_inr: totalAmount,
    quantity,
    sale_date: 'Today',
    payment_mode: isKhata ? 'khata' : 'cash',
    customer_name: khataMatch.customerName,
    khata_customer_id: khataMatch.khataCustomerId,
    confidence: matched.canonical || isKhata ? 'high' : 'medium',
  };
}
