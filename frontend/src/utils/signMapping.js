/**
 * Signify.AI - Sign Language Mapping & Tokenizer Utility
 * Maps standard English Alphabet (A-Z) and Space to fingerspelling representative images.
 */

export const SIGN_DICTIONARY = {
  A: {
    char: 'A',
    name: 'Letter A',
    image: '/signs/A.jpg',
    hint: 'Closed fist with thumb upright against index side',
    category: 'Vowel'
  },
  B: {
    char: 'B',
    name: 'Letter B',
    image: '/signs/B.jpg',
    hint: 'Flat palm upright with four fingers together, thumb folded across palm',
    category: 'Consonant'
  },
  C: {
    char: 'C',
    name: 'Letter C',
    image: '/signs/C.jpg',
    hint: 'Curved fingers and thumb forming a "C" shape',
    category: 'Consonant'
  },
  D: {
    char: 'D',
    name: 'Letter D',
    image: '/signs/D.jpg',
    hint: 'Index finger pointing straight up, thumb touching middle finger in circle',
    category: 'Consonant'
  },
  E: {
    char: 'E',
    name: 'Letter E',
    image: '/signs/E.jpg',
    hint: 'Fingers curled inward to touch the thumb tip',
    category: 'Vowel'
  },
  F: {
    char: 'F',
    name: 'Letter F',
    image: '/signs/F.jpg',
    hint: 'Index finger and thumb form a circle, other 3 fingers extended upright',
    category: 'Consonant'
  },
  G: {
    char: 'G',
    name: 'Letter G',
    image: '/signs/G.jpg',
    hint: 'Index finger and thumb extended horizontally parallel to ground',
    category: 'Consonant'
  },
  H: {
    char: 'H',
    name: 'Letter H',
    image: '/signs/H.jpg',
    hint: 'Index and middle fingers extended together horizontally',
    category: 'Consonant'
  },
  I: {
    char: 'I',
    name: 'Letter I',
    image: '/signs/I.jpg',
    hint: 'Pinky finger extended upright, other fingers closed in fist',
    category: 'Vowel'
  },
  J: {
    char: 'J',
    name: 'Letter J',
    image: '/signs/J.jpg',
    hint: 'Pinky finger extended while tracing a "J" curve in the air',
    category: 'Consonant'
  },
  K: {
    char: 'K',
    name: 'Letter K',
    image: '/signs/K.jpg',
    hint: 'Index and middle fingers in a "V" with thumb resting between them',
    category: 'Consonant'
  },
  L: {
    char: 'L',
    name: 'Letter L',
    image: '/signs/L.jpg',
    hint: 'Thumb and index finger at 90-degree right angle forming an "L"',
    category: 'Consonant'
  },
  M: {
    char: 'M',
    name: 'Letter M',
    image: '/signs/M.jpg',
    hint: 'Thumb tucked under first three fingers across the palm',
    category: 'Consonant'
  },
  N: {
    char: 'N',
    name: 'Letter N',
    image: '/signs/N.jpg',
    hint: 'Thumb tucked under first two fingers (index & middle)',
    category: 'Consonant'
  },
  O: {
    char: 'O',
    name: 'Letter O',
    image: '/signs/O.jpg',
    hint: 'All fingertips touch thumb tip forming a circular "O"',
    category: 'Vowel'
  },
  P: {
    char: 'P',
    name: 'Letter P',
    image: '/signs/P.jpg',
    hint: 'Downwards pointed "K" formation with index straight and middle down',
    category: 'Consonant'
  },
  Q: {
    char: 'Q',
    name: 'Letter Q',
    image: '/signs/Q.jpg',
    hint: 'Thumb and index finger pointing downwards together',
    category: 'Consonant'
  },
  R: {
    char: 'R',
    name: 'Letter R',
    image: '/signs/R.jpg',
    hint: 'Index and middle fingers crossed over each other',
    category: 'Consonant'
  },
  S: {
    char: 'S',
    name: 'Letter S',
    image: '/signs/S.jpg',
    hint: 'Fist with thumb wrapped across the front of curled fingers',
    category: 'Consonant'
  },
  T: {
    char: 'T',
    name: 'Letter T',
    image: '/signs/T.jpg',
    hint: 'Thumb tucked between index and middle finger in fist',
    category: 'Consonant'
  },
  U: {
    char: 'U',
    name: 'Letter U',
    image: '/signs/U.jpg',
    hint: 'Index and middle fingers pointing straight up side by side',
    category: 'Vowel'
  },
  V: {
    char: 'V',
    name: 'Letter V',
    image: '/signs/V.jpg',
    hint: 'Index and middle fingers spread in a peace/victory sign',
    category: 'Consonant'
  },
  W: {
    char: 'W',
    name: 'Letter W',
    image: '/signs/W.jpg',
    hint: 'Three fingers (index, middle, ring) held upright in "W" shape',
    category: 'Consonant'
  },
  X: {
    char: 'X',
    name: 'Letter X',
    image: '/signs/X.jpg',
    hint: 'Index finger hooked/crooked, other fingers closed in fist',
    category: 'Consonant'
  },
  Y: {
    char: 'Y',
    name: 'Letter Y',
    image: '/signs/Y.jpg',
    hint: 'Thumb and pinky extended out in "shaka / phone" hand shape',
    category: 'Consonant'
  },
  Z: {
    char: 'Z',
    name: 'Letter Z',
    image: '/signs/Z.jpg',
    hint: 'Index finger traces a "Z" zig-zag trajectory in the air',
    category: 'Consonant'
  },
  ' ': {
    char: ' ',
    name: 'Space Pause',
    image: '/signs/SPACE.jpg',
    hint: 'Natural pause between fingerspelled words',
    category: 'Pause'
  }
};

