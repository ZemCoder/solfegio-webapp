// Интервалы и их данные
const intervals = {
  0: { name: 'Прима', shortName: 'ч1', semitones: 0 },
  1: { name: 'Малая секунда', shortName: 'м2', semitones: 1 },
  2: { name: 'Большая секунда', shortName: 'б2', semitones: 2 },
  3: { name: 'Малая терция', shortName: 'м3', semitones: 3 },
  4: { name: 'Большая терция', shortName: 'б3', semitones: 4 },
  5: { name: 'Чистая кварта', shortName: 'ч4', semitones: 5 },
  6: { name: 'Тритон', shortName: 'ув4/ум5', semitones: 6 },
  7: { name: 'Чистая квинта', shortName: 'ч5', semitones: 7 },
  8: { name: 'Малая секста', shortName: 'м6', semitones: 8 },
  9: { name: 'Большая секста', shortName: 'б6', semitones: 9 },
  10: { name: 'Малая септима', shortName: 'м7', semitones: 10 },
  11: { name: 'Большая септима', shortName: 'б7', semitones: 11 },
  12: { name: 'Октава', shortName: 'ч8', semitones: 12 }
};

const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const notesWithFlats = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const goodStartingNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B', 'Db', 'Eb', 'Gb', 'Ab', 'Bb'];

const allNoteNames = {
  'C': 'До', 'C#': 'До#', 'Db': 'Реb', 'D': 'Ре', 'D#': 'Ре#', 'Eb': 'Миb',
  'E': 'Ми', 'F': 'Фа', 'F#': 'Фа#', 'Gb': 'Сольb', 'G': 'Соль',
  'G#': 'Соль#', 'Ab': 'Ляb', 'A': 'Ля', 'A#': 'Ля#', 'Bb': 'Сиb', 'B': 'Си'
};

