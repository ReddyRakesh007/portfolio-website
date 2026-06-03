import { createIcons, icons } from 'lucide';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initUI() {
// 4. Scroll Reveal Effects
// Wait for preloader to finish before initializing animations
window.addEventListener('preloader-finished', () => {
  if (window.animationsStarted) return;
  window.animationsStarted = true;
  
  // Make all fade-in elements visible (we handle opacity with GSAP)
  gsap.set('.fade-in, .timeline-item, .skill-category, .project-card, .game-card', { visibility: 'visible' });

  // Hero Section Entry Animation
  const heroTl = gsap.timeline();
  heroTl.from('#hero .hero-content h1', { y: 50, autoAlpha: 0, duration: 1, ease: 'power3.out', clearProps: 'all' })
        .from('#hero .hero-content .subtitle', { y: 30, autoAlpha: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all' }, '-=0.6')
        .from('#hero .hero-content .description', { y: 20, autoAlpha: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all' }, '-=0.6')
        .from('#hero .hero-content .cta-buttons', { y: 20, autoAlpha: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all' }, '-=0.6');

  // General Fade-In Sections
  document.querySelectorAll('section.fade-in').forEach(section => {
    if (section.id !== 'hero') {
      gsap.from(section.querySelectorAll('.section-title'), {
        scrollTrigger: {
          trigger: section.querySelector('.section-title'),
          start: 'top 85%',
        },
        y: 30,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'all'
      });
    }
  });

  // Timeline Items Slide In
  document.querySelectorAll('.timeline-item').forEach((item, index) => {
    // Alternating slide-in from left and right
    const isOdd = index % 2 === 0;
    gsap.from(item, {
      scrollTrigger: {
        trigger: item,
        start: 'top 85%',
      },
      x: isOdd ? -50 : 50,
      autoAlpha: 0,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'all'
    });
  });

  // Skill Categories Stagger
  gsap.from('.skill-category', {
    scrollTrigger: {
      trigger: '.skills-grid',
      start: 'top 85%',
    },
    y: 40,
    autoAlpha: 0,
    duration: 0.8,
    stagger: 0.2,
    ease: 'power3.out',
    clearProps: 'all'
  });

  // Project Cards Stagger
  gsap.from('.project-card', {
    scrollTrigger: {
      trigger: '.projects-grid',
      start: 'top 85%',
    },
    scale: 0.9,
    y: 30,
    autoAlpha: 0,
    duration: 0.8,
    stagger: 0.15,
    ease: 'back.out(1.7)',
    clearProps: 'all'
  });
  
  // Game Cards Stagger
  gsap.from('.game-card', {
    scrollTrigger: {
      trigger: '.games-grid',
      start: 'top 85%',
    },
    y: 50,
    autoAlpha: 0,
    duration: 0.8,
    stagger: 0.15,
    ease: 'power3.out',
    clearProps: 'all'
  });
});

// Fallback
setTimeout(() => {
  if (!window.animationsStarted) {
    window.dispatchEvent(new Event('preloader-finished'));
  }
}, 3500);

// 5. Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLightMode = document.body.classList.contains('light-mode');
    
    // Save selection in localStorage
    localStorage.setItem('portfolio-theme', isLightMode ? 'light' : 'dark');
    
    // Update icon
    themeToggle.innerHTML = isLightMode ? '<i data-lucide="moon"></i>' : '<i data-lucide="sun"></i>';
    createIcons({ icons, nameAttr: 'data-lucide' });

    // Dispatch event to update 3D scene colors, lights, and mesh visibility
    window.dispatchEvent(new CustomEvent('theme-changed', { detail: { isLightMode } }));
  });
}

// 6. Mobile Navigation
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const navMenu = document.getElementById('nav-menu');

if (mobileMenuBtn && navMenu) {
  mobileMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    navMenu.classList.toggle('nav-active');
    
    if (navMenu.classList.contains('nav-active')) {
      mobileMenuBtn.innerHTML = '<i data-lucide="x"></i>';
    } else {
      mobileMenuBtn.innerHTML = '<i data-lucide="menu"></i>';
    }
    createIcons({ icons });
  });

  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('nav-active') && !navMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
      navMenu.classList.remove('nav-active');
      mobileMenuBtn.innerHTML = '<i data-lucide="menu"></i>';
      createIcons({ icons });
    }
  });

  const navLinks = navMenu.querySelectorAll('a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('nav-active');
      mobileMenuBtn.innerHTML = '<i data-lucide="menu"></i>';
      createIcons({ icons });
    });
  });
}

// 7. Interactive Features

// Custom Cursor
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');
window.addEventListener('mousemove', (e) => {
  if (cursorDot && cursorRing) {
    cursorDot.style.opacity = '1';
    cursorRing.style.opacity = '1';
    const posX = e.clientX;
    const posY = e.clientY;
    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;
    
    setTimeout(() => {
      cursorRing.style.left = `${posX}px`;
      cursorRing.style.top = `${posY}px`;
    }, 50);
  }
});

