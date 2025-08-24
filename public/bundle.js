// Combined bundle for mobile compatibility
// Generated on 2025-08-24T06:37:25.553Z

(function() {
  "use strict";

  // ========== audio-engine.js ==========
  // Web Audio API Engine for generating intervals
  class AudioEngine {
    constructor() {
      this.audioContext = null;
      this.isPlaying = false;
      this.currentNodes = [];
    }
  
    init() {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }
    }
  
    // Note to frequency conversion
    noteToFreq(note, octave = 4) {
      const noteMap = {
        'C': -9, 'C#': -8, 'Db': -8, 'D': -7, 'D#': -6, 'Eb': -6,
        'E': -5, 'F': -4, 'F#': -3, 'Gb': -3, 'G': -2, 'G#': -1, 
        'Ab': -1, 'A': 0, 'A#': 1, 'Bb': 1, 'B': 2
      };
      
      const semitones = noteMap[note];
      return 440 * Math.pow(2, (semitones + (octave - 4) * 12) / 12);
    }
  
    // Stop all currently playing sounds
    stopAll() {
      this.currentNodes.forEach(node => {
        try {
          node.stop();
        } catch (e) {}
      });
      this.currentNodes = [];
      this.isPlaying = false;
    }
  
    // Create oscillator with timbre
    createOscillator(frequency, timbre, startTime, duration) {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      // Set timbre
      switch(timbre) {
        case 'piano':
          oscillator.type = 'triangle';
          // Piano-like envelope
          gainNode.gain.setValueAtTime(0, startTime);
          gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.01);
          gainNode.gain.exponentialRampToValueAtTime(0.2, startTime + 0.1);
          gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
          break;
          
        case 'strings':
          oscillator.type = 'sawtooth';
          // Add slight vibrato for strings
          const vibrato = this.audioContext.createOscillator();
          const vibratoGain = this.audioContext.createGain();
          vibrato.frequency.value = 5;
          vibratoGain.gain.value = 2;
          vibrato.connect(vibratoGain);
          vibratoGain.connect(oscillator.frequency);
          vibrato.start(startTime);
          vibrato.stop(startTime + duration);
          
          // Strings envelope
          gainNode.gain.setValueAtTime(0, startTime);
          gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
          gainNode.gain.setValueAtTime(0.3, startTime + duration - 0.05);
          gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
          break;
          
        case 'voice':
          oscillator.type = 'sine';
          // Voice-like envelope
          gainNode.gain.setValueAtTime(0, startTime);
          gainNode.gain.linearRampToValueAtTime(0.5, startTime + 0.02);
          gainNode.gain.setValueAtTime(0.5, startTime + duration - 0.02);
          gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
          
          // Add harmonics for voice
          const harmonic2 = this.audioContext.createOscillator();
          const harmonic2Gain = this.audioContext.createGain();
          harmonic2.frequency.value = frequency * 2;
          harmonic2.type = 'sine';
          harmonic2Gain.gain.value = 0.1;
          harmonic2.connect(harmonic2Gain);
          harmonic2Gain.connect(this.audioContext.destination);
          harmonic2.start(startTime);
          harmonic2.stop(startTime + duration);
          this.currentNodes.push(harmonic2);
          break;
          
        default:
          oscillator.type = 'sine';
          gainNode.gain.setValueAtTime(0.4, startTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      }
      
      oscillator.frequency.value = frequency;
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      return { oscillator, gainNode };
    }
  
    // Play melodic interval (sequential notes)
    async playMelodic(baseNote, secondNote, timbre = 'piano', octave = 4, semitones = 0) {
      this.init();
      this.stopAll();
      this.isPlaying = true;
      
      // Simply calculate second frequency based on semitones interval
      const freq1 = this.noteToFreq(baseNote, octave);
      // For correct interval, multiply base frequency by the interval ratio
      const freq2 = freq1 * Math.pow(2, semitones / 12);
      const noteDuration = 0.8;
      const pauseDuration = 0.2;
      
      const now = this.audioContext.currentTime;
      
      // First note
      const { oscillator: osc1 } = this.createOscillator(freq1, timbre, now, noteDuration);
      osc1.start(now);
      osc1.stop(now + noteDuration);
      this.currentNodes.push(osc1);
      
      // Second note
      const { oscillator: osc2 } = this.createOscillator(freq2, timbre, now + noteDuration + pauseDuration, noteDuration);
      osc2.start(now + noteDuration + pauseDuration);
      osc2.stop(now + noteDuration * 2 + pauseDuration);
      this.currentNodes.push(osc2);
      
      // Clear after playing
      setTimeout(() => {
        this.isPlaying = false;
      }, (noteDuration * 2 + pauseDuration) * 1000);
    }
  
    // Play harmonic interval (simultaneous notes)
    async playHarmonic(baseNote, secondNote, timbre = 'piano', octave = 4, semitones = 0) {
      this.init();
      this.stopAll();
      this.isPlaying = true;
      
      // Simply calculate second frequency based on semitones interval
      const freq1 = this.noteToFreq(baseNote, octave);
      // For correct interval, multiply base frequency by the interval ratio
      const freq2 = freq1 * Math.pow(2, semitones / 12);
      const duration = 1.5;
      
      const now = this.audioContext.currentTime;
      
      // Both notes together
      const { oscillator: osc1 } = this.createOscillator(freq1, timbre, now, duration);
      const { oscillator: osc2 } = this.createOscillator(freq2, timbre, now, duration);
      
      osc1.start(now);
      osc1.stop(now + duration);
      osc2.start(now);
      osc2.stop(now + duration);
      
      this.currentNodes.push(osc1, osc2);
      
      // Clear after playing
      setTimeout(() => {
        this.isPlaying = false;
      }, duration * 1000);
    }
  
    // Play just tritone (without resolution)
    async playTritone(baseNote, tritoneNote, timbre = 'piano', octave = 4) {
      this.init();
      this.stopAll();
      this.isPlaying = true;
      
      // Simply calculate tritone frequency (always 6 semitones)
      const freq1 = this.noteToFreq(baseNote, octave);
      const freq2 = freq1 * Math.pow(2, 6 / 12); // Tritone is always 6 semitones
      
      const duration = 1.5;
      const now = this.audioContext.currentTime;
      
      // Play tritone chord
      const { oscillator: osc1 } = this.createOscillator(freq1, timbre, now, duration);
      const { oscillator: osc2 } = this.createOscillator(freq2, timbre, now, duration);
      
      osc1.start(now);
      osc1.stop(now + duration);
      osc2.start(now);
      osc2.stop(now + duration);
      
      this.currentNodes.push(osc1, osc2);
      
      // Clear after playing
      setTimeout(() => {
        this.isPlaying = false;
      }, duration * 1000);
    }
    
    // Play tritone with resolution
    async playTritoneWithResolution(baseNote, tritoneNote, timbre = 'piano', octave = 4, isAugmented4th = true) {
      this.init();
      this.stopAll();
      this.isPlaying = true;
      
      // Simply calculate tritone frequency (always 6 semitones)
      const freq1 = this.noteToFreq(baseNote, octave);
      const freq2 = freq1 * Math.pow(2, 6 / 12); // Tritone is always 6 semitones
      
      // Resolution frequencies depend on whether it's aug4 or dim5
      let resFreq1, resFreq2;
      if (isAugmented4th) {
        // Augmented 4th resolves outward: base down, tritone up
        resFreq1 = freq1 * Math.pow(2, -1/12); // Base down a semitone
        resFreq2 = freq2 * Math.pow(2, 1/12);  // Tritone up a semitone
      } else {
        // Diminished 5th resolves inward: base up, tritone down
        resFreq1 = freq1 * Math.pow(2, 1/12);  // Base up a semitone
        resFreq2 = freq2 * Math.pow(2, -1/12); // Tritone down a semitone
      }
      
      const tritDuration = 1.0;
      const resDuration = 1.5;
      const now = this.audioContext.currentTime;
      
      // Play tritone
      const { oscillator: osc1 } = this.createOscillator(freq1, timbre, now, tritDuration);
      const { oscillator: osc2 } = this.createOscillator(freq2, timbre, now, tritDuration);
      
      osc1.start(now);
      osc1.stop(now + tritDuration);
      osc2.start(now);
      osc2.stop(now + tritDuration);
      
      // Play resolution
      const { oscillator: resOsc1 } = this.createOscillator(resFreq1, timbre, now + tritDuration + 0.1, resDuration);
      const { oscillator: resOsc2 } = this.createOscillator(resFreq2, timbre, now + tritDuration + 0.1, resDuration);
      
      resOsc1.start(now + tritDuration + 0.1);
      resOsc1.stop(now + tritDuration + 0.1 + resDuration);
      resOsc2.start(now + tritDuration + 0.1);
      resOsc2.stop(now + tritDuration + 0.1 + resDuration);
      
      this.currentNodes.push(osc1, osc2, resOsc1, resOsc2);
      
      // Clear after playing
      setTimeout(() => {
        this.isPlaying = false;
      }, (tritDuration + resDuration + 0.1) * 1000);
    }
  }
  
  // Create global audio engine instance
  const audioEngine = new AudioEngine();

  // ========== intervals-data.js ==========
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

  // ========== staff-visualizer.js ==========
  class StaffVisualizer {
    constructor() {
      // Note positions on treble clef staff
      // Position 0 = bottom line (E4), position 4 = top line (F5)
      // Each whole number is a line, each .5 is a space
      this.notePositions = {
        'C': { position: -1 },   // Middle C - one ledger line below staff
        'C#': { position: -1, sharp: true },
        'Db': { position: -0.5, flat: true },
        'D': { position: -0.5 }, // Below staff, between ledger and first line
        'D#': { position: -0.5, sharp: true },
        'Eb': { position: 0, flat: true },
        'E': { position: 0 },    // First line (bottom)
        'F': { position: 0.5 },  // First space
        'F#': { position: 0.5, sharp: true },
        'Gb': { position: 1, flat: true },
        'G': { position: 1 },    // Second line
        'G#': { position: 1, sharp: true },
        'Ab': { position: 1.5, flat: true },
        'A': { position: 1.5 },  // Second space
        'A#': { position: 1.5, sharp: true },
        'Bb': { position: 2, flat: true },
        'B': { position: 2 },    // Third line (middle)
      };
      
      this.octaveOffsets = {
        3: -3.5,  // One octave below C4
        4: 0,     // Middle octave (C4 = middle C)
        5: 3.5    // One octave above C4
      };
    }
  
    createStaffWithResolution(tritone1, tritone2, resolution1, resolution2, octave1 = 4, octave2 = null) {
      // Создаем увеличенный SVG для двух аккордов
      const width = 400;
      const height = 150;
      const staffTop = 40;
      const lineSpacing = 12;
      
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', width);
      svg.setAttribute('height', height);
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      
      const staffGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      
      // Рисуем линейки стана
      for (let i = 0; i < 5; i++) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', 20);
        line.setAttribute('x2', width - 20);
        line.setAttribute('y1', staffTop + i * lineSpacing);
        line.setAttribute('y2', staffTop + i * lineSpacing);
        line.setAttribute('stroke', 'currentColor');
        line.setAttribute('stroke-width', 1);
        line.setAttribute('opacity', 0.8);
        staffGroup.appendChild(line);
      }
      
      // Скрипичный ключ
      const clef = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      clef.setAttribute('x', 30);
      clef.setAttribute('y', staffTop + lineSpacing * 3);
      clef.setAttribute('font-size', '40');
      clef.setAttribute('font-family', 'serif');
      clef.setAttribute('fill', 'currentColor');
      clef.textContent = '𝄞';
      staffGroup.appendChild(clef);
      
      svg.appendChild(staffGroup);
      
      // Рисуем тритон (слева)
      const tritoneX = 120;
      const tritone1Data = this.getNotePosition(tritone1, octave1);
      const tritone2Data = this.getNotePosition(tritone2, octave2 || octave1);
      
      const lowerTritone = tritone1Data.y > tritone2Data.y ? tritone1Data : tritone2Data;
      const upperTritone = tritone1Data.y > tritone2Data.y ? tritone2Data : tritone1Data;
      
      this.drawNote(svg, tritoneX, lowerTritone.y + staffTop, lowerTritone, '#ff9800', 'down');
      this.drawNote(svg, tritoneX, upperTritone.y + staffTop, upperTritone, '#ff9800', 'up');
      
      // Стрелка
      const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      arrow.setAttribute('d', `M ${tritoneX + 30} ${staffTop + 30} L ${tritoneX + 60} ${staffTop + 30} L ${tritoneX + 55} ${staffTop + 25} M ${tritoneX + 60} ${staffTop + 30} L ${tritoneX + 55} ${staffTop + 35}`);
      arrow.setAttribute('stroke', 'currentColor');
      arrow.setAttribute('stroke-width', 2);
      arrow.setAttribute('fill', 'none');
      arrow.setAttribute('opacity', 0.6);
      svg.appendChild(arrow);
      
      // Рисуем разрешение (справа)
      const resolutionX = 250;
      
      // Определяем октавы для разрешения
      // Правило: при увеличенной кварте голоса расходятся (нижний вниз, верхний вверх)
      // При уменьшенной квинте голоса сходятся (нижний вверх, верхний вниз)
      
      // Определяем тип тритона по названиям нот (увеличенная кварта или уменьшенная квинта)
      // Увеличенные кварты: C-F#, F-B, G-C#, D-G#, A-D#, E-A#, B-E#
      // Уменьшенные квинты: B-F, F#-C, C#-G, G#-D, D#-A, A#-E, E#-B
      const aug4Pairs = [
        ['C', 'F#'], ['F', 'B'], ['G', 'C#'], ['D', 'G#'], ['A', 'D#'], ['E', 'A#'], ['B', 'E#'],
        ['Db', 'G'], ['Gb', 'C'], ['Ab', 'D'], ['Eb', 'A'], ['Bb', 'E'], ['Fb', 'B'], ['Cb', 'F']
      ];
      
      const isAugmented4th = aug4Pairs.some(pair => 
        (tritone1 === pair[0] && tritone2 === pair[1]) || 
        (tritone1 === pair[1] && tritone2 === pair[0])
      );
      
      let res1Octave = octave1;
      let res2Octave = octave2 || octave1;
      
      // Находим, какая нота выше, какая ниже
      const tritone1IsLower = tritone1Data.position < tritone2Data.position;
      
      if (isAugmented4th) {
        // Увеличенная кварта - голоса расходятся
        if (tritone1IsLower) {
          // tritone1 - нижний голос, идет вниз
          // Проверяем переход через октаву
          const noteOrder = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
          const tritone1Idx = noteOrder.findIndex(n => tritone1.startsWith(n));
          const res1Idx = noteOrder.findIndex(n => resolution1.startsWith(n));
          if (tritone1Idx < res1Idx) {
            // Например, C -> B означает переход вниз через октаву
            res1Octave = octave1 - 1;
          }
          // tritone2 - верхний голос, идет вверх
          const tritone2Idx = noteOrder.findIndex(n => tritone2.startsWith(n));
          const res2Idx = noteOrder.findIndex(n => resolution2.startsWith(n));
          if (tritone2Idx > res2Idx) {
            // Например, B -> C означает переход вверх через октаву
            res2Octave = (octave2 || octave1) + 1;
          }
        } else {
          // tritone1 - верхний голос, идет вверх
          const noteOrder = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
          const tritone1Idx = noteOrder.findIndex(n => tritone1.startsWith(n));
          const res1Idx = noteOrder.findIndex(n => resolution1.startsWith(n));
          if (tritone1Idx > res1Idx) {
            res1Octave = octave1 + 1;
          }
          // tritone2 - нижний голос, идет вниз
          const tritone2Idx = noteOrder.findIndex(n => tritone2.startsWith(n));
          const res2Idx = noteOrder.findIndex(n => resolution2.startsWith(n));
          if (tritone2Idx < res2Idx) {
            res2Octave = (octave2 || octave1) - 1;
          }
        }
      } else {
        // Уменьшенная квинта - голоса сходятся
        if (tritone1IsLower) {
          // tritone1 - нижний голос, идет вверх
          const noteOrder = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
          const tritone1Idx = noteOrder.findIndex(n => tritone1.startsWith(n));
          const res1Idx = noteOrder.findIndex(n => resolution1.startsWith(n));
          // Если индекс уменьшается (например, B→C), значит переход вверх через октаву
          if (tritone1Idx > res1Idx) {
            res1Octave = octave1 + 1;
          }
          // tritone2 - верхний голос, идет вниз  
          const tritone2Idx = noteOrder.findIndex(n => tritone2.startsWith(n));
          const res2Idx = noteOrder.findIndex(n => resolution2.startsWith(n));
          // Если индекс увеличивается (например, C→B), значит переход вниз через октаву
          if (tritone2Idx < res2Idx) {
            res2Octave = (octave2 || octave1) - 1;
          }
        } else {
          // tritone1 - верхний голос, идет вниз
          const noteOrder = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
          const tritone1Idx = noteOrder.findIndex(n => tritone1.startsWith(n));
          const res1Idx = noteOrder.findIndex(n => resolution1.startsWith(n));
          // Если индекс увеличивается (например, C→B), значит переход вниз через октаву
          if (tritone1Idx < res1Idx) {
            res1Octave = octave1 - 1;
          }
          // tritone2 - нижний голос, идет вверх
          const tritone2Idx = noteOrder.findIndex(n => tritone2.startsWith(n));
          const res2Idx = noteOrder.findIndex(n => resolution2.startsWith(n));
          // Если индекс уменьшается (например, B→C), значит переход вверх через октаву
          if (tritone2Idx > res2Idx) {
            res2Octave = (octave2 || octave1) + 1;
          }
        }
      }
      
      const resolution1Data = this.getNotePosition(resolution1, res1Octave);
      const resolution2Data = this.getNotePosition(resolution2, res2Octave);
      
      const lowerRes = resolution1Data.y > resolution2Data.y ? resolution1Data : resolution2Data;
      const upperRes = resolution1Data.y > resolution2Data.y ? resolution2Data : resolution1Data;
      
      // Проверяем, является ли разрешение секундой
      const resPositionDiff = Math.abs(upperRes.position - lowerRes.position);
      const isResSecond = Math.abs(resPositionDiff - 0.5) < 0.01;
      
      const lowerResX = resolutionX;
      const upperResX = isResSecond ? resolutionX + 12 : resolutionX;
      
      this.drawNote(svg, lowerResX, lowerRes.y + staffTop, lowerRes, '#4caf50', 'down');
      this.drawNote(svg, upperResX, upperRes.y + staffTop, upperRes, '#4caf50', 'up');
      
      return svg;
    }
  
    createStaffSVG(note1, note2, octave1 = 4, octave2 = null) {
      // If octave2 is not provided, calculate it based on the interval
      if (octave2 === null) {
        octave2 = octave1;
        // If note names are provided with octaves (e.g., "C4"), extract them
        if (typeof note1 === 'string' && note1.match(/\d/)) {
          octave1 = parseInt(note1.match(/\d/)[0]);
          note1 = note1.replace(/\d/, '');
        }
        if (typeof note2 === 'string' && note2.match(/\d/)) {
          octave2 = parseInt(note2.match(/\d/)[0]);
          note2 = note2.replace(/\d/, '');
        }
      }
      
      const width = 300;
      const height = 150;
      const staffTop = 40;
      const lineSpacing = 12;
      const noteRadius = 5;
      
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', width);
      svg.setAttribute('height', height);
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      
      const staffGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      
      for (let i = 0; i < 5; i++) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', 20);
        line.setAttribute('x2', width - 20);
        line.setAttribute('y1', staffTop + i * lineSpacing);
        line.setAttribute('y2', staffTop + i * lineSpacing);
        line.setAttribute('stroke', 'currentColor');
        line.setAttribute('stroke-width', 1);
        line.setAttribute('opacity', 0.8);
        staffGroup.appendChild(line);
      }
      
      const clef = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      clef.setAttribute('x', 30);
      clef.setAttribute('y', staffTop + lineSpacing * 3);
      clef.setAttribute('font-size', '40');
      clef.setAttribute('font-family', 'serif');
      clef.setAttribute('fill', 'currentColor');
      clef.textContent = '𝄞';
      staffGroup.appendChild(clef);
      
      const note1Data = this.getNotePosition(note1, octave1);
      const note2Data = this.getNotePosition(note2, octave2);
      
      // Базовая X позиция для нот
      const noteX = 150;
      
      // Определяем какая нота выше, какая ниже
      const lowerNote = note1Data.y > note2Data.y ? note1Data : note2Data;
      const upperNote = note1Data.y > note2Data.y ? note2Data : note1Data;
      const lowerColor = note1Data.y > note2Data.y ? 'var(--tg-theme-link-color)' : 'var(--tg-theme-button-color)';
      const upperColor = note1Data.y > note2Data.y ? 'var(--tg-theme-button-color)' : 'var(--tg-theme-link-color)';
      
      // Проверяем, является ли интервал секундой (расстояние между позициями = 0.5)
      const positionDiff = Math.abs(upperNote.position - lowerNote.position);
      const isSecond = Math.abs(positionDiff - 0.5) < 0.01;
      
      // Если секунда, сдвигаем верхнюю ноту вправо (чтобы ноты касались, но не перекрывались)
      const lowerNoteX = noteX;
      const upperNoteX = isSecond ? noteX + 12 : noteX;
      
      // Нижняя нота - штиль вниз, верхняя - штиль вверх
      this.drawNote(svg, lowerNoteX, lowerNote.y + staffTop, lowerNote, lowerColor, 'down');
      this.drawNote(svg, upperNoteX, upperNote.y + staffTop, upperNote, upperColor, 'up');
      
      svg.appendChild(staffGroup);
      
      return svg;
    }
  
    getNotePosition(note, octave = 4) {
      const baseNote = note.replace(/\d/, '');
      const noteOctave = note.match(/\d/) ? parseInt(note.match(/\d/)[0]) : octave;
      
      let noteData = this.notePositions[baseNote];
      if (!noteData) {
        noteData = this.notePositions[baseNote[0]];
      }
      
      const octaveOffset = this.octaveOffsets[noteOctave] || 0;
      const finalPosition = noteData.position + octaveOffset;
      
      // Calculate Y position relative to staff top
      // Position 0 = bottom line (E4), position 4 = top line (F5)
      // Each step (line or space) is 12 pixels
      const y = 48 - (finalPosition * 12); // 48 = position of bottom line relative to staff top
      
      return {
        y: y,
        position: finalPosition,
        // Добавочные линейки нужны для всех нот вне стана
        needsLedger: finalPosition < 0 || finalPosition > 4,
        sharp: noteData.sharp,
        flat: noteData.flat,
        note: baseNote
      };
    }
  
    drawNote(svg, x, y, noteData, color, stemDirection = null) {
      const noteGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      
      // Draw ledger lines if needed
      const staffTop = 40; // Должно совпадать с createStaffSVG
      if (noteData.needsLedger) {
        // Below staff - рисуем все добавочные линейки до ноты
        if (noteData.position < 0) {
          // Если нота на линейке, рисуем до неё включительно
          // Если нота в промежутке, рисуем до ближайшей линейки выше
          const targetPos = Math.abs(noteData.position % 1) < 0.01 ? 
                           Math.floor(noteData.position) : 
                           Math.floor(noteData.position) + 1;
          
          for (let pos = -1; pos >= targetPos; pos--) {
            const ledger = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            ledger.setAttribute('x1', x - 12);
            ledger.setAttribute('x2', x + 12);
            const ledgerY = staffTop + 48 - (pos * 12); // Same formula as note position
            ledger.setAttribute('y1', ledgerY);
            ledger.setAttribute('y2', ledgerY);
            ledger.setAttribute('stroke', 'currentColor');
            ledger.setAttribute('stroke-width', 1);
            ledger.setAttribute('opacity', 0.6);
            noteGroup.appendChild(ledger);
          }
        }
        
        // Above staff - рисуем все добавочные линейки до ноты
        if (noteData.position > 4) {
          // Если нота на линейке, рисуем до неё включительно
          // Если нота в промежутке, рисуем до ближайшей линейки ниже
          const targetPos = Math.abs(noteData.position % 1) < 0.01 ? 
                           Math.ceil(noteData.position) : 
                           Math.floor(noteData.position);
          
          for (let pos = 5; pos <= targetPos; pos++) {
            const ledger = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            ledger.setAttribute('x1', x - 12);
            ledger.setAttribute('x2', x + 12);
            const ledgerY = staffTop + 48 - (pos * 12); // Same formula as note position
            ledger.setAttribute('y1', ledgerY);
            ledger.setAttribute('y2', ledgerY);
            ledger.setAttribute('stroke', 'currentColor');
            ledger.setAttribute('stroke-width', 1);
            ledger.setAttribute('opacity', 0.6);
            noteGroup.appendChild(ledger);
          }
        }
      }
      
      const noteHead = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      noteHead.setAttribute('cx', x);
      noteHead.setAttribute('cy', y);
      noteHead.setAttribute('rx', 6);
      noteHead.setAttribute('ry', 4.5);
      noteHead.setAttribute('fill', color);
      noteHead.setAttribute('transform', `rotate(-20 ${x} ${y})`);
      noteGroup.appendChild(noteHead);
      
      const stem = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      // Если направление задано явно, используем его, иначе определяем по позиции
      const stemUp = stemDirection ? (stemDirection === 'up') : (noteData.position < 2);
      stem.setAttribute('x1', stemUp ? x + 5 : x - 5);
      stem.setAttribute('x2', stemUp ? x + 5 : x - 5);
      stem.setAttribute('y1', y);
      stem.setAttribute('y2', stemUp ? y - 30 : y + 30);
      stem.setAttribute('stroke', color);
      stem.setAttribute('stroke-width', 1.5);
      noteGroup.appendChild(stem);
      
      if (noteData.sharp) {
        const sharp = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        sharp.setAttribute('x', x - 15);
        sharp.setAttribute('y', y); // Точно по центру головки ноты
        sharp.setAttribute('font-size', '20'); // Увеличен размер
        sharp.setAttribute('fill', 'currentColor');
        sharp.setAttribute('text-anchor', 'middle');
        sharp.setAttribute('dominant-baseline', 'central'); // Центрирование по вертикали
        sharp.textContent = '♯';
        noteGroup.appendChild(sharp);
      }
      
      if (noteData.flat) {
        const flat = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        flat.setAttribute('x', x - 15);
        flat.setAttribute('y', y + 3); // Как было - чуть ниже центра
        flat.setAttribute('font-size', '22'); // Увеличен размер
        flat.setAttribute('fill', 'currentColor');
        flat.setAttribute('text-anchor', 'middle');
        flat.textContent = '♭';
        noteGroup.appendChild(flat);
      }
      
      svg.appendChild(noteGroup);
    }
  
    createPianoVisualization(note1, note2, octave1 = 4, octave2 = null) {
      // If octave2 is not provided, use same as octave1
      if (octave2 === null) {
        octave2 = octave1;
        // If note names are provided with octaves (e.g., "C4"), extract them
        if (typeof note1 === 'string' && note1.match(/\d/)) {
          octave1 = parseInt(note1.match(/\d/)[0]);
          note1 = note1.replace(/\d/, '');
        }
        if (typeof note2 === 'string' && note2.match(/\d/)) {
          octave2 = parseInt(note2.match(/\d/)[0]);
          note2 = note2.replace(/\d/, '');
        }
      }
      
      const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
      const blackKeys = ['C#', 'D#', 'F#', 'G#', 'A#'];
      
      // Calculate which notes we need to show based on the interval
      const noteToMidi = (note, oct) => {
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const baseNote = note.replace(/\d/, '');
        
        // Handle flats
        const enharmonics = {
          'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'
        };
        const normalizedNote = enharmonics[baseNote] || baseNote;
        
        const noteIndex = noteNames.indexOf(normalizedNote);
        return oct * 12 + noteIndex;
      };
      
      const midi1 = noteToMidi(note1, octave1);
      const midi2 = noteToMidi(note2, octave2);
      const lowestMidi = Math.min(midi1, midi2);
      const highestMidi = Math.max(midi1, midi2);
      
      // Determine octave range to show (show at least 2 octaves)
      const startOctave = Math.floor(lowestMidi / 12);
      const endOctave = Math.max(Math.ceil((highestMidi + 1) / 12), startOctave + 2);
      const numOctaves = endOctave - startOctave;
      
      const width = numOctaves * 7 * 30; // 30px per white key
      const height = 80;
      const whiteKeyWidth = 30;
      const blackKeyWidth = whiteKeyWidth * 0.6;
      const blackKeyHeight = height * 0.6;
      
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', Math.min(width, 420)); // Max width
      svg.setAttribute('height', height);
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      
      // Draw white keys for all octaves
      for (let oct = startOctave; oct < endOctave; oct++) {
        for (let i = 0; i < 7; i++) {
          const key = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          const xPos = (oct - startOctave) * 7 * whiteKeyWidth + i * whiteKeyWidth;
          key.setAttribute('x', xPos);
          key.setAttribute('y', 0);
          key.setAttribute('width', whiteKeyWidth - 2);
          key.setAttribute('height', height);
          key.setAttribute('fill', 'white');
          key.setAttribute('stroke', 'currentColor');
          key.setAttribute('stroke-width', 1);
          
          // Check if this key should be highlighted
          const keyNote = whiteKeys[i];
          const midiOffsets = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11};
          const keyMidi = oct * 12 + midiOffsets[keyNote];
          
          if (keyMidi === midi1) {
            key.setAttribute('fill', 'var(--tg-theme-link-color)');
            key.setAttribute('opacity', 0.7);
          } else if (keyMidi === midi2) {
            key.setAttribute('fill', 'var(--tg-theme-button-color)');
            key.setAttribute('opacity', 0.7);
          }
          
          svg.appendChild(key);
        }
      }
      
      // Draw black keys for all octaves
      const blackKeyOffsets = {
        'C#': 0.65,
        'D#': 1.65,
        'F#': 3.65,
        'G#': 4.65,
        'A#': 5.65
      };
      
      for (let oct = startOctave; oct < endOctave; oct++) {
        for (const blackKey of blackKeys) {
          const key = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          const xPos = (oct - startOctave) * 7 * whiteKeyWidth + blackKeyOffsets[blackKey] * whiteKeyWidth;
          key.setAttribute('x', xPos);
          key.setAttribute('y', 0);
          key.setAttribute('width', blackKeyWidth);
          key.setAttribute('height', blackKeyHeight);
          key.setAttribute('fill', '#333');
          
          // Check if this key should be highlighted
          const keyMidi = oct * 12 + ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].indexOf(blackKey);
          
          if (keyMidi === midi1) {
            key.setAttribute('fill', 'var(--tg-theme-link-color)');
          } else if (keyMidi === midi2) {
            key.setAttribute('fill', 'var(--tg-theme-button-color)');
          }
          
          svg.appendChild(key);
        }
      }
      
      // Add octave labels
      for (let oct = startOctave; oct < endOctave; oct++) {
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        const xPos = (oct - startOctave) * 7 * whiteKeyWidth + 10;
        label.setAttribute('x', xPos);
        label.setAttribute('y', height - 5);
        label.setAttribute('font-size', '10');
        label.setAttribute('fill', 'var(--tg-theme-hint-color)');
        label.textContent = `C${oct}`;
        svg.appendChild(label);
      }
      
      return svg;
    }
  }
  
  window.staffVisualizer = new StaffVisualizer();

  // ========== app.js ==========
  // Add immediate logging
  console.log('[APP.JS] Script loaded at', new Date().toISOString());
  
  // Telegram WebApp integration with error handling
  let tg = null;
  try {
    if (window.Telegram && window.Telegram.WebApp) {
      tg = window.Telegram.WebApp;
      console.log('[APP.JS] Telegram WebApp found');
      
      // Initialize Telegram WebApp
      tg.ready();
      tg.expand();
      console.log('[APP.JS] Telegram WebApp initialized');
    } else {
      console.error('[APP.JS] Telegram WebApp not found!');
      // Create fallback
      tg = {
        ready: () => {},
        expand: () => {},
        enableClosingConfirmation: () => {},
        showAlert: (msg) => alert(msg),
        themeParams: {},
        initData: '',
        initDataUnsafe: {}
      };
    }
  } catch (e) {
    console.error('[APP.JS] Error initializing Telegram WebApp:', e);
    // Create fallback
    tg = {
      ready: () => {},
      expand: () => {},
      enableClosingConfirmation: () => {},
      showAlert: (msg) => alert(msg),
      themeParams: {},
      initData: '',
      initDataUnsafe: {}
    };
  }
  
  // Enable closing confirmation
  tg.enableClosingConfirmation();
  
  // Apply Telegram theme
  document.documentElement.style.setProperty('--tg-theme-bg-color', tg.themeParams.bg_color || '#ffffff');
  document.documentElement.style.setProperty('--tg-theme-text-color', tg.themeParams.text_color || '#000000');
  document.documentElement.style.setProperty('--tg-theme-hint-color', tg.themeParams.hint_color || '#999999');
  document.documentElement.style.setProperty('--tg-theme-link-color', tg.themeParams.link_color || '#2481cc');
  document.documentElement.style.setProperty('--tg-theme-button-color', tg.themeParams.button_color || '#2481cc');
  document.documentElement.style.setProperty('--tg-theme-button-text-color', tg.themeParams.button_text_color || '#ffffff');
  document.documentElement.style.setProperty('--tg-theme-secondary-bg-color', tg.themeParams.secondary_bg_color || '#f1f1f1');
  
  // Game state
  const gameState = {
    category: 'seconds_thirds',
    mode: 'harmonic',
    timbre: 'piano',
    currentInterval: null,
    correctCount: 0,
    wrongCount: 0,
    isAnswered: false,
    tritoneType: null, // for tritone: 'aug4' or 'dim5'
    waitingForTritoneType: false,
    tritoneFirstStepCorrect: false,
    testMode: false // Test mode for more frequent tritones
  };
  
  // DOM elements
  const screens = {
    menu: document.getElementById('main-menu'),
    game: document.getElementById('game-screen')
  };
  
  const elements = {
    // Menu
    categoryBtns: document.querySelectorAll('.category-btn'),
    modeBtns: document.querySelectorAll('.mode-btn'),
    timbreBtns: document.querySelectorAll('.timbre-btn'),
    startBtn: document.getElementById('start-btn'),
    
    // Game
    correctCount: document.getElementById('correct-count'),
    wrongCount: document.getElementById('wrong-count'),
    intervalInfo: document.getElementById('interval-info'),
    intervalNotes: document.getElementById('interval-notes'),
    intervalName: document.getElementById('interval-name'),
    playBtn: document.getElementById('play-interval'),
    repeatBtn: document.getElementById('repeat-interval'),
    answerButtons: document.getElementById('answer-buttons'),
    resultMessage: document.getElementById('result-message'),
    nextBtn: document.getElementById('next-interval'),
    backBtn: document.getElementById('back-to-menu'),
    playResolutionBtn: document.getElementById('play-resolution'),
    notationViz: document.getElementById('notation-visualization')
  };
  
  // Initialize menu handlers
  elements.categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.categoryBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      gameState.category = btn.dataset.category;
      
      // Show test mode toggle for categories that include tritones
      const testModeContainer = document.getElementById('test-mode-container');
      if (gameState.category === 'tritones' || gameState.category === 'all') {
        testModeContainer.style.display = 'block';
      } else {
        testModeContainer.style.display = 'none';
      }
    });
  });
  
  elements.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameState.mode = btn.dataset.mode;
    });
  });
  
  elements.timbreBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.timbreBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameState.timbre = btn.dataset.timbre;
    });
  });
  
  // Start game
  elements.startBtn.addEventListener('click', () => {
    if (!gameState.category) {
      tg.showAlert('Пожалуйста, выберите категорию интервалов');
      return;
    }
    
    // Check test mode checkbox
    const testModeCheckbox = document.getElementById('test-mode-checkbox');
    gameState.testMode = testModeCheckbox && testModeCheckbox.checked;
    
    startGame();
  });
  
  // Back to menu
  elements.backBtn.addEventListener('click', () => {
    screens.game.classList.remove('active');
    screens.menu.classList.add('active');
    audioEngine.stopAll();
  });
  
  // Play interval
  elements.playBtn.addEventListener('click', playCurrentInterval);
  elements.repeatBtn.addEventListener('click', playCurrentInterval);
  
  // Next interval
  elements.nextBtn.addEventListener('click', () => {
    generateNewInterval();
  });
  
  // Play resolution button
  elements.playResolutionBtn.addEventListener('click', async () => {
    if (gameState.currentInterval && gameState.currentInterval.semitones === 6) {
      await audioEngine.playTritoneWithResolution(
        gameState.currentInterval.baseNote,
        gameState.currentInterval.secondNote,
        gameState.timbre,
        4,  // default octave
        gameState.currentInterval.isAugmented4th || gameState.tritoneType === 'aug4'
      );
    }
  });
  
  function startGame() {
    // Reset scores
    gameState.correctCount = 0;
    gameState.wrongCount = 0;
    updateScore();
    
    // Switch screens
    screens.menu.classList.remove('active');
    screens.game.classList.add('active');
    
    // Show test mode indicator if active
    if (gameState.testMode) {
      const scoreBar = document.querySelector('.score-bar');
      if (scoreBar && !document.getElementById('test-mode-indicator')) {
        const indicator = document.createElement('div');
        indicator.id = 'test-mode-indicator';
        indicator.style.cssText = 'background: #ff9800; color: white; padding: 5px 10px; border-radius: 5px; font-size: 12px; margin-top: 10px; text-align: center;';
        indicator.textContent = '🧪 Тестовый режим: 70% тритонов';
        scoreBar.after(indicator);
      }
    }
    
    // Generate first interval
    generateNewInterval();
  }
  
  function generateNewInterval() {
    // Reset state
    gameState.isAnswered = false;
    gameState.tritoneType = null;
    gameState.waitingForTritoneType = false;
    gameState.tritoneFirstStepCorrect = false;
    elements.intervalInfo.classList.add('hidden');
    elements.resultMessage.classList.add('hidden');
    elements.nextBtn.classList.add('hidden');
    elements.repeatBtn.classList.add('hidden');
    elements.answerButtons.classList.add('hidden');
    elements.playResolutionBtn.classList.add('hidden');
    elements.notationViz.classList.add('hidden');
    elements.notationViz.innerHTML = '';
    
    // Remove any tritone type selection if exists
    const existingTritoneDiv = document.querySelector('.tritone-type-buttons');
    if (existingTritoneDiv) existingTritoneDiv.remove();
    
    // Generate new interval (pass test mode flag)
    gameState.currentInterval = getRandomInterval(gameState.category, gameState.testMode);
    
    // The tritone type is already determined in getRandomInterval, don't override it!
    
    // Show play button
    elements.playBtn.classList.remove('hidden');
    elements.playBtn.textContent = '🔊 Воспроизвести интервал';
    
    // Clear previous answer buttons
    elements.answerButtons.innerHTML = '';
  }
  
  async function playCurrentInterval() {
    if (!gameState.currentInterval) return;
    
    const interval = gameState.currentInterval;
    elements.playBtn.classList.add('playing');
    
    try {
      // Play based on mode
      if (gameState.category === 'tritones' || (gameState.currentInterval.semitones === 6 && gameState.category === 'all')) {
        // For tritones, play WITHOUT resolution initially
        await audioEngine.playTritone(
          interval.baseNote,
          interval.secondNote,
          gameState.timbre,
          4  // default octave
        );
      } else if (gameState.mode === 'melodic') {
        await audioEngine.playMelodic(
          interval.baseNote,
          interval.secondNote,
          gameState.timbre,
          4,  // default octave
          interval.semitones
        );
      } else {
        await audioEngine.playHarmonic(
          interval.baseNote,
          interval.secondNote,
          gameState.timbre,
          4,  // default octave
          interval.semitones
        );
      }
    } catch (error) {
      console.error('Error playing audio:', error);
      tg.showAlert('Ошибка воспроизведения. Попробуйте еще раз.');
    }
    
    elements.playBtn.classList.remove('playing');
    
    // Show answer buttons after first play
    if (!gameState.isAnswered && elements.answerButtons.classList.contains('hidden')) {
      showAnswerButtons();
      elements.repeatBtn.classList.remove('hidden');
    }
  }
  
  function showAnswerButtons() {
    const category = categories[gameState.category];
    const possibleIntervals = category.intervals;
    
    elements.answerButtons.innerHTML = '';
    elements.answerButtons.classList.remove('hidden');
    
    possibleIntervals.forEach(semitones => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.textContent = `${intervals[semitones].shortName}\n${intervals[semitones].name}`;
      btn.dataset.semitones = semitones;
      btn.addEventListener('click', () => {
        // For tritones, first check if it's actually a tritone
        if (semitones === 6 && (gameState.category === 'all' || gameState.category === 'tritones')) {
          // Check if the current interval is actually a tritone
          if (gameState.currentInterval.semitones === 6) {
            // First, mark that user selected tritone correctly
            gameState.tritoneFirstStepCorrect = true;
            showTritoneTypeSelection();
          } else {
            // User selected tritone but it's wrong
            checkAnswer(semitones);
          }
        } else {
          checkAnswer(semitones);
        }
      });
      elements.answerButtons.appendChild(btn);
    });
  }
  
  async function showTritoneTypeSelection() {
    gameState.waitingForTritoneType = true;
    
    // Hide answer buttons
    elements.answerButtons.classList.add('hidden');
    
    // Show message about tritone
    elements.resultMessage.classList.remove('hidden');
    elements.resultMessage.className = 'result success';
    elements.resultMessage.textContent = '✅ Правильно! Это тритон. 🎵 Слушаем разрешение...';
    
    // Wait a bit then play tritone with resolution
    await new Promise(resolve => setTimeout(resolve, 500));
    
    try {
      await audioEngine.playTritoneWithResolution(
        gameState.currentInterval.baseNote,
        gameState.currentInterval.secondNote,
        gameState.timbre,
        4,
        gameState.currentInterval.isAugmented4th !== undefined ? gameState.currentInterval.isAugmented4th : true
      );
    } catch (error) {
      console.error('Error playing tritone resolution:', error);
    }
    
    // After playing, show selection buttons
    elements.resultMessage.textContent = 'Определите тип тритона по разрешению:';
    
    // Create tritone type selection
    const tritoneDiv = document.createElement('div');
    tritoneDiv.className = 'tritone-type-buttons';
    tritoneDiv.innerHTML = `
      <button class="tritone-type-btn" data-type="aug4">
        Увеличенная кварта (ув4)<br>Разрешение наружу
      </button>
      <button class="tritone-type-btn" data-type="dim5">
        Уменьшенная квинта (ум5)<br>Разрешение внутрь
      </button>
    `;
    
    // Add button to play resolution again
    const replayDiv = document.createElement('div');
    replayDiv.style.marginTop = '10px';
    replayDiv.innerHTML = `<button class="secondary-btn" id="replay-tritone-resolution">🔄 Послушать разрешение ещё раз</button>`;
    
    // Insert after result message
    elements.resultMessage.after(tritoneDiv);
    tritoneDiv.after(replayDiv);
    
    // Replay button handler
    const replayBtn = document.getElementById('replay-tritone-resolution');
    if (replayBtn) {
      replayBtn.addEventListener('click', async () => {
        try {
          await audioEngine.playTritoneWithResolution(
            gameState.currentInterval.baseNote,
            gameState.currentInterval.secondNote,
            gameState.timbre,
            4,
            gameState.currentInterval.isAugmented4th !== undefined ? gameState.currentInterval.isAugmented4th : true
          );
        } catch (error) {
          console.error('Error replaying tritone:', error);
        }
      });
    }
    
    // Add event listeners for type selection
    tritoneDiv.querySelectorAll('.tritone-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        gameState.tritoneType = btn.dataset.type;
        tritoneDiv.remove();
        replayDiv.remove();
        checkTritoneType();
      });
    });
  }
  
  function checkTritoneType() {
    gameState.isAnswered = true;
    const expectedType = gameState.currentInterval.isAugmented4th ? 'aug4' : 'dim5';
    const isCorrect = gameState.tritoneType === expectedType;
    
    // Update score
    if (isCorrect) {
      gameState.correctCount++;
    } else {
      gameState.wrongCount++;
    }
    updateScore();
    
    // Show interval info
    elements.intervalInfo.classList.remove('hidden');
    
    // Get resolution notes for tritone
    const resolution = getTritoneResolution(
      gameState.currentInterval.baseNote,
      gameState.currentInterval.displaySecondNote || gameState.currentInterval.secondNote,
      gameState.currentInterval.isAugmented4th
    );
    
    // Show tritone with resolution
    const tritoneText = `${gameState.currentInterval.baseNoteRu} → ${gameState.currentInterval.secondNoteRu}`;
    const resolutionText = `${resolution.note1Ru} → ${resolution.note2Ru}`;
    
    elements.intervalNotes.innerHTML = `
      <div style="font-size: 26px; font-weight: bold;">${tritoneText}</div>
      <div style="font-size: 16px; color: var(--tg-theme-hint-color); margin-top: 6px;">
        Разрешение (${resolution.direction}): <b>${resolutionText}</b>
      </div>
    `;
    
    // Show notation visualization for tritone
    showNotationVisualization(gameState.currentInterval.baseNote, gameState.currentInterval.secondNote);
    
    const tritoneNames = {
      'aug4': 'Увеличенная кварта',
      'dim5': 'Уменьшенная квинта'
    };
    elements.intervalName.textContent = tritoneNames[expectedType];
    
    // Show result
    elements.resultMessage.classList.remove('hidden');
    if (isCorrect) {
      elements.resultMessage.className = 'result success';
      elements.resultMessage.textContent = `✅ Правильно! Это ${tritoneNames[expectedType]}`;
      if (tg.HapticFeedback) {
        tg.HapticFeedback.notificationOccurred('success');
      }
    } else {
      elements.resultMessage.className = 'result error';
      elements.resultMessage.textContent = `❌ Неправильно. Это ${tritoneNames[expectedType]}`;
      if (tg.HapticFeedback) {
        tg.HapticFeedback.notificationOccurred('error');
      }
    }
    
    // Show next button
    elements.nextBtn.classList.remove('hidden');
    elements.playResolutionBtn.classList.remove('hidden');
    
    sendProgressToBot();
  }
  
  function checkAnswer(userAnswer) {
    if (gameState.isAnswered) return;
    
    gameState.isAnswered = true;
    const correct = gameState.currentInterval.semitones;
    const isCorrect = parseInt(userAnswer) === correct;
    
    // Update score
    if (isCorrect) {
      gameState.correctCount++;
    } else {
      gameState.wrongCount++;
    }
    updateScore();
    
    // Highlight buttons
    const buttons = elements.answerButtons.querySelectorAll('.answer-btn');
    buttons.forEach(btn => {
      const semitones = parseInt(btn.dataset.semitones);
      if (semitones === correct) {
        btn.classList.add('correct');
      } else if (semitones === parseInt(userAnswer) && !isCorrect) {
        btn.classList.add('wrong');
      }
    });
    
    // Show interval info
    elements.intervalInfo.classList.remove('hidden');
    elements.intervalNotes.textContent = `${gameState.currentInterval.baseNoteRu} → ${gameState.currentInterval.secondNoteRu}`;
    
    // Show notation visualization
    showNotationVisualization(gameState.currentInterval.baseNote, gameState.currentInterval.secondNote);
    
    // For tritone, show specific type if selected
    if (gameState.currentInterval.semitones === 6 && gameState.tritoneType) {
      const tritoneNames = {
        'aug4': 'Увеличенная кварта',
        'dim5': 'Уменьшенная квинта'
      };
      elements.intervalName.textContent = tritoneNames[gameState.tritoneType] || gameState.currentInterval.interval.name;
    } else {
      elements.intervalName.textContent = gameState.currentInterval.interval.name;
    }
    
    // Show result message
    elements.resultMessage.classList.remove('hidden');
    if (isCorrect) {
      elements.resultMessage.className = 'result success';
      elements.resultMessage.textContent = '✅ Правильно!';
      
      // Haptic feedback
      if (tg.HapticFeedback) {
        tg.HapticFeedback.notificationOccurred('success');
      }
    } else {
      elements.resultMessage.className = 'result error';
      elements.resultMessage.textContent = `❌ Неправильно. Правильный ответ: ${intervals[correct].name}`;
      
      // Haptic feedback
      if (tg.HapticFeedback) {
        tg.HapticFeedback.notificationOccurred('error');
      }
    }
    
    // Show next button
    elements.nextBtn.classList.remove('hidden');
    
    // Send data to bot
    sendProgressToBot();
  }
  
  function updateScore() {
    elements.correctCount.textContent = gameState.correctCount;
    elements.wrongCount.textContent = gameState.wrongCount;
  }
  
  function showNotationVisualization(note1, note2, octave1 = 4, octave2 = null) {
    // Use octave information from the current interval if available
    if (gameState.currentInterval && octave2 === null) {
      octave1 = gameState.currentInterval.baseNoteOctave || 4;
      octave2 = gameState.currentInterval.displaySecondNote ? 
                gameState.currentInterval.displaySecondNoteOctave : 
                gameState.currentInterval.secondNoteOctave || 4;
      // Use display note for tritones
      if (gameState.currentInterval.displaySecondNote) {
        note2 = gameState.currentInterval.displaySecondNote;
      }
    }
    
    elements.notationViz.classList.remove('hidden');
    elements.notationViz.innerHTML = '';
    
    // Create tabs for switching between staff and piano
    const tabsDiv = document.createElement('div');
    tabsDiv.className = 'visualization-tabs';
    
    const staffTab = document.createElement('button');
    staffTab.className = 'viz-tab active';
    staffTab.textContent = '🎼 Нотный стан';
    staffTab.dataset.view = 'staff';
    
    const pianoTab = document.createElement('button');
    pianoTab.className = 'viz-tab';
    pianoTab.textContent = '🎹 Клавиатура';
    pianoTab.dataset.view = 'piano';
    
    tabsDiv.appendChild(staffTab);
    tabsDiv.appendChild(pianoTab);
    
    const vizContainer = document.createElement('div');
    vizContainer.className = 'viz-content';
    
    // Show staff by default
    const staffSVG = staffVisualizer.createStaffSVG(note1, note2, octave1, octave2);
    vizContainer.appendChild(staffSVG);
    
    // Tab switching
    [staffTab, pianoTab].forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.viz-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        vizContainer.innerHTML = '';
        if (tab.dataset.view === 'staff') {
          const svg = staffVisualizer.createStaffSVG(note1, note2, octave1, octave2);
          vizContainer.appendChild(svg);
        } else {
          const svg = staffVisualizer.createPianoVisualization(note1, note2, octave1, octave2);
          vizContainer.appendChild(svg);
        }
      });
    });
    
    elements.notationViz.appendChild(tabsDiv);
    elements.notationViz.appendChild(vizContainer);
  }
  
  function sendProgressToBot() {
    // Send progress data to the bot
    const data = {
      action: 'progress',
      category: gameState.category,
      correct: gameState.correctCount,
      wrong: gameState.wrongCount,
      total: gameState.correctCount + gameState.wrongCount
    };
    
    tg.sendData(JSON.stringify(data));
  }
  
  // Wait for DOM to be ready before accessing elements
  window.addEventListener('DOMContentLoaded', () => {
    // Set default category
    if (elements.categoryBtns[0]) {
      elements.categoryBtns[0].classList.add('selected');
    }
  
    // Handle back button
    tg.BackButton.show();
    tg.BackButton.onClick(() => {
      if (screens.game.classList.contains('active')) {
        screens.game.classList.remove('active');
        screens.menu.classList.add('active');
        audioEngine.stopAll();
        // Remove test mode indicator
        const indicator = document.getElementById('test-mode-indicator');
        if (indicator) indicator.remove();
      } else {
        tg.close();
      }
    });
    
    // Keyboard shortcut for test mode (press 'T' key)
    document.addEventListener('keydown', (e) => {
      if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
        const testModeContainer = document.getElementById('test-mode-container');
        const testModeCheckbox = document.getElementById('test-mode-checkbox');
        
        if (testModeContainer && testModeContainer.style.display !== 'none' && testModeCheckbox) {
          testModeCheckbox.checked = !testModeCheckbox.checked;
          
          // Visual feedback
          testModeContainer.style.animation = 'pulse 0.3s';
          setTimeout(() => {
            testModeContainer.style.animation = '';
          }, 300);
        }
      }
    });
  });

})();