const intervalNoteNames = {
  'C': {
    0: { note: 'C', name: 'До' },
    1: { note: 'Db', name: 'Реb' },
    2: { note: 'D', name: 'Ре' },
    3: { note: 'Eb', name: 'Миb' },
    4: { note: 'E', name: 'Ми' },
    5: { note: 'F', name: 'Фа' },
    6: { note: 'F#', name: 'Фа#', alt: 'Gb', altName: 'Сольb' },  // F# is aug4 (C-D-E-F), Gb is dim5 (C-D-E-F-G)
    7: { note: 'G', name: 'Соль' },
    8: { note: 'Ab', name: 'Ляb' },
    9: { note: 'A', name: 'Ля' },
    10: { note: 'Bb', name: 'Сиb' },
    11: { note: 'B', name: 'Си' },
    12: { note: 'C', name: 'До' }
  },
  'C#': {
    0: { note: 'C#', name: 'До#' },
    1: { note: 'D', name: 'Ре' },
    2: { note: 'D#', name: 'Ре#' },
    3: { note: 'E', name: 'Ми' },
    4: { note: 'F', name: 'Фа' },
    5: { note: 'F#', name: 'Фа#' },
    6: { note: 'G', name: 'Соль' },  // G is dim5 from C# (5 steps: C-D-E-F-G)
    7: { note: 'G#', name: 'Соль#' },
    8: { note: 'A', name: 'Ля' },
    9: { note: 'A#', name: 'Ля#' },
    10: { note: 'B', name: 'Си' },
    11: { note: 'C', name: 'До' },
    12: { note: 'C#', name: 'До#' }
  },
  'D': {
    0: { note: 'D', name: 'Ре' },
    1: { note: 'Eb', name: 'Миb' },
    2: { note: 'E', name: 'Ми' },
    3: { note: 'F', name: 'Фа' },
    4: { note: 'F#', name: 'Фа#' },
    5: { note: 'G', name: 'Соль' },
    6: { note: 'G#', name: 'Соль#', alt: 'Ab', altName: 'Ляb' },  // G# is aug4 (D-E-F-G), Ab is dim5 (D-E-F-G-A)
    7: { note: 'A', name: 'Ля' },
    8: { note: 'Bb', name: 'Сиb' },
    9: { note: 'B', name: 'Си' },
    10: { note: 'C', name: 'До' },
    11: { note: 'C#', name: 'До#' },
    12: { note: 'D', name: 'Ре' }
  },
  'D#': {
    0: { note: 'D#', name: 'Ре#' },
    1: { note: 'E', name: 'Ми' },
    2: { note: 'F', name: 'Фа' },
    3: { note: 'F#', name: 'Фа#' },
    4: { note: 'G', name: 'Соль' },
    5: { note: 'G#', name: 'Соль#' },
    6: { note: 'A', name: 'Ля' },  // A is dim5 from D# (5 steps: D-E-F-G-A)
    7: { note: 'A#', name: 'Ля#' },
    8: { note: 'B', name: 'Си' },
    9: { note: 'C', name: 'До' },
    10: { note: 'C#', name: 'До#' },
    11: { note: 'D', name: 'Ре' },
    12: { note: 'D#', name: 'Ре#' }
  },
  'Eb': {
    0: { note: 'Eb', name: 'Миb' },
    1: { note: 'E', name: 'Ми' },
    2: { note: 'F', name: 'Фа' },
    3: { note: 'Gb', name: 'Сольb' },
    4: { note: 'G', name: 'Соль' },
    5: { note: 'Ab', name: 'Ляb' },
    6: { note: 'A', name: 'Ля' },  // Only A as aug4 from Eb
    7: { note: 'Bb', name: 'Сиb' },
    8: { note: 'B', name: 'Си' },
    9: { note: 'C', name: 'До' },
    10: { note: 'Db', name: 'Реb' },
    11: { note: 'D', name: 'Ре' },
    12: { note: 'Eb', name: 'Миb' }
  },
  'E': {
    0: { note: 'E', name: 'Ми' },
    1: { note: 'F', name: 'Фа' },
    2: { note: 'F#', name: 'Фа#' },
    3: { note: 'G', name: 'Соль' },
    4: { note: 'G#', name: 'Соль#' },
    5: { note: 'A', name: 'Ля' },
    6: { note: 'A#', name: 'Ля#', alt: 'Bb', altName: 'Сиb' },  // A# is aug4 (4 steps: E-F-G-A), Bb is dim5 (5 steps: E-F-G-A-B)
    7: { note: 'B', name: 'Си' },
    8: { note: 'C', name: 'До' },
    9: { note: 'C#', name: 'До#' },
    10: { note: 'D', name: 'Ре' },
    11: { note: 'D#', name: 'Ре#' },
    12: { note: 'E', name: 'Ми' }
  },
  'F': {
    0: { note: 'F', name: 'Фа' },
    1: { note: 'Gb', name: 'Сольb' },
    2: { note: 'G', name: 'Соль' },
    3: { note: 'Ab', name: 'Ляb' },
    4: { note: 'A', name: 'Ля' },
    5: { note: 'Bb', name: 'Сиb' },
    6: { note: 'B', name: 'Си' },  // B is aug4 from F (F-G-A-B = 4 steps)
    7: { note: 'C', name: 'До' },
    8: { note: 'Db', name: 'Реb' },
    9: { note: 'D', name: 'Ре' },
    10: { note: 'Eb', name: 'Миb' },
    11: { note: 'E', name: 'Ми' },
    12: { note: 'F', name: 'Фа' }
  },
  'F#': {
    0: { note: 'F#', name: 'Фа#' },
    1: { note: 'G', name: 'Соль' },
    2: { note: 'G#', name: 'Соль#' },
    3: { note: 'A', name: 'Ля' },
    4: { note: 'A#', name: 'Ля#' },
    5: { note: 'B', name: 'Си' },
    6: { note: 'C', name: 'До' },  // C is dim5 from F# (5 steps: F-G-A-B-C)
    7: { note: 'C#', name: 'До#' },
    8: { note: 'D', name: 'Ре' },
    9: { note: 'D#', name: 'Ре#' },
    10: { note: 'E', name: 'Ми' },
    11: { note: 'F', name: 'Фа' },
    12: { note: 'F#', name: 'Фа#' }
  },
  'G': {
    0: { note: 'G', name: 'Соль' },
    1: { note: 'Ab', name: 'Ляb' },
    2: { note: 'A', name: 'Ля' },
    3: { note: 'Bb', name: 'Сиb' },
    4: { note: 'B', name: 'Си' },
    5: { note: 'C', name: 'До' },
    6: { note: 'C#', name: 'До#', alt: 'Db', altName: 'Реb' },  // C# is aug4 (G-A-B-C), Db is dim5 (G-A-B-C-D)
    7: { note: 'D', name: 'Ре' },
    8: { note: 'Eb', name: 'Миb' },
    9: { note: 'E', name: 'Ми' },
    10: { note: 'F', name: 'Фа' },
    11: { note: 'F#', name: 'Фа#' },
    12: { note: 'G', name: 'Соль' }
  },
  'G#': {
    0: { note: 'G#', name: 'Соль#' },
    1: { note: 'A', name: 'Ля' },
    2: { note: 'A#', name: 'Ля#' },
    3: { note: 'B', name: 'Си' },
    4: { note: 'C', name: 'До' },
    5: { note: 'C#', name: 'До#' },
    6: { note: 'D', name: 'Ре' },  // D is dim5 from G# (5 steps: G-A-B-C-D)
    7: { note: 'D#', name: 'Ре#' },
    8: { note: 'E', name: 'Ми' },
    9: { note: 'F', name: 'Фа' },
    10: { note: 'F#', name: 'Фа#' },
    11: { note: 'G', name: 'Соль' },
    12: { note: 'G#', name: 'Соль#' }
  },
  'A': {
    0: { note: 'A', name: 'Ля' },
    1: { note: 'Bb', name: 'Сиb' },
    2: { note: 'B', name: 'Си' },
    3: { note: 'C', name: 'До' },
    4: { note: 'C#', name: 'До#' },
    5: { note: 'D', name: 'Ре' },
    6: { note: 'D#', name: 'Ре#', alt: 'Eb', altName: 'Миb' },  // D# is aug4 (A-B-C-D), Eb is dim5 (A-B-C-D-E)
    7: { note: 'E', name: 'Ми' },
    8: { note: 'F', name: 'Фа' },
    9: { note: 'F#', name: 'Фа#' },
    10: { note: 'G', name: 'Соль' },
    11: { note: 'G#', name: 'Соль#' },
    12: { note: 'A', name: 'Ля' }
  },
  'A#': {
    0: { note: 'A#', name: 'Ля#' },
    1: { note: 'B', name: 'Си' },
    2: { note: 'C', name: 'До' },
    3: { note: 'C#', name: 'До#' },
    4: { note: 'D', name: 'Ре' },
    5: { note: 'D#', name: 'Ре#' },
    6: { note: 'E', name: 'Ми' },  // E is dim5 from A# (5 steps: A-B-C-D-E)
    7: { note: 'F', name: 'Фа' },
    8: { note: 'F#', name: 'Фа#' },
    9: { note: 'G', name: 'Соль' },
    10: { note: 'G#', name: 'Соль#' },
    11: { note: 'A', name: 'Ля' },
    12: { note: 'A#', name: 'Ля#' }
  },
  'Bb': {
    0: { note: 'Bb', name: 'Сиb' },
    1: { note: 'B', name: 'Си' },
    2: { note: 'C', name: 'До' },
    3: { note: 'Db', name: 'Реb' },
    4: { note: 'D', name: 'Ре' },
    5: { note: 'Eb', name: 'Миb' },
    6: { note: 'E', name: 'Ми' },  // Only E as aug4 from Bb
    7: { note: 'F', name: 'Фа' },
    8: { note: 'Gb', name: 'Сольb' },
    9: { note: 'G', name: 'Соль' },
    10: { note: 'Ab', name: 'Ляb' },
    11: { note: 'A', name: 'Ля' },
    12: { note: 'Bb', name: 'Сиb' }
  },
  'Db': {
    0: { note: 'Db', name: 'Реb' },
    1: { note: 'D', name: 'Ре' },
    2: { note: 'Eb', name: 'Миb' },
    3: { note: 'E', name: 'Ми' },
    4: { note: 'F', name: 'Фа' },
    5: { note: 'Gb', name: 'Сольb' },
    6: { note: 'G', name: 'Соль' },  // Only G as aug4 from Db
    7: { note: 'Ab', name: 'Ляb' },
    8: { note: 'A', name: 'Ля' },
    9: { note: 'Bb', name: 'Сиb' },
    10: { note: 'B', name: 'Си' },
    11: { note: 'C', name: 'До' },
    12: { note: 'Db', name: 'Реb' }
  },
  'Gb': {
    0: { note: 'Gb', name: 'Сольb' },
    1: { note: 'G', name: 'Соль' },
    2: { note: 'Ab', name: 'Ляb' },
    3: { note: 'A', name: 'Ля' },
    4: { note: 'Bb', name: 'Сиb' },
    5: { note: 'B', name: 'Си' },
    6: { note: 'C', name: 'До' },  // Only C as aug4 from Gb
    7: { note: 'Db', name: 'Реb' },
    8: { note: 'D', name: 'Ре' },
    9: { note: 'Eb', name: 'Миb' },
    10: { note: 'E', name: 'Ми' },
    11: { note: 'F', name: 'Фа' },
    12: { note: 'Gb', name: 'Сольb' }
  },
  'Ab': {
    0: { note: 'Ab', name: 'Ляb' },
    1: { note: 'A', name: 'Ля' },
    2: { note: 'Bb', name: 'Сиb' },
    3: { note: 'B', name: 'Си' },
    4: { note: 'C', name: 'До' },
    5: { note: 'Db', name: 'Реb' },
    6: { note: 'D', name: 'Ре' },  // Only D as aug4 from Ab
    7: { note: 'Eb', name: 'Миb' },
    8: { note: 'E', name: 'Ми' },
    9: { note: 'F', name: 'Фа' },
    10: { note: 'Gb', name: 'Сольb' },
    11: { note: 'G', name: 'Соль' },
    12: { note: 'Ab', name: 'Ляb' }
  },
  'B': {
    0: { note: 'B', name: 'Си' },
    1: { note: 'C', name: 'До' },
    2: { note: 'C#', name: 'До#' },
    3: { note: 'D', name: 'Ре' },
    4: { note: 'D#', name: 'Ре#' },
    5: { note: 'E', name: 'Ми' },
    6: { note: 'F', name: 'Фа' },  // F is dim5 from B (B-C-D-E-F = 5 steps)
    7: { note: 'F#', name: 'Фа#' },
    8: { note: 'G', name: 'Соль' },
    9: { note: 'G#', name: 'Соль#' },
    10: { note: 'A', name: 'Ля' },
    11: { note: 'A#', name: 'Ля#' },
    12: { note: 'B', name: 'Си' }
  }
};

