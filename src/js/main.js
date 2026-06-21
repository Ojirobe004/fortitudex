/**
 * FortitudeX - Elite Digital Media & Growth Engine Agency
 * Global Orchestration Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize general behaviors on first load
  initLenis();
  initCustomCursor();
  initPageInteractions();
  initBarbaTransition();
});

let lenisInstance = null;

// Initialize Sweet Kinetic Scrolling via Lenis
function initLenis() {
  if (typeof Lenis !== 'undefined') {
    lenisInstance = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.1,
      smoothTouch: false,
      touchMultiplier: 1.5,
      infinite: false,
    });

    const raf = (time) => {
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }
}

// Global interactions registry for Barba hydration
function initPageInteractions() {
  initClock();
  initScrollIndicator();
  initMuteToggle();
  initBottomSheets(); // Init sheet listeners immediately so modal drawers are bound
  updateActiveNavLinks();
  initPageLoader();
  
  // Fast render standard visible icons upfront
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
  
  // Initialize Lazy Hydration for below-the-fold elements
  initLazyHydration();
  
  // Bind interactive elements to custom cursor hover actions
  bindCursorEvents();
}

// Lazy Hydration Observer Engine
function initLazyHydration() {
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  
  const hydrationObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;
        if (target.dataset.hydrated) return;
        
        hydrateComponent(target);
        
        target.dataset.hydrated = 'true';
        observer.unobserve(target);
      }
    });
  }, {
    root: null,
    rootMargin: isMobile ? '120px 0px 120px 0px' : '260px 0px 260px 0px',
    threshold: 0.01
  });

  // Query sections, footer, and other heavy components below the top fold
  const containers = document.querySelectorAll('main section, footer, .FAQ-container');
  containers.forEach(container => {
    const rect = container.getBoundingClientRect();
    const isHeroFold = rect.top < 450;
    
    if (isHeroFold && window.scrollY === 0) {
      // Hydrate hero and above-the-fold immediately on load
      hydrateComponent(container);
    } else {
      // Lazy hydrate on close viewport approach
      hydrationObserver.observe(container);
    }
  });
}

// Localized Hydrator
function hydrateComponent(container) {
  // 1. Create icons for this container
  if (typeof lucide !== 'undefined') {
    lucide.createIcons({
      attrs: { class: 'lucide' }
    });
  }

  // 2. Attach hover sounds
  initHoverSounds(container);

  // 3. Hover effects and 3D tilts
  initCardHoverEffects(container);

  // 4. Component-specific binders
  
  // Stats counters
  if (container.querySelector('.counter-stat') || container.classList.contains('counter-stat')) {
    initLiveStats(container);
  }
  
  // FAQ accordion
  if (container.querySelector('.faq-trigger') || container.classList.contains('FAQ-container')) {
    initFaqAccordion(container);
  }
  
  // Read More toggles
  if (container.querySelector('.solutions-readmore-btn')) {
    initReadMoreToggles(container);
  }

  // Terminal rows
  if (container.querySelector('.terminal-row')) {
    initContactTerminal(container);
  }

  // Briefing form
  if (container.querySelector('#growth-planner-form') || container.id === 'growth-planner-form') {
    initBriefingForm(container);
  }

  // Showcase portfolios Filters
  if (container.querySelector('[data-filter]')) {
    initWorkFilters(container);
  }

  // Custom styled dropdown selectors
  initCustomSelects(container);

  // Scroll Entrance Reveals
  initIntersectionReveals(container);
  animateEntranceElements(container);

  // Bind any newly hydrated interactive elements
  bindCursorEvents(container);
}

// Counting up live statistics with GSAP
function initLiveStats(container) {
  const root = container || document;
  const statsElements = root.querySelectorAll('.counter-stat');
  statsElements.forEach(elem => {
    if (elem.dataset.counterStarted) return;
    elem.dataset.counterStarted = 'true';
    const target = parseFloat(elem.getAttribute('data-target')) || 0;
    const prefix = elem.getAttribute('data-prefix') || '';
    const suffix = elem.getAttribute('data-suffix') || '';
    const duration = 1.8;
    
    // reset element
    elem.textContent = prefix + '0' + suffix;
    
    const obj = { value: 0 };
    gsap.to(obj, {
      value: target,
      duration: duration,
      ease: 'power2.out',
      onUpdate: () => {
        if (Number.isInteger(target)) {
          elem.textContent = prefix + Math.floor(obj.value) + suffix;
        } else {
          elem.textContent = prefix + obj.value.toFixed(1) + suffix;
        }
      }
    });
  });
}

// Portfolio/Work discipline filtering mechanics
function initWorkFilters(container) {
  const root = container || document;
  const filterBtns = root.querySelectorAll('[data-filter]');
  if (filterBtns.length === 0) return;
  
  const workCards = document.querySelectorAll('.stack-card, .grid-card');
  if (workCards.length === 0) return;

  filterBtns.forEach(btn => {
    if (btn.dataset.filterInitialized) return;
    btn.dataset.filterInitialized = 'true';
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('bg-black', 'text-white', 'border-black');
        b.classList.add('bg-white', 'text-neutral-500', 'border-neutral-200');
      });
      
      btn.classList.remove('bg-white', 'text-neutral-500', 'border-neutral-200');
      btn.classList.add('bg-black', 'text-white', 'border-black');

      const filterVal = btn.getAttribute('data-filter');

      workCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filterVal === 'all' || cat === filterVal) {
          gsap.killTweensOf(card);
          card.style.display = 'flex';
          gsap.to(card, {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            ease: 'power2.out'
          });
        } else {
          gsap.killTweensOf(card);
          gsap.to(card, {
            opacity: 0,
            scale: 0.95,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => {
              card.style.display = 'none';
            }
          });
        }
      });
      
      setTimeout(() => {
        if (lenisInstance) lenisInstance.resize();
      }, 350);
    });
  });
}

// Active State Highlighting for Floating Dock
function updateActiveNavLinks() {
  const currentPath = window.location.pathname;
  const dockLinks = document.querySelectorAll('.bottom-dock-nav-item');
  dockLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    
    const isHome = href === '/' || href === 'index.html' || href === './index.html' || href.endsWith('/index.html') || href === '';
    let isActive = false;
    
    if (isHome) {
      isActive = currentPath === '/' || currentPath.endsWith('index.html') || currentPath === '' || currentPath.endsWith('/');
    } else {
      // split and clean values
      const cleanHref = href.replace(/^\//, '');
      isActive = currentPath.includes(cleanHref);
    }
    
    if (isActive) {
      link.classList.add('text-[#FF4D00]', 'font-bold', 'scale-105');
      link.classList.remove('text-neutral-400', 'font-medium');
      if (!link.querySelector('.nav-indicator')) {
        const dot = document.createElement('span');
        dot.className = 'nav-indicator w-1 h-1 rounded-full bg-[#FF4D00] block ml-1 animate-pulse';
        link.appendChild(dot);
      }
    } else {
      link.classList.remove('text-[#FF4D00]', 'font-bold', 'scale-105');
      link.classList.add('text-neutral-400', 'font-medium');
      const dot = link.querySelector('.nav-indicator');
      if (dot) dot.remove();
    }
  });
}

// Staggered layout entrance animation using GSAP & ScrollTrigger
function animateEntranceElements(container) {
  const root = container || document;
  const targetElements = root.querySelectorAll('.bento-reveal, .solutions-card, .stagger-reveal, [stagger-reveal], .stack-card');
  if (targetElements.length === 0) return;

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    // Fallback if ScrollTrigger is not loaded
    targetElements.forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  // Register plugin
  gsap.registerPlugin(ScrollTrigger);

  // Respect system reduced-motion choice
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    targetElements.forEach(el => {
      gsap.set(el, { opacity: 1, y: 0, scale: 1 });
    });
    return;
  }

  // Animate bento layout blocks or modules on scroll
  const bentoBlocks = root.querySelectorAll('.bento-reveal, .solutions-card');
  bentoBlocks.forEach(block => {
    if (block.dataset.stRevealBound) return;
    block.dataset.stRevealBound = 'true';
    const children = block.querySelectorAll('.stagger-reveal, [stagger-reveal]');
    if (children.length > 0) {
      gsap.fromTo(children, {
        opacity: 0,
        y: 40
      }, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: block,
          start: 'top 92%',
          toggleActions: 'play none none none'
        }
      });
    } else {
      gsap.fromTo(block, {
        opacity: 0,
        y: 35
      }, {
        opacity: 1,
        y: 0,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: block,
          start: 'top 92%',
          toggleActions: 'play none none none'
        }
      });
    }
  });

  // Individual elements outside bento containers
  const items = root.querySelectorAll('.stagger-reveal, [stagger-reveal], .stack-card');
  items.forEach(item => {
    if (item.dataset.stRevealBound) return;
    item.dataset.stRevealBound = 'true';
    // Skip if context is inside a bento container handled above
    if (item.closest('.bento-reveal') || item.closest('.solutions-card')) return;

    gsap.fromTo(item, {
      opacity: 0,
      y: 40
    }, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: item,
        start: 'top 93%',
        toggleActions: 'play none none none'
      }
    });
  });
}

// Active real-time clock monitoring agency performance metrics in monospaced detail
function initClock() {
  const clockElement = document.getElementById('utc-clock');
  if (clockElement) {
    const updateTime = () => {
      const now = new Date();
      const options = { timeZone: 'UTC', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' };
      clockElement.textContent = now.toLocaleTimeString('en-US', options) + ' UTC';
    };
    updateTime();
    setInterval(updateTime, 1000);
  }
}

// Desktop interactive hover variables tracking with 3D tilt and elements parallax
function initCardHoverEffects(container) {
  const root = container || document;
  const cards = root.querySelectorAll('.interactive-hover-card');
  cards.forEach(card => {
    if (card.dataset.hoverInitialized) return;
    card.dataset.hoverInitialized = 'true';
    
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      // 3D tilt & fine parallax offset calculation
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const tiltX = (x - centerX) / centerX; // value between -1 and 1
      const tiltY = (y - centerY) / centerY; // value between -1 and 1

      // Subtle dynamic 3D card tilt
      gsap.to(card, {
        rotateY: tiltX * 5,
        rotateX: -tiltY * 5,
        transformPerspective: 800,
        duration: 0.35,
        ease: 'power1.out'
      });

      // Child elements parallax simulation
      const parallaxChildren = card.querySelectorAll('[data-parallax-depth]');
      parallaxChildren.forEach(child => {
        const depth = parseFloat(child.getAttribute('data-parallax-depth')) || 10;
        gsap.to(child, {
          x: tiltX * depth,
          y: tiltY * depth,
          duration: 0.35,
          ease: 'power1.out'
        });
      });
    });

    card.addEventListener('mouseleave', () => {
      // Smoothly reset tilt and internal offsets on mouse leave
      gsap.to(card, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.5,
        ease: 'power2.out'
      });

      const parallaxChildren = card.querySelectorAll('[data-parallax-depth]');
      parallaxChildren.forEach(child => {
        gsap.to(child, {
          x: 0,
          y: 0,
          duration: 0.5,
          ease: 'power2.out'
        });
      });
    });
  });
}

// Gestural Mobile Bottom Sheet dialog tracking with drag-to-dismiss mechanics
function initBottomSheets() {
  // Opening bottom sheets
  const triggers = document.querySelectorAll('[data-open-sheet]');
  triggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const destSheetId = trigger.getAttribute('data-open-sheet');
      const dialog = document.getElementById(destSheetId);
      if (dialog) {
        dialog.showModal();
        // If there's an active Lenis stream, pause standard document scrolling
        if (lenisInstance) lenisInstance.stop();
        
        const content = dialog.querySelector('.sheet-content');
        if (content) {
          gsap.killTweensOf(content);
          gsap.set(content, { y: '100%' });
          gsap.to(content, { y: '0%', duration: 0.5, ease: 'power3.out' });
        }
      }
    });
  });

  const dialogs = document.querySelectorAll('dialog.bottom-sheet');
  dialogs.forEach(dialog => {
    const content = dialog.querySelector('.sheet-content');
    const closeTrigger = dialog.querySelector('[data-close-sheet]');
    if (!content) return;

    const closeSheet = () => {
      gsap.killTweensOf(content);
      gsap.to(content, {
        y: '100%',
        duration: 0.35,
        ease: 'power3.in',
        onComplete: () => {
          dialog.close();
          // Resume kinetic Lenis stream securely
          if (lenisInstance) lenisInstance.start();
        }
      });
    };

    if (closeTrigger) {
      closeTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        closeSheet();
      });
    }

    // Direct background backdrop click closes sheet container
    dialog.addEventListener('click', (e) => {
      const rect = content.getBoundingClientRect();
      const isInContent = (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      );
      if (!isInContent) {
        closeSheet();
      }
    });

    // Mobile touch physics gesture parameters mapping drag vertical displacement
    let startY = 0;
    let currentY = 0;
    let isDragging = false;

    const dragHandle = content.querySelector('.drag-handle-bar') || content;

    dragHandle.addEventListener('touchstart', (e) => {
      startY = e.touches[0].clientY;
      isDragging = true;
      gsap.killTweensOf(content);
    }, { passive: true });

    dragHandle.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      currentY = e.touches[0].clientY;
      const progressY = currentY - startY;
      if (progressY > 0) {
        // Apply responsive drag physics linear transformation
        gsap.set(content, { y: progressY });
      }
    }, { passive: true });

    dragHandle.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      isDragging = false;
      const progressDeltaY = currentY - startY;

      // Swipe down threshold for instant interactive dismiss is set to 150 pixels
      if (progressDeltaY > 150) {
        closeSheet();
      } else {
        // Bounce back securely
        gsap.to(content, { y: '0%', duration: 0.3, ease: 'power2.out' });
      }
      startY = 0;
      currentY = 0;
    });
  });
}

let isMuted = localStorage.getItem('sound_muted') === 'true';

// Programmable Web Audio synth click for instant interactive hover tick feedback (no external .mp3 dependencies)
function playTickSound() {
  if (isMuted) return;
  // Disable entirely on mobile / touch environments to avoid browser audio context warnings
  if (window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window) || navigator.maxTouchPoints > 0) return;

  try {
    const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtxClass) return;
    const audioCtx = new AudioCtxClass();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    // Elite ultra-high subtle programmatic click synth
    osc.frequency.setValueAtTime(1600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.015, audioCtx.currentTime); // low elegant volume
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  } catch (error) {
    // browser audio autoplays blocked - ignore gracefully
  }
}

// Simple, robust viewport entry reveals utilizing an IntersectionObserver (cards stay in place once revealed)
function initIntersectionReveals(container) {
  const root = container || document;
  const cards = root.querySelectorAll('.stack-card, .bento-reveal, .solutions-card');
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  
  cards.forEach(card => {
    if (card.dataset.revealedBound) return;
    card.dataset.revealedBound = 'true';
    
    // No animations on mobile for robust instant rendering
    if (isMobile) {
      card.style.opacity = '1';
      card.style.transform = 'none';
      return;
    }
    card.style.opacity = '0';
    card.style.transform = 'translateY(16px)';
    card.style.transition = 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)';
    
    const singleObserverOpts = {
      root: null,
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.1
    };
    
    const individualObserver = new IntersectionObserver((entries, self) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
          self.unobserve(card);
        }
      });
    }, singleObserverOpts);
    
    individualObserver.observe(card);
  });
}

// Animated Scroll Indicator fadeout on scrolling past the homepage hero
function initScrollIndicator() {
  const indicator = document.getElementById('hero-scroll-indicator');
  if (!indicator) return;

  const handleScroll = () => {
    if (window.scrollY > 180) {
      indicator.style.opacity = '0';
      indicator.style.pointerEvents = 'none';
    } else {
      indicator.style.opacity = '0.6';
      indicator.style.pointerEvents = 'all';
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  // check initial scroll value
  handleScroll();
}

// Smooth FAQ Accordion Expansion / Collapse handler logic
function initFaqAccordion(container) {
  const root = container || document;
  const triggers = root.querySelectorAll('.faq-trigger');
  triggers.forEach(trigger => {
    if (trigger.dataset.faqInitialized) return;
    trigger.dataset.faqInitialized = 'true';
    
    // clear prior cloning/Barba event listener duplicates cleanly
    const parent = trigger.parentElement;
    if (parent) {
      parent.classList.remove('border-[#FF4D00]');
    }
    
    // click trigger logic
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const panel = trigger.nextElementSibling;
      if (!panel) return;
      
      const icon = trigger.querySelector('.faq-icon');
      const isOpen = panel.style.maxHeight && panel.style.maxHeight !== '0px';

      // Expand clicked or Collapse all others
      document.querySelectorAll('.faq-panel').forEach(p => {
        p.style.maxHeight = '0px';
        const t = p.previousElementSibling;
        if (t) {
          const ic = t.querySelector('.faq-icon');
          if (ic) ic.style.transform = 'rotate(0deg)';
          t.parentElement.classList.remove('border-[#FF4D00]');
        }
      });

      if (!isOpen) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
        if (icon) icon.style.transform = 'rotate(180deg)';
        trigger.parentElement.classList.add('border-[#FF4D00]');
      } else {
        panel.style.maxHeight = '0px';
        if (icon) icon.style.transform = 'rotate(0deg)';
        trigger.parentElement.classList.remove('border-[#FF4D00]');
      }
    });
  });
}

// Mute toggle sync registry to persist choices
function initMuteToggle() {
  const toggleBtn = document.getElementById('sound-toggle-btn');
  if (!toggleBtn) return;

  const label = document.getElementById('sound-toggle-label');
  const iconWrap = document.getElementById('sound-toggle-icon-wrap');

  const updateUI = () => {
    if (isMuted) {
      if (label) label.textContent = 'Unmute';
      if (iconWrap) iconWrap.innerHTML = '<i data-lucide="volume-x" class="w-4 h-4"></i>';
    } else {
      if (label) label.textContent = 'Mute';
      if (iconWrap) iconWrap.innerHTML = '<i data-lucide="volume-2" class="w-4 h-4"></i>';
    }
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  };

  updateUI();

  // clear prior listeners
  const newBtn = toggleBtn.cloneNode(true);
  if (toggleBtn.parentNode) {
    toggleBtn.parentNode.replaceChild(newBtn, toggleBtn);
  }

  newBtn.addEventListener('click', (e) => {
    e.preventDefault();
    isMuted = !isMuted;
    localStorage.setItem('sound_muted', isMuted ? 'true' : 'false');
    updateUI();
  });
}

// Hover sounds trigger registration for buttons/links
function initHoverSounds(container) {
  const root = container || document;
  const interactives = root.querySelectorAll('button, a, select, input[type="submit"], .interactive-hover-card, .faq-trigger, [data-open-sheet]');
  interactives.forEach(elem => {
    if (elem.dataset.soundInitialized) return;
    elem.dataset.soundInitialized = 'true';
    elem.addEventListener('mouseenter', () => {
      playTickSound();
    });
  });
}

// Read more toggling content for services cards to reduce height on mobile screens
function initReadMoreToggles(container) {
  const root = container || document;
  const readMoreBtns = root.querySelectorAll('.solutions-readmore-btn');
  readMoreBtns.forEach(btn => {
    if (btn.dataset.readmoreInitialized) return;
    btn.dataset.readmoreInitialized = 'true';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target-content');
      const content = document.getElementById(targetId);
      if (!content) return;

      const isCollapsed = content.classList.contains('max-h-0') || content.style.maxHeight === '0px';
      
      if (isCollapsed) {
        content.classList.remove('max-h-0', 'overflow-hidden');
        content.style.maxHeight = 'max-content';
        btn.textContent = 'Show Less [-]';
      } else {
        content.classList.add('max-h-0', 'overflow-hidden');
        content.style.maxHeight = '0px';
        btn.textContent = 'Technical Details [+]';
      }
      
      if (lenisInstance) {
        setTimeout(() => lenisInstance.resize(), 150);
      }
    });
  });
}

// Smooth Page Loader faded out cleanly under 1.5 seconds
function initPageLoader() {
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('opacity-0');
      setTimeout(() => {
        loader.style.display = 'none';
      }, 550);
    }, 700); // 700ms brief display + 500ms fadeout = 1.2s total setup, under 1.5s
  }
}

// Interactive sound elements and custom states inside Terminal rows
function initContactTerminal(container) {
  const root = container || document;
  const terminalRows = root.querySelectorAll('.terminal-row');
  terminalRows.forEach((row, index) => {
    if (row.dataset.terminalInitialized) return;
    row.dataset.terminalInitialized = 'true';
    row.addEventListener('mouseenter', () => {
      if (typeof gsap !== 'undefined') {
        gsap.to(row.querySelector('.terminal-glow-border'), { opacity: 1, duration: 0.3 });
        gsap.to(row, { x: 8, scale: 1.01, duration: 0.25, ease: 'power2.out' });
      }
    });

    row.addEventListener('mouseleave', () => {
      if (typeof gsap !== 'undefined') {
        gsap.to(row.querySelector('.terminal-glow-border'), { opacity: 0, duration: 0.3 });
        gsap.to(row, { x: 0, scale: 1.0, duration: 0.25, ease: 'power2.out' });
      }
    });
  });
}

// Interactive Briefing Form Handler with mailto: fallback pre-population
function initBriefingForm(container) {
  const root = container || document;
  const form = root.getElementById ? root.getElementById('growth-planner-form') : root.querySelector('#growth-planner-form');
  if (!form || form.dataset.formInitialized) return;
  form.dataset.formInitialized = 'true';

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const discipline = form.querySelector('input[name="discipline"]:checked')?.value || 'General Scaling';
    const preferredMethod = document.getElementById('preferred_method')?.value || 'WhatsApp Reply';
    const timeline = document.getElementById('project_timeline')?.value || 'Immediate';
    const name = document.getElementById('contact_name')?.value || '';
    const email = document.getElementById('contact_email')?.value || '';
    const site = document.getElementById('contact_site')?.value || 'Not Provided';
    const challenge = document.getElementById('contact_message')?.value || '';

    const subject = encodeURIComponent(`Growth Partnership Briefing [${discipline}]`);
    const body = encodeURIComponent(
      `FORTITUDEX ENGINE BRIEFING INCOMING\n` +
      `===================================\n\n` +
      `Partner Name: ${name}\n` +
      `Partner Email: ${email}\n` +
      `Primary Focus: ${discipline}\n` +
      `Preferred Contact Medium: ${preferredMethod}\n` +
      `Target Timeline: ${timeline}\n` +
      `Active Site / Funnel: ${site}\n\n` +
      `PROVEN BOTTLENECK & CHALLENGE:\n` +
      `-----------------------------\n` +
      `${challenge}\n\n` +
      `===================================\n` +
      `Sent via FortitudeX Briefing Terminal.`
    );

    window.location.href = `mailto:partners@fortitudex.com?subject=${subject}&body=${body}`;
  });
}

// Convert native dropdown controls into high-fidelity custom components
function initCustomSelects(container) {
  const root = container || document;
  const selectElements = root.querySelectorAll('select');
  
  selectElements.forEach(select => {
    if (select.dataset.customSelectInitialized) return;
    select.dataset.customSelectInitialized = 'true';
    
    // Hide native select
    select.style.display = 'none';
    
    // Create custom styled wrapper
    const wrapper = document.createElement('div');
    wrapper.className = 'relative w-full custom-select-wrapper';
    
    // Push wrapper into markup
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);
    
    // Trigger Button matching form field design exactly
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'w-full bg-[#FAF9F6] border border-neutral-300 rounded-xl px-3.5 py-3 text-xs font-mono font-medium flex justify-between items-center cursor-pointer min-h-[44px] transition-colors focus:border-[#FF4D00] focus:outline-none';
    
    const triggerText = document.createElement('span');
    const selectedOpt = select.querySelector('option[selected]') || select.options[select.selectedIndex] || select.options[0];
    triggerText.textContent = selectedOpt ? selectedOpt.textContent : 'Select parameter';
    triggerText.className = 'text-left text-neutral-800';
    trigger.appendChild(triggerText);
    
    const iconSpan = document.createElement('span');
    iconSpan.className = 'text-neutral-400 flex items-center transition-transform duration-200 pointer-events-none';
    iconSpan.innerHTML = '<i data-lucide="chevron-down" class="w-4 h-4"></i>';
    trigger.appendChild(iconSpan);
    
    wrapper.appendChild(trigger);
    
    // Elevated Dropdown popover
    const cardList = document.createElement('div');
    cardList.className = 'absolute left-0 mt-1.5 w-full bg-white border border-neutral-200 rounded-xl shadow-xl z-55 py-1 hidden max-h-60 overflow-y-auto';
    
    Array.from(select.options).forEach((opt, idx) => {
      const optionBtn = document.createElement('div');
      optionBtn.className = 'w-full text-left px-3.5 py-3 text-xs font-mono font-medium hover:bg-[#FF4D00]/5 hover:text-[#FF4D00] border-b border-neutral-100 last:border-b-0 cursor-pointer min-h-[44px] flex items-center transition-all duration-200';
      optionBtn.textContent = opt.textContent;
      optionBtn.dataset.value = opt.value;
      
      if (idx === select.selectedIndex) {
        optionBtn.classList.add('bg-[#FF4D00]/5', 'text-[#FF4D00]', 'font-bold');
      } else {
        optionBtn.classList.add('text-neutral-600');
      }
      
      optionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        select.value = opt.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        
        triggerText.textContent = opt.textContent;
        
        cardList.querySelectorAll('div').forEach(child => {
          child.classList.remove('bg-[#FF4D00]/5', 'text-[#FF4D00]', 'font-bold');
          child.classList.add('text-neutral-600');
        });
        optionBtn.classList.add('bg-[#FF4D00]/5', 'text-[#FF4D00]', 'font-bold');
        optionBtn.classList.remove('text-neutral-600');
        
        cardList.classList.add('hidden');
        iconSpan.style.transform = 'rotate(0deg)';
      });
      
      cardList.appendChild(optionBtn);
    });
    
    wrapper.appendChild(cardList);
    
    // Toggle triggers
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      
      // Close other open select lists first
      document.querySelectorAll('.custom-select-wrapper').forEach(w => {
        if (w !== wrapper) {
          const wList = w.querySelector('div');
          const wIcon = w.querySelector('button span:last-child');
          if (wList) wList.classList.add('hidden');
          if (wIcon) wIcon.style.transform = 'rotate(0deg)';
        }
      });
      
      const isClosed = cardList.classList.contains('hidden');
      if (isClosed) {
        cardList.classList.remove('hidden');
        iconSpan.style.transform = 'rotate(180deg)';
      } else {
        cardList.classList.add('hidden');
        iconSpan.style.transform = 'rotate(0deg)';
      }
    });
    
    // Click outside handler
    document.addEventListener('click', () => {
      cardList.classList.add('hidden');
      iconSpan.style.transform = 'rotate(0deg)';
    });
  });
  
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// Top progress load bar controller
function initProgressBar() {
  const bar = document.getElementById('top-progress-bar');
  if (!bar) return;
  gsap.killTweensOf(bar);
  gsap.set(bar, { width: '0%', opacity: 1 });
  gsap.to(bar, {
    width: '45%',
    duration: 0.35,
    ease: 'power1.out',
    onComplete: () => {
      gsap.to(bar, {
        width: '90%',
        duration: 2.0,
        ease: 'power1.out'
      });
    }
  });
}

function completeProgressBar() {
  const bar = document.getElementById('top-progress-bar');
  if (!bar) return;
  gsap.killTweensOf(bar);
  gsap.to(bar, {
    width: '100%',
    duration: 0.3,
    ease: 'power2.out',
    onComplete: () => {
      gsap.to(bar, {
        opacity: 0,
        duration: 0.25,
        onComplete: () => {
          gsap.set(bar, { width: '0%', opacity: 0 });
        }
      });
    }
  });
}

// Custom Intersection Observer reusable utility (useInView equivalent)
export function useInView(target, onInView, onOutView, options = {}) {
  const defaultOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.1,
    ...options
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (typeof onInView === 'function') onInView(entry.target);
      } else {
        if (typeof onOutView === 'function') onOutView(entry.target);
      }
    });
  }, defaultOptions);

  if (typeof target === 'string') {
    document.querySelectorAll(target).forEach(el => observer.observe(el));
  } else if (target instanceof Element) {
    observer.observe(target);
  } else if (target && target.length) {
    Array.from(target).forEach(el => observer.observe(el));
  }
}

// Barba.js Routing Engine Initialization
function initBarbaTransition() {
  if (typeof barba !== 'undefined') {
    barba.init({
      transitions: [{
        name: 'transition-slide-wipe',
        sync: false, // Ensures previous page leaves before new page arrives
        leave(data) {
          return new Promise(resolve => {
            const wipe = document.querySelector('.transition-wipe');
            const currentContainer = data.current.container;
            
            // Initiate top progress bar
            initProgressBar();
            
            // Kill any active tweens on current container
            gsap.killTweensOf(currentContainer);
            
            if (wipe) {
              gsap.killTweensOf(wipe);
              gsap.set(wipe, { pointerEvents: 'auto' });
              
              // Create animation sequence
              const tl = gsap.timeline({
                onComplete: resolve
              });
              
              tl.to(currentContainer, {
                opacity: 0,
                duration: 0.35,
                ease: 'power1.out'
              }, 0)
              .set(wipe, { y: '100%' }, 0)
              .to(wipe, {
                y: '0%',
                duration: 0.55,
                ease: 'power3.inOut'
              }, 0);
            } else {
              gsap.to(currentContainer, {
                opacity: 0,
                duration: 0.4,
                ease: 'power1.out',
                onComplete: resolve
              });
            }
          });
        },
        afterLeave(data) {
          // Tear down any active scroll hooks before loading next page
          window.scrollTo(0, 0);
          if (lenisInstance) {
            lenisInstance.scrollTo(0, { immediate: true });
            lenisInstance.resize();
          }
          
          // Kill active ScrollTriggers to prevent ghosting or orphaned triggers
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.getAll().forEach(t => t.kill());
          }
        },
        enter(data) {
          return new Promise(resolve => {
            const wipe = document.querySelector('.transition-wipe');
            const nextContainer = data.next.container;
            
            // Set next container to transparent initially to avoid flash
            gsap.set(nextContainer, { opacity: 0 });
            
            if (wipe) {
              gsap.killTweensOf(wipe);
              const tl = gsap.timeline({
                onComplete: () => {
                  gsap.set(wipe, { pointerEvents: 'none' });
                  resolve();
                }
              });
              
              tl.to(wipe, {
                y: '-100%',
                duration: 0.55,
                ease: 'power3.inOut'
              }, 0)
              .to(nextContainer, {
                opacity: 1,
                duration: 0.45,
                ease: 'power2.out'
              }, 0.2);
            } else {
              gsap.to(nextContainer, {
                opacity: 1,
                duration: 0.4,
                ease: 'power2.out',
                onComplete: resolve
              });
            }
          });
        },
        after(data) {
          // Fill progress bar and fade it out
          completeProgressBar();
          
          // Completely hydrate all listeners with instant dynamic binding
          initPageInteractions();
          
          // Re-establish active state on bottom dock navigation cleanly
          updateActiveNavLinks();
        }
      }]
    });
  }
}

// Custom Interactive Cursor Orchestrator
let cursorDot = null;
let cursorRing = null;
let mouseX = 0;
let mouseY = 0;
let lastMouseX = 0;
let lastMouseY = 0;
let isCursorInitialized = false;

export function initCustomCursor() {
  // Gracefully avoid initialization on touch screens
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (isCursorInitialized) return;
  isCursorInitialized = true;

  // Append cursor elements
  cursorDot = document.createElement('div');
  cursorDot.className = 'custom-cursor-dot';
  cursorDot.id = 'custom-cursor-dot';

  cursorRing = document.createElement('div');
  cursorRing.className = 'custom-cursor-ring';
  cursorRing.id = 'custom-cursor-ring';

  document.body.appendChild(cursorDot);
  document.body.appendChild(cursorRing);

  // Mouse move listener to update coordinates
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (cursorDot.style.opacity === '0' || !cursorDot.style.opacity) {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
    }
  });

  // Fade out cursor when mouse exits screen
  document.addEventListener('mouseleave', () => {
    if (cursorDot && cursorRing) {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    }
  });

  // Re-fade back in when key mouse returns
  document.addEventListener('mouseenter', () => {
    if (cursorDot && cursorRing) {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
    }
  });

  // Handle high-speed GSAP Quicksetters for subpixel positioning, with custom fallback fallback
  if (typeof gsap !== 'undefined') {
    const setDotX = gsap.quickSetter(cursorDot, "x", "px");
    const setDotY = gsap.quickSetter(cursorDot, "y", "px");
    const setRingX = gsap.quickSetter(cursorRing, "x", "px");
    const setRingY = gsap.quickSetter(cursorRing, "y", "px");

    const ringPos = { x: 0, y: 0 };

    gsap.ticker.add(() => {
      // Snappy center tracking for the internal dot
      setDotX(mouseX);
      setDotY(mouseY);

      // Interpolated lazy translation for the springy ring tracking
      ringPos.x += (mouseX - ringPos.x) * 0.16;
      ringPos.y += (mouseY - ringPos.y) * 0.16;
      setRingX(ringPos.x);
      setRingY(ringPos.y);
    });
  } else {
    // Lightweight subpixel fallback loop
    let ringX = 0;
    let ringY = 0;

    function renderLoop() {
      if (cursorDot && cursorRing) {
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate3d(-50%, -50%, 0)`;
        
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate3d(-50%, -50%, 0)`;
      }
      requestAnimationFrame(renderLoop);
    }
    requestAnimationFrame(renderLoop);
  }
}

export function bindCursorEvents(container) {
  // Avoid registering coarse pointers
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (!cursorDot || !cursorRing) return;

  const root = container || document;

  // General interactive elements
  const interactives = root.querySelectorAll('a, button, input:not([type="hidden"]), select, textarea, [role="button"], .cursor-pointer, .interactive-trigger');
  
  interactives.forEach(el => {
    if (el.dataset.cursorBound) return;
    el.dataset.cursorBound = 'true';

    el.addEventListener('mouseenter', () => {
      cursorDot.classList.add('cursor-hover');
      cursorRing.classList.add('cursor-hover');
    });

    el.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('cursor-hover');
      cursorRing.classList.remove('cursor-hover');
    });

    el.addEventListener('mousedown', () => {
      cursorDot.classList.add('cursor-active');
      cursorRing.classList.add('cursor-active');
    });

    el.addEventListener('mouseup', () => {
      cursorDot.classList.remove('cursor-active');
      cursorRing.classList.remove('cursor-active');
    });
  });

  // Oversized hover bounds for containers and large responsive bento blocks
  const cards = root.querySelectorAll('.interactive-hover-card, .bento-reveal, .solutions-card, .case-study-hero');
  cards.forEach(el => {
    if (el.dataset.cursorCardBound) return;
    el.dataset.cursorCardBound = 'true';

    el.addEventListener('mouseenter', () => {
      cursorRing.classList.add('cursor-card-hover');
    });

    el.addEventListener('mouseleave', () => {
      cursorRing.classList.remove('cursor-card-hover');
    });
  });
}