export const QUICK_PRESETS = [
  'HELLO',
  'THANK YOU',
  'SIGNIFY AI',
  'WELCOME',
  'GOOD MORNING',
  'PEACE',
  'HOW ARE YOU'
];

/**
 * Parses any input string into normalized sign tokens.
 * Handles uppercase conversion, spaces, and identifies ignored characters.
 */
export function tokenizeInputText(input) {
  if (!input || typeof input !== 'string') {
    return { tokens: [], rawText: '', validLettersCount: 0, ignoredChars: [] };
  }

  const normalized = input.trim();
  const tokens = [];
  const ignoredChars = [];
  let validLettersCount = 0;

  for (let i = 0; i < normalized.length; i++) {
    const rawChar = normalized[i];
    const upper = rawChar.toUpperCase();

    if (upper === ' ') {
      // Avoid consecutive duplicate spaces
      if (tokens.length > 0 && tokens[tokens.length - 1].isSpace) {
        continue;
      }
      tokens.push({
        id: `space-${i}`,
        char: '␣',
        rawChar: ' ',
        isSpace: true,
        isValid: true,
        name: 'Space / Word Break',
        image: SIGN_DICTIONARY[' ']?.image || '/signs/SPACE.jpg',
        hint: 'Pause between words',
        category: 'Pause'
      });
    } else if (SIGN_DICTIONARY[upper]) {
      tokens.push({
        id: `token-${upper}-${i}`,
        char: upper,
        rawChar: rawChar,
        isSpace: false,
        isValid: true,
        name: SIGN_DICTIONARY[upper].name,
        image: SIGN_DICTIONARY[upper].image,
        hint: SIGN_DICTIONARY[upper].hint,
        category: SIGN_DICTIONARY[upper].category
      });
      validLettersCount++;
    } else {
      // Unsupported character (punctuation, numbers, special symbols)
      if (!ignoredChars.includes(rawChar)) {
        ignoredChars.push(rawChar);
      }
    }
  }

  return {
    tokens,
    rawText: normalized,
    validLettersCount,
    ignoredChars
  };
}