// Проблемные интервалы
const problematicIntervals = [
  // Augmented unisons (1 semitone) from flats
  { base: 'Eb', semitones: 1 },  { base: 'Bb', semitones: 1 },
  { base: 'Ab', semitones: 1 },  { base: 'Db', semitones: 1 },
  { base: 'Gb', semitones: 1 },
  
  // Wrong 2nds (2 semitones) 
  { base: 'D#', semitones: 2 },  { base: 'A#', semitones: 2 },
  
  // Wrong 3rds (3 semitones) - these are augmented 2nds
  { base: 'Db', semitones: 3 },  { base: 'Gb', semitones: 3 },  
  { base: 'Ab', semitones: 3 },
  
  // Wrong 3rds (4 semitones) - augmented 3rds
  { base: 'C#', semitones: 4 },  { base: 'D#', semitones: 4 },
  { base: 'G#', semitones: 4 },  { base: 'A#', semitones: 4 },
  
  // Wrong 4ths (5 semitones) - only Gb→B is augmented 4th
  { base: 'Gb', semitones: 5 },
  
  // Wrong 5ths (7 semitones) - diminished 6ths
  { base: 'A#', semitones: 7 },
  
  // Wrong 6ths (8 semitones) - augmented 5ths (only from flats)
  { base: 'Ab', semitones: 8 },  { base: 'Eb', semitones: 8 },
  { base: 'Db', semitones: 8 },  { base: 'Gb', semitones: 8 },
  
  // Wrong 6ths (9 semitones) - diminished 7ths
  { base: 'D#', semitones: 9 },  { base: 'G#', semitones: 9 },
  { base: 'A#', semitones: 9 },
  
  // Wrong 7ths (10 semitones) - augmented 6ths
  { base: 'Db', semitones: 10 }, { base: 'Gb', semitones: 10 },
  
  // Diminished octaves (11 semitones) from sharps
  { base: 'C#', semitones: 11 }, { base: 'D#', semitones: 11 },
  { base: 'F#', semitones: 11 }, { base: 'G#', semitones: 11 },
  { base: 'A#', semitones: 11 },
];

