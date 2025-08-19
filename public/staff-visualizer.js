class StaffVisualizer {
  constructor() {
    this.notePositions = {
      'C': { line: 0, ledger: true },
      'C#': { line: 0, ledger: true, sharp: true },
      'Db': { line: 1, flat: true },
      'D': { line: 1 },
      'D#': { line: 1, sharp: true },
      'Eb': { line: 2, flat: true },
      'E': { line: 2 },
      'F': { line: 3 },
      'F#': { line: 3, sharp: true },
      'Gb': { line: 4, flat: true },
      'G': { line: 4 },
      'G#': { line: 4, sharp: true },
      'Ab': { line: 5, flat: true },
      'A': { line: 5 },
      'A#': { line: 5, sharp: true },
      'Bb': { line: 6, flat: true },
      'B': { line: 6 },
    };
    
    this.octaveOffsets = {
      3: -7,
      4: 0,
      5: 7
    };
  }

  createStaffSVG(note1, note2, octave = 4) {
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
    
    const note1Data = this.getNotePosition(note1, octave);
    const note2Data = this.getNotePosition(note2, octave);
    
    const note1X = 120;
    const note2X = 200;
    
    this.drawNote(svg, note1X, note1Data.y + staffTop, note1Data, 'var(--tg-theme-link-color)');
    this.drawNote(svg, note2X, note2Data.y + staffTop, note2Data, 'var(--tg-theme-button-color)');
    
    svg.appendChild(staffGroup);
    
    return svg;
  }

  getNotePosition(note, octave = 4) {
    const baseNote = note.replace(/\d/, '');
    const noteOctave = note.match(/\d/) ? parseInt(note.match(/\d/)[0]) : octave;
    
    let position = this.notePositions[baseNote];
    if (!position) {
      position = this.notePositions[baseNote[0]];
    }
    
    const octaveOffset = this.octaveOffsets[noteOctave] || 0;
    const finalLine = position.line + octaveOffset;
    
    const y = 88 - (finalLine * 6);
    
    return {
      y: y,
      line: finalLine,
      ledger: finalLine < 0 || finalLine > 8,
      sharp: position.sharp,
      flat: position.flat,
      note: baseNote
    };
  }

  drawNote(svg, x, y, noteData, color) {
    const noteGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    if (noteData.ledger) {
      if (noteData.line <= 0) {
        for (let i = 0; i >= noteData.line; i -= 2) {
          if (i <= 0) {
            const ledger = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            ledger.setAttribute('x1', x - 12);
            ledger.setAttribute('x2', x + 12);
            ledger.setAttribute('y1', 88 - i * 6);
            ledger.setAttribute('y2', 88 - i * 6);
            ledger.setAttribute('stroke', 'currentColor');
            ledger.setAttribute('stroke-width', 1);
            ledger.setAttribute('opacity', 0.6);
            noteGroup.appendChild(ledger);
          }
        }
      }
      
      if (noteData.line >= 10) {
        for (let i = 10; i <= noteData.line; i += 2) {
          const ledger = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          ledger.setAttribute('x1', x - 12);
          ledger.setAttribute('x2', x + 12);
          ledger.setAttribute('y1', 88 - i * 6);
          ledger.setAttribute('y2', 88 - i * 6);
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
    const stemUp = noteData.line < 4;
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
      sharp.setAttribute('y', y + 5);
      sharp.setAttribute('font-size', '18');
      sharp.setAttribute('fill', 'currentColor');
      sharp.textContent = '♯';
      noteGroup.appendChild(sharp);
    }
    
    if (noteData.flat) {
      const flat = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      flat.setAttribute('x', x - 15);
      flat.setAttribute('y', y + 5);
      flat.setAttribute('font-size', '18');
      flat.setAttribute('fill', 'currentColor');
      flat.textContent = '♭';
      noteGroup.appendChild(flat);
    }
    
    svg.appendChild(noteGroup);
  }

  createPianoVisualization(note1, note2) {
    const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const blackKeys = ['C#', 'D#', 'F#', 'G#', 'A#'];
    const blackKeyPositions = {
      'C#': 1, 'D#': 2, 'F#': 4, 'G#': 5, 'A#': 6
    };
    
    const width = 300;
    const height = 80;
    const whiteKeyWidth = width / 7;
    const blackKeyWidth = whiteKeyWidth * 0.6;
    const blackKeyHeight = height * 0.6;
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    
    const normalizeNote = (note) => {
      const baseNote = note.replace(/\d/, '');
      const enharmonics = {
        'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'
      };
      return enharmonics[baseNote] || baseNote;
    };
    
    const norm1 = normalizeNote(note1);
    const norm2 = normalizeNote(note2);
    
    for (let i = 0; i < 7; i++) {
      const key = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      key.setAttribute('x', i * whiteKeyWidth);
      key.setAttribute('y', 0);
      key.setAttribute('width', whiteKeyWidth - 2);
      key.setAttribute('height', height);
      key.setAttribute('fill', 'white');
      key.setAttribute('stroke', 'currentColor');
      key.setAttribute('stroke-width', 1);
      
      const keyNote = whiteKeys[i];
      if (keyNote === norm1 || keyNote === norm2) {
        key.setAttribute('fill', keyNote === norm1 ? 'var(--tg-theme-link-color)' : 'var(--tg-theme-button-color)');
        key.setAttribute('opacity', 0.7);
      }
      
      svg.appendChild(key);
    }
    
    const blackKeyOffsets = {
      'C#': whiteKeyWidth * 0.65,
      'D#': whiteKeyWidth * 1.65,
      'F#': whiteKeyWidth * 3.65,
      'G#': whiteKeyWidth * 4.65,
      'A#': whiteKeyWidth * 5.65
    };
    
    for (const blackKey of blackKeys) {
      const key = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      key.setAttribute('x', blackKeyOffsets[blackKey]);
      key.setAttribute('y', 0);
      key.setAttribute('width', blackKeyWidth);
      key.setAttribute('height', blackKeyHeight);
      key.setAttribute('fill', '#333');
      
      if (blackKey === norm1 || blackKey === norm2) {
        key.setAttribute('fill', blackKey === norm1 ? 'var(--tg-theme-link-color)' : 'var(--tg-theme-button-color)');
      }
      
      svg.appendChild(key);
    }
    
    return svg;
  }
}

window.staffVisualizer = new StaffVisualizer();