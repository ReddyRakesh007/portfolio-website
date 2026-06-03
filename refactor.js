import fs from 'fs';

const mainContent = fs.readFileSync('main.js', 'utf8');

// 1. Extract audio logic and remove it from mainContent
// We already created src/audio.js, so we just remove it from main.js.
let newMain = mainContent.replace(/\/\/ 3\. Audio Player Logic[\s\S]*?(?=\/\/ 4\. Scroll Reveal Effects)/g, '');
newMain = newMain.replace(/\/\/ 9\. Draggable Audio Player[\s\S]*?}\n/g, '');

// 2. Extract scene logic
const sceneLogicRegex = /\/\/ 2\. Three\.js Background Initialization[\s\S]*?catch\(e\) \{\n  console\.warn\("Three\.js background disabled or failed to load:", e\);\n\}/g;
const sceneMatch = newMain.match(sceneLogicRegex);

if (sceneMatch) {
  let sceneContent = `import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export function initScene() {
${sceneMatch[0]}
}
`;
  // Fix imports inside scene Content if any, but they are top level in main.js
  fs.writeFileSync('src/scene.js', sceneContent);
  newMain = newMain.replace(sceneLogicRegex, '');
}

// 3. Extract UI logic
// We'll move the rest of the UI interactions to src/ui.js
const uiLogicRegex = /\/\/ 4\. Scroll Reveal Effects[\s\S]*?(?=\/\/ 8\. Initialize Game)/g;
const uiMatch = newMain.match(uiLogicRegex);

if (uiMatch) {
  let uiContent = `import { createIcons, icons } from 'lucide';\n\nexport function initUI() {\n${uiMatch[0]}\n}`;
  fs.writeFileSync('src/ui.js', uiContent);
  newMain = newMain.replace(uiLogicRegex, '');
}

// 4. Clean up main.js
let finalMain = `import './style.css';
import { createIcons, icons } from 'lucide';
import { initGame } from './game.js';
import { initAudio } from './src/audio.js';
import { initScene } from './src/scene.js';
import { initUI } from './src/ui.js';

// Preloader Logic
const preloader = document.getElementById('preloader');
const percentageEl = document.getElementById('loading-percentage');
const progressBarEl = document.getElementById('loading-progress');
let loadProgress = 0;

if (preloader && percentageEl) {
  const loadInterval = setInterval(() => {
    loadProgress += Math.floor(Math.random() * 15) + 5; 
    if (loadProgress >= 100) {
      loadProgress = 100;
      clearInterval(loadInterval);
      percentageEl.textContent = '100%';
      if (progressBarEl) progressBarEl.style.width = '100%';
      setTimeout(() => {
        preloader.classList.add('loaded');
        setTimeout(() => preloader.remove(), 800);
      }, 300);
    } else {
      percentageEl.textContent = loadProgress + '%';
      if (progressBarEl) progressBarEl.style.width = loadProgress + '%';
    }
  }, 40);
}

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
`;

fs.writeFileSync('main.js', finalMain);
console.log("Refactoring complete");