// Категории интервалов
const categories = {
  'seconds_thirds': {
    name: '🎹 Секунды и терции',
    intervals: [1, 2, 3, 4]
  },
  'sixths_sevenths': {
    name: '🎸 Сексты и септимы',
    intervals: [8, 9, 10, 11]
  },
  'perfect': {
    name: '🎻 Чистые интервалы',
    intervals: [0, 5, 7, 12]
  },
  'tritones': {
    name: '😈 Тритоны',
    intervals: [6]
  },
  'all': {
    name: '🌟 Все интервалы',
    intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  }
};

// Helper function to get resolution notes for a tritone
function getTritoneResolution(baseNote, tritoneNote, isAugmented4th) {
  // For aug4: base goes down to adjacent letter, tritone goes up to adjacent letter
  // For dim5: base goes up to adjacent letter, tritone goes down to adjacent letter
  
  const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  
  // Get base letter and accidental
  const baseLetter = baseNote.charAt(0);
  const baseAccidental = baseNote.slice(1);
  
  // Get tritone letter and accidental
  const tritoneLetter = tritoneNote.charAt(0);
  const tritoneAccidental = tritoneNote.slice(1);
  
  // Find letter indices
  const baseLetterIndex = letters.indexOf(baseLetter);
  const tritoneLetterIndex = letters.indexOf(tritoneLetter);
  
  let resNote1, resNote2;
  
  if (isAugmented4th) {
    // Aug4 resolves outward: base goes down one letter, tritone goes up one letter
    // e.g., C-F# resolves to B-G
    const resLetter1 = letters[(baseLetterIndex - 1 + 7) % 7];  // Previous letter
    const resLetter2 = letters[(tritoneLetterIndex + 1) % 7];   // Next letter
    
    // Determine accidentals based on semitone movement
    // Base note goes down 1 semitone, tritone goes up 1 semitone
    if (baseLetter === 'C') {
      resNote1 = 'B';  // C down to B
    } else if (baseLetter === 'F') {
      resNote1 = 'E';  // F down to E
    } else {
      // For other notes, maintain the accidental style
      resNote1 = resLetter1 + (baseAccidental === '#' ? '' : baseAccidental === 'b' ? '' : '');
    }
    
    // Tritone note resolution
    if (tritoneLetter === 'B') {
      resNote2 = 'C';  // B up to C
    } else if (tritoneLetter === 'E') {
      resNote2 = 'F';  // E up to F
    } else {
      resNote2 = resLetter2 + (tritoneAccidental === '#' ? '' : tritoneAccidental === 'b' ? '' : '');
    }
    
    // Special cases for common aug4 resolutions
    const resolutions = {
      'C-F#': ['B', 'G'],
      'D-G#': ['C#', 'A'],
      'E-A#': ['D#', 'B'],
      'F-B': ['E', 'C'],
      'G-C#': ['F#', 'D'],
      'A-D#': ['G#', 'E'],
      'Db-G': ['C', 'Ab'],
      'Eb-A': ['D', 'Bb'],
      'Gb-C': ['F', 'Db'],
      'Ab-D': ['G', 'Eb'],
      'Bb-E': ['A', 'F']
    };
    
    const key = `${baseNote}-${tritoneNote}`;
    if (resolutions[key]) {
      [resNote1, resNote2] = resolutions[key];
    }
    
  } else {
    // Dim5 resolves inward: base goes up one letter, tritone goes down one letter
    // e.g., C-Gb resolves to Db-F
    const resLetter1 = letters[(baseLetterIndex + 1) % 7];      // Next letter
    const resLetter2 = letters[(tritoneLetterIndex - 1 + 7) % 7]; // Previous letter
    
    // Special cases for common dim5 resolutions
    const resolutions = {
      'C-Gb': ['Db', 'F'],
      'D-Ab': ['Eb', 'G'],
      'E-Bb': ['F', 'A'],
      'B-F': ['C', 'E'],
      'G-Db': ['Ab', 'C'],
      'A-Eb': ['Bb', 'D'],
      'C#-G': ['D', 'F#'],
      'D#-A': ['E', 'G#'],
      'F#-C': ['G', 'B'],
      'G#-D': ['A', 'C#'],
      'A#-E': ['B', 'D#']
    };
    
    const key = `${baseNote}-${tritoneNote}`;
    if (resolutions[key]) {
      [resNote1, resNote2] = resolutions[key];
    } else {
      // Fallback
      resNote1 = resLetter1 + (baseAccidental === 'b' ? 'b' : '');
      resNote2 = resLetter2 + (tritoneAccidental === 'b' ? '' : '');
    }
  }
  
  // Get Russian names
  const resNote1Ru = allNoteNames[resNote1] || resNote1;
  const resNote2Ru = allNoteNames[resNote2] || resNote2;
  
  return {
    note1: resNote1,
    note2: resNote2,
    note1Ru: resNote1Ru,
    note2Ru: resNote2Ru,
    direction: isAugmented4th ? 'наружу' : 'внутрь'
  };
}