document.addEventListener('mouseleave', () => {
  if (cursorDot) cursorDot.style.opacity = '0';
  if (cursorRing) cursorRing.style.opacity = '0';
});

document.addEventListener('mouseenter', () => {
  if (cursorDot) cursorDot.style.opacity = '1';
  if (cursorRing) cursorRing.style.opacity = '1';
});

const hoverElements = document.querySelectorAll('a, button, .project-card, .timeline-item');
hoverElements.forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

// Scroll Progress Bar & Audio Player Position
const scrollProgress = document.getElementById('scroll-progress');
const footer = document.querySelector('.glass-footer');
const floatingPlayer = document.querySelector('.floating-player');

window.addEventListener('scroll', () => {
  if (scrollProgress) {
    const scrollPx = document.documentElement.scrollTop || document.body.scrollTop;
    const winHeightPx = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = `${(scrollPx / winHeightPx) * 100}%`;
    scrollProgress.style.width = scrolled;
  }
  
  if (footer && floatingPlayer) {
    const footerRect = footer.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    
    if (footerRect.top < windowHeight) {
      const overlap = windowHeight - footerRect.top;
      floatingPlayer.style.bottom = `calc(1rem + ${overlap}px)`;
    } else {
      floatingPlayer.style.bottom = '1rem';
    }
  }
});

// Typewriter Effect
const words = ["Full Stack Web Developer", "Problem Solver", "UI/UX Enthusiast", "Creative Thinker"];
let i = 0;
let timer;
function typingEffect() {
  const target = document.getElementById('typewriter');
  if (!target) return;
  let word = words[i].split("");
  var loopTyping = function() {
    if (word.length > 0) {
      target.innerHTML += word.shift();
    } else {
      setTimeout(deletingEffect, 2000);
      return false;
    }
    timer = setTimeout(loopTyping, 100);
  };
  loopTyping();
}
function deletingEffect() {
  const target = document.getElementById('typewriter');
  if (!target) return;
  let word = words[i].split("");
  var loopDeleting = function() {
    if (word.length > 0) {
      word.pop();
      target.innerHTML = word.join("");
    } else {
      i = (i + 1) % words.length;
      setTimeout(typingEffect, 500);
      return false;
    }
    timer = setTimeout(loopDeleting, 50);
  };
  loopDeleting();
}
window.addEventListener('preloader-finished', () => {
  setTimeout(typingEffect, 500);
});

// Project Filtering
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const filterValue = btn.getAttribute('data-filter');
    
    projectCards.forEach(card => {
      // Setup transition for smooth filtering
      card.style.transition = 'all 0.3s ease';
      
      if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
        card.style.display = 'flex';
        setTimeout(() => { 
          card.style.opacity = '1'; 
          card.style.transform = 'scale(1)'; 
        }, 10);
      } else {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.8)';
        setTimeout(() => { card.style.display = 'none'; }, 300);
      }
    });
  });
});

// 3D Card Tilt Effect & Spotlight
const glassCards = document.querySelectorAll('.glass-card');
glassCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    card.style.setProperty('--spotlight-x', `${x}px`);
    card.style.setProperty('--spotlight-y', `${y}px`);
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)`;
  });
});

// Contact Form Logic
const contactForm = document.querySelector('.contact-form');
const toastContainer = document.getElementById('toast-container');
const submitBtn = document.getElementById('submit-btn');

if (contactForm && toastContainer && submitBtn) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const btnText = submitBtn.querySelector('.btn-text');
    const loader = submitBtn.querySelector('.loader');
    btnText.classList.add('hidden');
    loader.classList.remove('hidden');
    submitBtn.disabled = true;

    try {
      const formData = new FormData(contactForm);
      const name = formData.get('name');
      const email = formData.get('email');
      const message = formData.get('message');
      
      const subject = encodeURIComponent(`New Message from ${name}`);
      const body = encodeURIComponent(`${message}\n\n---\nFrom: ${name} (${email})`);
      
      window.location.href = `mailto:jaitherider007@gmail.com?subject=${subject}&body=${body}`;
      
      showToast('Opening your email client...', 'check-circle');
      contactForm.reset();
    } catch (error) {
      showToast('Oops! Something went wrong.', 'alert-circle');
    } finally {
      btnText.classList.remove('hidden');
      loader.classList.add('hidden');
      submitBtn.disabled = false;
    }

    function showToast(message, icon) {
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerHTML = `<i data-lucide="${icon}"></i> ${message}`;
      toastContainer.appendChild(toast);
      createIcons({ icons, nameAttr: 'data-lucide' });

      setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }
  });
}


}