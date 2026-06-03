import { createIcons, icons } from 'lucide';

export function initAudio() {
  const audio = document.getElementById('bg-audio');
  const playBtn = document.getElementById('play-pause');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const trackNameEl = document.getElementById('track-name');
  const visualizerCanvas = document.getElementById('audio-visualizer');
  
  if (!audio || !visualizerCanvas) return;
  
  const playlist = [
    { name: "Atmosphere", src: "/audio/song1.mp3" },
    { name: "Deep Focus", src: "/audio/song2.mp3" },
    { name: "Upbeat Energy", src: "/audio/song3.mp3" }
  ];
  let currentTrackIndex = 0;
  let isPlaying = false;
  
  // Web Audio API Context
  let audioContext = null;
  let analyser = null;
  let dataArray = null;
  let source = null;
  let isAudioContextInitialized = false;

  const vizCtx = visualizerCanvas.getContext('2d');
  const numBars = 12;

  function initAudioContext() {
    if (isAudioContextInitialized) return;
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioContext.createAnalyser();
      source = audioContext.createMediaElementSource(audio);
      
      source.connect(analyser);
      analyser.connect(audioContext.destination);
      
      analyser.fftSize = 64; 
      const bufferLength = analyser.frequencyBinCount;
      dataArray = new Uint8Array(bufferLength);
      
      isAudioContextInitialized = true;
    } catch (e) {
      console.warn("Web Audio API not supported or initialization failed.", e);
    }
  }

  function drawVisualizer() {
    requestAnimationFrame(drawVisualizer);
    
    const width = visualizerCanvas.width;
    const height = visualizerCanvas.height;
    vizCtx.clearRect(0, 0, width, height);
    
    const barWidth = (width / numBars) - 1.5;
    
    if (isAudioContextInitialized && isPlaying) {
      analyser.getByteFrequencyData(dataArray);
      
      for(let i = 0; i < numBars; i++) {
        // Map frequencies to our bars
        const value = dataArray[i + 2] || 0; // Skip lowest frequencies
        const percent = value / 255;
        const barHeight = Math.max(1, percent * height);
        
        const r = Math.floor(255 * (i / numBars));
        const g = Math.floor(50 + 205 * Math.abs(Math.sin(Date.now() * 0.001 + i * 0.2)));
        const b = Math.floor(255 - 255 * (i / numBars));
        
        vizCtx.fillStyle = `rgb(${r},${g},${b})`;
        const x = i * (barWidth + 1.5);
        const y = height - barHeight;
        
        vizCtx.beginPath();
        vizCtx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
        vizCtx.fill();
      }
    } else {
      // Idle state
      for(let i = 0; i < numBars; i++) {
        const barHeight = 1;
        const r = Math.floor(255 * (i / numBars));
        const g = Math.floor(50 + 205 * Math.abs(Math.sin(Date.now() * 0.001 + i * 0.2)));
        const b = Math.floor(255 - 255 * (i / numBars));
        
        vizCtx.fillStyle = `rgb(${r},${g},${b})`;
        const x = i * (barWidth + 1.5);
        const y = height - barHeight;
        
        vizCtx.beginPath();
        vizCtx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
        vizCtx.fill();
      }
    }
  }
  drawVisualizer();

  function loadTrack(index) {
    if (playlist[index]) {
      audio.src = playlist[index].src;
      if (trackNameEl) trackNameEl.textContent = playlist[index].name;
      if (isPlaying) {
        audio.play().catch(e => console.log(e));
      }
    }
  }

  function togglePlay() {
    initAudioContext();
    if (audioContext && audioContext.state === 'suspended') {
      audioContext.resume();
    }
    
    if (isPlaying) {
      audio.pause();
      if(playBtn) playBtn.innerHTML = '<i data-lucide="play"></i>';
    } else {
      audio.play().catch(e => console.log("Audio play prevented", e));
      if(playBtn) playBtn.innerHTML = '<i data-lucide="pause"></i>';
    }
    // Update icons globally
    createIcons({
      icons,
      nameAttr: 'data-lucide'
    });
    isPlaying = !isPlaying;
  }

  function nextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    loadTrack(currentTrackIndex);
  }

  function prevTrack() {
    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    loadTrack(currentTrackIndex);
  }

  if(playBtn) playBtn.addEventListener('click', togglePlay);
  if(nextBtn) nextBtn.addEventListener('click', nextTrack);
  if(prevBtn) prevBtn.addEventListener('click', prevTrack);
  audio.addEventListener('ended', nextTrack);

  // Attempt Autoplay
  setTimeout(() => {
    loadTrack(currentTrackIndex);
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        isPlaying = true;
        initAudioContext();
        if(playBtn) playBtn.innerHTML = '<i data-lucide="pause"></i>';
        createIcons({ icons, nameAttr: 'data-lucide' });
      }).catch(e => {
        console.log("Autoplay blocked. Will play on first interaction.");
        const startOnInteract = () => {
          if (!isPlaying) togglePlay();
          ['click', 'scroll', 'keydown', 'touchstart'].forEach(evt => 
            document.removeEventListener(evt, startOnInteract)
          );
        };
        ['click', 'scroll', 'keydown', 'touchstart'].forEach(evt => 
          document.addEventListener(evt, startOnInteract, { passive: true })
        );
      });
    }
  }, 800);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (isPlaying) audio.pause();
    } else {
      if (isPlaying) audio.play().catch(e => console.log("Auto-play prevented", e));
    }
  });

  return { togglePlay, nextTrack, prevTrack };
}
