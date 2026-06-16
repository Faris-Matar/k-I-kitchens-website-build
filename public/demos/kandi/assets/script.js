/* ============================================================
   K&I Kitchens — Homepage Script
   Three.js + GSAP ScrollTrigger scroll storytelling
   ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     Guard: ensure required libraries loaded
     ---------------------------------------------------------- */
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('K&I: GSAP or ScrollTrigger not loaded.');
    // Still allow page to work without animations
    enableScroll();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ----------------------------------------------------------
     Mobile detection
     Three.js pinned scenes are skipped on mobile for performance.
     Mobile gets simple IntersectionObserver-based reveals instead.
     ---------------------------------------------------------- */
  const isMobile = window.innerWidth < 768;

  /* ----------------------------------------------------------
     Nav scroll state
     ---------------------------------------------------------- */
  const nav = document.getElementById('site-nav');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }, { passive: true });

  /* ----------------------------------------------------------
     Section 1 — Opening Scene
     Pure timer-based animation, no scroll needed.
     ---------------------------------------------------------- */
  function initOpeningScene() {
    var scene = document.getElementById('opening-scene');
    var line1 = document.querySelector('.line-1');
    var line2 = document.querySelector('.line-2');

    var tl = gsap.timeline({
      onComplete: function () {
        scene.style.display = 'none';
        enableScroll();
      }
    });

    tl
      // Line 1 fades in
      .to(line1, { opacity: 1, duration: 0.75, ease: 'power2.out' }, 0.35)
      // Line 1 fades out
      .to(line1, { opacity: 0, duration: 0.5,  ease: 'power2.in' }, 1.85)
      // Line 2 fades in
      .to(line2, { opacity: 1, duration: 0.75, ease: 'power2.out' }, 2.25)
      // Line 2 fades out
      .to(line2, { opacity: 0, duration: 0.5,  ease: 'power2.in' }, 3.4)
      // Entire overlay fades out
      .to(scene, { opacity: 0, duration: 0.55, ease: 'power2.in' }, 3.65);
  }

  function enableScroll() {
    document.body.classList.add('scroll-ready');
    // Refresh ScrollTrigger now that scroll is enabled
    ScrollTrigger.refresh();
  }

  /* ----------------------------------------------------------
     Section 2 — Three.js Hero Cabinet Scene
     A cabinet panel box rotates idly on Y axis.
     Camera Z position is scrub-driven by GSAP ScrollTrigger —
     pushing inward on scroll down, pulling back on scroll up.
     ---------------------------------------------------------- */
  function initHeroScene() {
    var canvas = document.getElementById('hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    /* Renderer */
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0xfafaf8, 1); // match --bg-primary

    /* Scene */
    var scene = new THREE.Scene();

    /* Camera */
    var camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 5.5;

    /* Cabinet panel geometry — wide, tall, thin box */
    var panelGeo = new THREE.BoxGeometry(2.4, 3.6, 0.14);
    var panelMat = new THREE.MeshStandardMaterial({
      color: 0xa87a52,   // warm walnut/oak
      roughness: 0.72,
      metalness: 0.04
    });
    var panel = new THREE.Mesh(panelGeo, panelMat);
    panel.position.x = 1.4;  // offset right so hero text has room on left
    scene.add(panel);

    /* Panel frame/inset detail */
    var insetGeo = new THREE.BoxGeometry(1.9, 3.1, 0.02);
    var insetMat = new THREE.MeshStandardMaterial({
      color: 0x8b6340,
      roughness: 0.8,
      metalness: 0.0
    });
    var inset = new THREE.Mesh(insetGeo, insetMat);
    inset.position.x = 1.4;
    inset.position.z = 0.08;
    scene.add(inset);

    /* Brass handle */
    var handleGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.9, 12);
    var handleMat = new THREE.MeshStandardMaterial({
      color: 0xc8a840,
      roughness: 0.3,
      metalness: 0.85
    });
    var handle = new THREE.Mesh(handleGeo, handleMat);
    handle.position.set(1.9, 0, 0.15);
    scene.add(handle);

    /* Daylight-style lighting — warm ambient + soft directional from upper left */
    var ambientLight = new THREE.AmbientLight(0xfff8f0, 0.82);
    scene.add(ambientLight);

    var dirLight = new THREE.DirectionalLight(0xfff4e0, 0.72);
    dirLight.position.set(4, 8, 6);
    scene.add(dirLight);

    var fillLight = new THREE.DirectionalLight(0xf0ecff, 0.18);
    fillLight.position.set(-3, 1, 4);
    scene.add(fillLight);

    /* GSAP ScrollTrigger — camera Z scrubs as user scrolls.
       Must be reversible: scroll up = camera pulls back.
       scrub: 1 gives a 1-second smooth lag. */
    gsap.to(camera.position, {
      z: 2.8,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero-section',
        start: 'top top',
        end: '+=150vh',
        pin: true,
        scrub: 1,
        anticipatePin: 1
      }
    });

    /* Subtle Y rotation idle animation in the render loop */
    var clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      var elapsed = clock.getElapsedTime();
      // Idle Y rotation — slow and calm
      panel.rotation.y = elapsed * 0.35;
      inset.rotation.y = elapsed * 0.35;
      handle.rotation.y = elapsed * 0.35;
      // Subtle breathing on camera X/Y based on mouse (bonus touch)
      renderer.render(scene, camera);
    }

    animate();

    /* Resize handler */
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) {
        var w = window.innerWidth;
        var h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
  }

  /* ----------------------------------------------------------
     Section 3 — CSS 3D Cabinet Door Opening
     rotateY scrub-driven by GSAP ScrollTrigger.
     Reversible on scroll up.
     ---------------------------------------------------------- */
  function initDoorSection() {
    var doorPanel = document.querySelector('.door-panel');
    var interiorContent = document.querySelector('.door-interior-content');
    if (!doorPanel) return;

    /* Build a timeline that maps 0→1 progress to scroll position.
       Door opens from 0deg to -110deg.
       At 60% scroll, the interior text fades in. */
    var doorTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#door-section',
        start: 'top top',
        end: '+=150vh',
        pin: true,
        scrub: 1,
        anticipatePin: 1
      }
    });

    doorTl
      // Door swings open over the full scroll range (duration:1 = 100% of timeline)
      .to(doorPanel, {
        rotateY: -110,
        ease: 'none',
        duration: 1
      }, 0)
      // Interior text fades in starting at 60% progress (position:0.6)
      .to(interiorContent, {
        opacity: 1,
        y: 0,
        ease: 'none',
        duration: 0.3
      }, 0.6);
  }

  /* ----------------------------------------------------------
     Section 4 — Three.js Drawer Slide
     Drawer front slides forward on Z axis, scrub-driven.
     Reversible on scroll up.
     ---------------------------------------------------------- */
  function initDrawerScene() {
    var canvas = document.getElementById('drawer-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    /* Renderer */
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0xf0ede6, 1); // match --bg-secondary

    /* Scene */
    var scene = new THREE.Scene();

    /* Camera */
    var camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.4, 5.5);
    camera.lookAt(0, 0, 0);

    /* Cabinet body — the housing the drawer sits in */
    var housingGeo = new THREE.BoxGeometry(3.6, 1.1, 2.4);
    var housingMat = new THREE.MeshStandardMaterial({
      color: 0x8b6340,
      roughness: 0.82,
      metalness: 0.0
    });
    var housing = new THREE.Mesh(housingGeo, housingMat);
    housing.position.z = -1.1;
    scene.add(housing);

    /* Drawer front panel */
    var drawerGeo = new THREE.BoxGeometry(3.3, 0.88, 0.14);
    var drawerMat = new THREE.MeshStandardMaterial({
      color: 0xa87a52,
      roughness: 0.7,
      metalness: 0.04
    });
    var drawerFront = new THREE.Mesh(drawerGeo, drawerMat);
    drawerFront.position.z = 0; // starts flush
    scene.add(drawerFront);

    /* Drawer interior box (visible once drawer slides out) */
    var drawerBoxGeo = new THREE.BoxGeometry(3.1, 0.75, 1.8);
    var drawerBoxMat = new THREE.MeshStandardMaterial({
      color: 0xc4b8a0,
      roughness: 0.88,
      metalness: 0.0
    });
    var drawerBox = new THREE.Mesh(drawerBoxGeo, drawerBoxMat);
    drawerBox.position.z = -0.95;
    scene.add(drawerBox);

    /* Brass bar handle on the drawer front */
    var handleGeo = new THREE.CylinderGeometry(0.032, 0.032, 2.0, 12);
    var handleMat = new THREE.MeshStandardMaterial({
      color: 0xc8a840,
      roughness: 0.28,
      metalness: 0.88
    });
    var barHandle = new THREE.Mesh(handleGeo, handleMat);
    barHandle.rotation.z = Math.PI / 2;
    barHandle.position.set(0, 0, 0.1);
    drawerFront.add(barHandle); // child of drawerFront, moves with it

    /* Daylight lighting */
    var ambient = new THREE.AmbientLight(0xfff8f0, 0.78);
    scene.add(ambient);

    var dirLight = new THREE.DirectionalLight(0xfff4e0, 0.68);
    dirLight.position.set(3, 6, 5);
    scene.add(dirLight);

    var rimLight = new THREE.DirectionalLight(0xffeedd, 0.22);
    rimLight.position.set(-4, 2, 3);
    scene.add(rimLight);

    /* GSAP ScrollTrigger — drawer slides forward on Z, scrub-driven.
       drawerFront.position.z goes from 0 (flush) to 2.2 (pulled out).
       Reversible: scroll up closes drawer. */
    gsap.to(drawerFront.position, {
      z: 2.2,
      ease: 'none',
      scrollTrigger: {
        trigger: '#drawer-section',
        start: 'top top',
        end: '+=100vh',
        pin: true,
        scrub: 1,
        anticipatePin: 1
      }
    });

    function animate() {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) {
        var w = window.innerWidth;
        var h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
  }

  /* ----------------------------------------------------------
     Section 5 — Craftsmanship Detail Panels
     Three CSS panels animate into view one after another
     as the section scrolls, then the reveal line fades in.
     All scrub-driven and reversible.
     ---------------------------------------------------------- */
  function initCraftSection() {
    var grain    = document.querySelector('.panel-grain');
    var hardware = document.querySelector('.panel-hardware');
    var surface  = document.querySelector('.panel-surface');
    var revealLine = document.querySelector('.craft-reveal-line');

    if (!grain) return;

    /* Build a single scrub timeline for all panel animations.
       The timeline total duration (1) maps 1:1 to scroll progress (0→1).
       Panels enter staggered across the first 80% of scroll;
       reveal line appears in the final 20%. */
    var craftTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#craft-section',
        start: 'top top',
        end: '+=100vh',
        pin: true,
        scrub: 1,
        anticipatePin: 1
      }
    });

    craftTl
      // Panel 1 — oak grain — appears from 0% to 30% scroll
      .to(grain, {
        opacity: 1,
        scale: 1,
        y: 0,
        ease: 'none',
        duration: 0.28
      }, 0)
      // Panel 2 — hardware — appears from 20% to 50% scroll
      .to(hardware, {
        opacity: 1,
        scale: 1,
        y: 0,
        ease: 'none',
        duration: 0.28
      }, 0.22)
      // Panel 3 — surface — appears from 40% to 70% scroll
      .to(surface, {
        opacity: 1,
        scale: 1,
        y: 0,
        ease: 'none',
        duration: 0.28
      }, 0.44)
      // Reveal line fades in from 75% to 95% scroll
      .to(revealLine, {
        opacity: 1,
        ease: 'none',
        duration: 0.2
      }, 0.76);
  }

  /* ----------------------------------------------------------
     Section 6 — Process Steps
     Simple Intersection Observer (not pinned, standard scroll)
     ---------------------------------------------------------- */
  function initProcessSection() {
    var steps = document.querySelectorAll('.process-step');
    if (!steps.length) return;

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });

      steps.forEach(function (step) { observer.observe(step); });
    } else {
      steps.forEach(function (step) { step.classList.add('visible'); });
    }
  }

  /* ----------------------------------------------------------
     Generic Scroll Reveal — [data-reveal] elements
     Used for CTA section and project cards
     ---------------------------------------------------------- */
  function initRevealObserver() {
    var targets = document.querySelectorAll('[data-reveal], .project-card');
    if (!targets.length) return;

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

      targets.forEach(function (el) { observer.observe(el); });
    } else {
      targets.forEach(function (el) { el.classList.add('visible'); });
    }
  }

  /* ----------------------------------------------------------
     Mobile Fallbacks
     On mobile, Three.js scenes are skipped.
     CSS door animation uses a one-shot timed reveal instead
     of scrub-pinning (for performance and smoothness).
     ---------------------------------------------------------- */
  function initMobileFallbacks() {
    // Hero: CSS art is already shown via CSS (canvas hidden)
    // Add a simple fade-in for the hero content
    var heroContent = document.querySelector('.hero-content');
    if (heroContent) {
      gsap.from(heroContent, { opacity: 0, y: 20, duration: 0.7, delay: 0.2 });
    }

    // Door section — simple timed reveal, no pin, no scrub
    var doorPanel = document.querySelector('.door-panel');
    var interiorContent = document.querySelector('.door-interior-content');
    if (doorPanel) {
      ScrollTrigger.create({
        trigger: '#door-section',
        start: 'top 70%',
        onEnter: function () {
          gsap.to(doorPanel, { rotateY: -75, duration: 1.2, ease: 'power2.out' });
          gsap.to(interiorContent, { opacity: 1, y: 0, duration: 0.7, delay: 0.5 });
        }
      });
    }

    // Drawer section — show overlay text via fade
    var drawerText = document.querySelector('.drawer-text');
    if (drawerText) {
      ScrollTrigger.create({
        trigger: '#drawer-section',
        start: 'top 75%',
        onEnter: function () {
          gsap.to(drawerText, { opacity: 1, y: 0, duration: 0.8 });
        }
      });
    }

    // Craft panels — simple stagger reveal
    var panels = document.querySelectorAll('.craft-panel');
    var revealLine = document.querySelector('.craft-reveal-line');
    if (panels.length) {
      ScrollTrigger.create({
        trigger: '#craft-section',
        start: 'top 72%',
        onEnter: function () {
          gsap.to(panels, {
            opacity: 1, scale: 1, y: 0,
            duration: 0.6, stagger: 0.15, ease: 'power2.out'
          });
          if (revealLine) {
            gsap.to(revealLine, { opacity: 1, duration: 0.7, delay: 0.6 });
          }
        }
      });
    }
  }

  /* ----------------------------------------------------------
     Entry Point
     ---------------------------------------------------------- */
  function init() {
    // Opening scene runs on all devices
    initOpeningScene();

    if (!isMobile) {
      // Desktop: full Three.js + GSAP scrub experience
      initHeroScene();
      initDoorSection();
      initDrawerScene();
      initCraftSection();
    } else {
      // Mobile: simplified, no Three.js, no pin-scrub
      initMobileFallbacks();
      // Hero content: just add scroll-ready after a short delay
      // Opening scene enableScroll() will handle this
    }

    // Both desktop and mobile use these
    initProcessSection();
    initRevealObserver();
  }

  /* Run on DOMContentLoaded (script is at bottom of body, so DOM is ready,
     but we guard with this to be safe) */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
