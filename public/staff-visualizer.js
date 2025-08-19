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