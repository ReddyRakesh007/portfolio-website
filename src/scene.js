import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export function initScene() {
  let scene, camera, renderer, composer, bloomPass;
  let particles, particleGeo, particleMat;
  let linesMesh, linesGeo, linesMat;
  
  const particleCount = 700; // Increased for higher density
  const maxDistance = 120; // Connection distance
  
  const positions = new Float32Array(particleCount * 3);
  const velocities = [];
  
  // Mouse interaction
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;
  const windowHalfX = window.innerWidth / 2;
  const windowHalfY = window.innerHeight / 2;

  // Premium Colors based on theme
  const darkThemeColors = {
    particle: 0x00f0ff, // Neon Cyan for stunning contrast
    line: 0xd946ef,     // Neon Magenta (matches UI accent)
    bg: 0x05020d        // Deep space black
  };
  
  const lightThemeColors = {
    particle: 0x1e1b4b, // Very Dark Indigo for max visibility
    line: 0x4f46e5,     // Strong Blue/Indigo
    bg: 0xf5f3ff        // Clean off-white
  };

  const savedTheme = localStorage.getItem('portfolio-theme');
  const isLightMode = savedTheme === 'light';
  let currentColors = isLightMode ? lightThemeColors : darkThemeColors;

  // Setup DOM
  const canvas = document.getElementById('webgl-canvas');
  if (!canvas) return;

  // Init Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(currentColors.bg);
  scene.fog = new THREE.FogExp2(currentColors.bg, 0.001);

  // Camera
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 2000);
  camera.position.z = 400; // Move camera much closer

  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Composer
  composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
  bloomPass.threshold = 0;
  // Disable bloom entirely in light mode on init
  bloomPass.strength = isLightMode ? 0.0 : 1.2;
  bloomPass.radius = 0.5;
  composer.addPass(bloomPass);

  // Generate Particles (Standard & Anchor Nodes)
  const sizes = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    // Generate within a much tighter volume so they are densely packed and highly visible
    positions[i * 3] = (Math.random() - 0.5) * 1000;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 1000;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 1000;

    velocities.push({
      x: (Math.random() - 0.5) * 1.5,
      y: (Math.random() - 0.5) * 1.5,
      z: (Math.random() - 0.5) * 1.5,
      baseX: positions[i * 3],
      baseY: positions[i * 3 + 1],
      baseZ: positions[i * 3 + 2]
    });

    // Make 5% of particles "Anchor Nodes" (much larger and brighter)
    sizes[i] = Math.random() > 0.95 ? 24 : 8;
  }

  particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  // Circular texture for points with soft glow
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 64;
  texCanvas.height = 64;
  const context = texCanvas.getContext('2d');
  const grad = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
  grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = grad;
  context.fillRect(0, 0, 64, 64);
  const pointTex = new THREE.CanvasTexture(texCanvas);

  // We must use ShaderMaterial or size attenuation logic if we want varying sizes.
  // Actually, PointsMaterial does not support per-vertex sizing without a shader.
  // We will just use the standard PointsMaterial and the map will give a nice soft look.
  particleMat = new THREE.PointsMaterial({
    color: currentColors.particle,
    size: 20, // Increase base size so particles are clearly visible
    map: pointTex,
    blending: isLightMode ? THREE.NormalBlending : THREE.AdditiveBlending,
    transparent: true,
    opacity: isLightMode ? 0.8 : 1.0,
    depthWrite: false,
    sizeAttenuation: true
  });

  particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Lines
  const maxLines = (particleCount * (particleCount - 1)) / 2;
  const linePositionsArray = new Float32Array(maxLines * 6);
  
  linesGeo = new THREE.BufferGeometry();
  linesGeo.setAttribute('position', new THREE.BufferAttribute(linePositionsArray, 3));
  
  linesMat = new THREE.LineBasicMaterial({
    color: currentColors.line,
    transparent: true,
    opacity: isLightMode ? 0.6 : 0.35, // Greatly increase line visibility
    blending: isLightMode ? THREE.NormalBlending : THREE.AdditiveBlending,
    depthWrite: false
  });

  linesMesh = new THREE.LineSegments(linesGeo, linesMat);
  scene.add(linesMesh);

  // GSAP Scroll Animation State
  let scrollState = {
    z: 400,
    rotY: 0,
    rotX: 0
  };

  gsap.to(scrollState, {
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.5
    },
    z: -300,
    rotY: Math.PI / 1.5,
    rotX: Math.PI / 3,
    ease: 'none'
  });

  // Events
  document.addEventListener('mousemove', onDocumentMouseMove, false);
  window.addEventListener('resize', onWindowResize, false);
  
  window.addEventListener('theme-changed', (e) => {
    const isLightMode = e.detail.isLightMode;
    currentColors = isLightMode ? lightThemeColors : darkThemeColors;
    
    scene.background.setHex(currentColors.bg);
    if (scene.fog) scene.fog.color.setHex(currentColors.bg);
    particleMat.color.setHex(currentColors.particle);
    linesMat.color.setHex(currentColors.line);
    
    // Disable bloom completely in light mode to prevent it from washing out the lines to white
    bloomPass.strength = isLightMode ? 0.0 : 1.2;
    
    particleMat.blending = isLightMode ? THREE.NormalBlending : THREE.AdditiveBlending;
    particleMat.opacity = isLightMode ? 0.8 : 1.0;
    particleMat.needsUpdate = true;
    
    linesMat.blending = isLightMode ? THREE.NormalBlending : THREE.AdditiveBlending;
    linesMat.opacity = isLightMode ? 0.6 : 0.35;
    linesMat.needsUpdate = true;
  });

  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  }

  let eventMouseX = window.innerWidth / 2;
  let eventMouseY = window.innerHeight / 2;

  function onDocumentMouseMove(event) {
    mouseX = event.clientX - windowHalfX;
    mouseY = event.clientY - windowHalfY;
    eventMouseX = event.clientX;
    eventMouseY = event.clientY;
  }

  // Hide loader (simulating the loading manager that was removed)
  const loader = document.getElementById('preloader');
  const progressText = document.getElementById('loading-percentage');
  const progressBar = document.getElementById('loading-progress');
  
  if (loader) {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      if (progressText) progressText.innerText = `${progress}%`;
      if (progressBar) progressBar.style.width = `${progress}%`;
      
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          loader.classList.add('loaded');
          window.dispatchEvent(new Event('preloader-finished'));
          setTimeout(() => loader.remove(), 1000);
        }, 300);
      }
    }, 60);
  }

  function animate() {
    requestAnimationFrame(animate);

    targetX = mouseX * 0.05;
    targetY = mouseY * 0.05;

    // Slow drift of the entire network + scroll rotation
    particles.rotation.y += 0.0005;
    linesMesh.rotation.y += 0.0005;
    particles.rotation.x += 0.0002;
    linesMesh.rotation.x += 0.0002;
    
    // Apply scroll-based rotation offset
    scene.rotation.y = scrollState.rotY;
    scene.rotation.x = scrollState.rotX;

    // Interactive camera panning + Scroll Depth
    camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 0.5 - camera.position.y) * 0.02;
    camera.position.z += (scrollState.z - camera.position.z) * 0.05;
    camera.lookAt(scene.position);

    // Update particle positions with physics and mouse repulsion
    const positionsAttr = particleGeo.attributes.position.array;
    
    // Calculate mouse world position roughly
    const vector = new THREE.Vector3( (eventMouseX / window.innerWidth) * 2 - 1, -(eventMouseY / window.innerHeight) * 2 + 1, 0.5 );
    vector.unproject(camera);
    const dir = vector.sub(camera.position).normalize();
    const distance = - camera.position.z / dir.z;
    const mousePos = camera.position.clone().add(dir.multiplyScalar(distance));

    for (let i = 0; i < particleCount; i++) {
      let px = positionsAttr[i * 3];
      let py = positionsAttr[i * 3 + 1];
      let pz = positionsAttr[i * 3 + 2];

      // Base velocity movement
      px += velocities[i].x;
      py += velocities[i].y;
      pz += velocities[i].z;

      // Mouse repulsion physics
      const dx = px - mousePos.x;
      const dy = py - mousePos.y;
      const dz = pz - mousePos.z;
      const distToMouseSq = dx*dx + dy*dy + dz*dz;
      
      if (distToMouseSq < 40000) { // Repel radius
        const force = (40000 - distToMouseSq) / 40000;
        px += (dx * force * 0.05);
        py += (dy * force * 0.05);
      }

      // Bounce off invisible boundary cube
      if (Math.abs(px) > 500) velocities[i].x *= -1;
      if (Math.abs(py) > 500) velocities[i].y *= -1;
      if (Math.abs(pz) > 500) velocities[i].z *= -1;

      positionsAttr[i * 3] = px;
      positionsAttr[i * 3 + 1] = py;
      positionsAttr[i * 3 + 2] = pz;
    }
    particleGeo.attributes.position.needsUpdate = true;

    // Update lines
    let lineCount = 0;
    const linePosAttr = linesGeo.attributes.position.array;
    
    for (let i = 0; i < particleCount; i++) {
      for (let j = i + 1; j < particleCount; j++) {
        const dx = positionsAttr[i * 3] - positionsAttr[j * 3];
        const dy = positionsAttr[i * 3 + 1] - positionsAttr[j * 3 + 1];
        const dz = positionsAttr[i * 3 + 2] - positionsAttr[j * 3 + 2];
        const distSq = dx*dx + dy*dy + dz*dz;
        
        // Use distance squared to avoid Math.sqrt computation cost
        if (distSq < maxDistance * maxDistance) {
          linePosAttr[lineCount * 6] = positionsAttr[i * 3];
          linePosAttr[lineCount * 6 + 1] = positionsAttr[i * 3 + 1];
          linePosAttr[lineCount * 6 + 2] = positionsAttr[i * 3 + 2];
          linePosAttr[lineCount * 6 + 3] = positionsAttr[j * 3];
          linePosAttr[lineCount * 6 + 4] = positionsAttr[j * 3 + 1];
          linePosAttr[lineCount * 6 + 5] = positionsAttr[j * 3 + 2];
          lineCount++;
        }
      }
    }
    
    linesGeo.attributes.position.needsUpdate = true;
    linesGeo.setDrawRange(0, lineCount * 2);

    composer.render();
  }

  animate();
}
