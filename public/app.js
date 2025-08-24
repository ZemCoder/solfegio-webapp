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