// Helper function to count letter steps between notes
function countLetterSteps(fromNote, toNote) {
  const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const fromLetter = fromNote.charAt(0);
  const toLetter = toNote.charAt(0);
  
  const fromIndex = letters.indexOf(fromLetter);
  const toIndex = letters.indexOf(toLetter);
  
  if (fromIndex === -1 || toIndex === -1) return -1;
  
  // Count steps forward (interval is inclusive of both notes)
  let steps = toIndex - fromIndex;
  if (steps < 0) steps += 7;
  
  // Add 1 because we count both start and end notes
  // e.g., C to E: C(1) D(2) E(3) = 3 steps (a third)
  return steps + 1;
}

// Determine if tritone is aug4 or dim5 based on music theory
function determineTritoneType(baseNote, secondNote) {
  const steps = countLetterSteps(baseNote, secondNote);
  
  // Augmented 4th = 4 letter steps (e.g., C-F#: C D E F = 4)
  // Diminished 5th = 5 letter steps (e.g., C-Gb: C D E F G = 5)
  if (steps === 4) {
    return 'aug4';
  } else if (steps === 5) {
    return 'dim5';
  }
  
  // Default fallback
  return 'aug4';
}

function getRandomInterval(category = 'seconds_thirds', testMode = false) {
  const availableIntervals = categories[category].intervals;
  let intervalSemitones;
  
  // In test mode, make tritones much more frequent
  if (testMode && availableIntervals.includes(6)) {
    // 70% chance of tritone in test mode
    if (Math.random() < 0.7) {
      intervalSemitones = 6;
    } else {
      // 30% chance of other intervals
      const otherIntervals = availableIntervals.filter(i => i !== 6);
      if (otherIntervals.length > 0) {
        intervalSemitones = otherIntervals[Math.floor(Math.random() * otherIntervals.length)];
      } else {
        intervalSemitones = 6; // fallback to tritone if no other intervals
      }
    }
  } else {
    intervalSemitones = availableIntervals[Math.floor(Math.random() * availableIntervals.length)];
  }
  
  // Use only good starting notes
  let baseNote = goodStartingNotes[Math.floor(Math.random() * goodStartingNotes.length)];
  
  // Special handling for tritones from sharp notes
  // NOTE: We're removing this conversion because sharp notes create dim5 tritones
  // while their flat equivalents create aug4 tritones
  // By keeping sharp notes, we maintain proper distribution of aug4/dim5
  
  // Check if it's problematic
  const isProblematic = problematicIntervals.some(
    p => p.base === baseNote && p.semitones === intervalSemitones
  );
  
  if (isProblematic) {
    return getRandomInterval(category, testMode);
  }
  
  const intervalData = intervalNoteNames[baseNote];
  if (!intervalData) {
    return getRandomInterval(category, testMode);
  }
  
  const secondNoteData = intervalData[intervalSemitones];
  
  // For tritones, determine correct type based on music theory
  let displayNote = secondNoteData.note;
  let displayNoteRu = secondNoteData.name;
  let isAugmented4th = undefined;
  
  if (intervalSemitones === 6) {
    // For tritones, randomly decide if we want aug4 or dim5
    const wantAug4 = Math.random() < 0.5;
    
    // Check what type each note option creates
    const mainType = determineTritoneType(baseNote, secondNoteData.note);
    const altType = secondNoteData.alt ? determineTritoneType(baseNote, secondNoteData.alt) : null;
    
    // Debug logging
    console.log(`Tritone from ${baseNote}:`);
    console.log(`  Main note ${secondNoteData.note}: ${mainType}`);
    if (secondNoteData.alt) {
      console.log(`  Alt note ${secondNoteData.alt}: ${altType}`);
    }
    console.log(`  Want: ${wantAug4 ? 'aug4' : 'dim5'}`);
    
    if (wantAug4) {
      // Find the note that creates aug4 (4 letter steps)
      if (mainType === 'aug4') {
        // Use main note
        isAugmented4th = true;
        displayNote = secondNoteData.note;
        displayNoteRu = secondNoteData.name;
      } else if (altType === 'aug4') {
        // Use alt note
        isAugmented4th = true;
        displayNote = secondNoteData.alt;
        displayNoteRu = secondNoteData.altName;
      } else {
        // No aug4 available, use dim5 instead
        isAugmented4th = false;
        if (mainType === 'dim5') {
          displayNote = secondNoteData.note;
          displayNoteRu = secondNoteData.name;
        } else if (altType === 'dim5') {
          displayNote = secondNoteData.alt;
          displayNoteRu = secondNoteData.altName;
        }
      }
    } else {
      // Find the note that creates dim5 (5 letter steps)
      if (mainType === 'dim5') {
        // Use main note
        isAugmented4th = false;
        displayNote = secondNoteData.note;
        displayNoteRu = secondNoteData.name;
      } else if (altType === 'dim5') {
        // Use alt note
        isAugmented4th = false;
        displayNote = secondNoteData.alt;
        displayNoteRu = secondNoteData.altName;
      } else {
        // No dim5 available, use aug4 instead
        isAugmented4th = true;
        if (mainType === 'aug4') {
          displayNote = secondNoteData.note;
          displayNoteRu = secondNoteData.name;
        } else if (altType === 'aug4') {
          displayNote = secondNoteData.alt;
          displayNoteRu = secondNoteData.altName;
        }
      }
    }
    
    // Debug what was selected
    console.log(`  Selected: ${displayNote} (${isAugmented4th ? 'aug4' : 'dim5'})`);
  }
  
  // Calculate the actual note for MIDI
  const baseNoteIndex = notes.indexOf(baseNote) !== -1 ? notes.indexOf(baseNote) : notesWithFlats.indexOf(baseNote);
  const secondNoteIndex = (baseNoteIndex + intervalSemitones) % 12;
  const secondNoteForMidi = notes[secondNoteIndex];
  
  // Determine if second note is in the next octave
  const secondNoteOctaveOffset = Math.floor((baseNoteIndex + intervalSemitones) / 12);
  
  const result = {
    interval: intervals[intervalSemitones],
    baseNote: baseNote,
    baseNoteOctave: 4, // Default base octave
    secondNote: secondNoteForMidi,
    secondNoteOctave: 4 + secondNoteOctaveOffset, // Add octave offset
    displaySecondNote: displayNote,
    displaySecondNoteOctave: 4 + secondNoteOctaveOffset, // Same for display note
    baseNoteRu: allNoteNames[baseNote],
    secondNoteRu: displayNoteRu,
    semitones: intervalSemitones
  };
  
  // Add isAugmented4th for tritones
  if (intervalSemitones === 6) {
    result.isAugmented4th = isAugmented4th;
  }
  
  return result;
}

// Helper function to count all possible tritones (for debugging)
function countAllTritones() {
  const tritones = new Set();
  const baseNotes = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  
  for (const base of baseNotes) {
    if (!intervalNoteNames[base] || !intervalNoteNames[base][6]) continue;
    
    const data = intervalNoteNames[base][6];
    
    // Add main tritone
    tritones.add(`${base}-${data.note}`);
    
    // Add alternative if exists
    if (data.alt) {
      tritones.add(`${base}-${data.alt}`);
    }
  }
  
  console.log('Total tritones:', tritones.size);
  console.log('Tritones:', Array.from(tritones).sort());
  return tritones.size;
}