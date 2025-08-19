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