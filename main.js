import './style.css';
import { createIcons, icons } from 'lucide';
import { initGame } from './game.js';
import { initAudio } from './src/audio.js';
import { initScene } from './src/scene.js';
import { initUI } from './src/ui.js';

// Preloader Logic moved to LoadingManager in scene.js

// Initialize Icons
createIcons({ icons });

// Sync theme from localStorage
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'light') {
  document.body.classList.add('light-mode');
} else if (savedTheme === 'dark') {
  document.body.classList.remove('light-mode');
}

// Initialize Modules
initScene();
initAudio();
initUI();
initGame();
