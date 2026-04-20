/* ============================
   Wedding Invitation — Emerald Noir
   Main JavaScript
   ============================ */

(function () {
  'use strict';

  // ─── Configuration ───
  const WEDDING_DATE = new Date('2026-12-15T18:00:00+05:30');

  // ─── DOM Cache ───
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // ══════════════════════════════════════════
  //  1. ENTRANCE DOOR ANIMATION
  // ══════════════════════════════════════════
  function initEntrance() {
    const cover = $('#entrance-cover');
    const sealBtn = $('#seal-btn');
    const invitation = $('#invitation');
    const musicToggle = $('#music-toggle');

    if (!cover || !sealBtn) return;

    sealBtn.addEventListener('click', () => {
      // Open the doors
      cover.classList.add('opened');

      // Show invitation content
      setTimeout(() => {
        document.body.classList.remove('no-scroll');
        invitation.classList.add('visible');
        musicToggle.classList.add('visible');
      }, 600);

      // Remove cover from DOM after animation
      setTimeout(() => {
        cover.classList.add('hidden');
        // Start particles after entrance
        initParticles();
      }, 1800);
    });
  }

  // ══════════════════════════════════════════
  //  2. FALLING GOLD PARTICLES
  // ══════════════════════════════════════════
  function initParticles() {
    const canvas = $('#particles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;

    function resize() {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
    }

    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() {
        this.reset();
        // Start at random Y for initial distribution
        this.y = Math.random() * canvas.height;
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = -10;
        this.size = Math.random() * 3 + 1;
        this.speedY = Math.random() * 0.8 + 0.3;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.2;
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = Math.random() * 0.02 + 0.01;
        // Gold color variations
        const goldHue = 42 + Math.random() * 10;
        const goldSat = 60 + Math.random() * 20;
        const goldLight = 50 + Math.random() * 15;
        this.color = `hsla(${goldHue}, ${goldSat}%, ${goldLight}%, ${this.opacity})`;
      }

      update() {
        this.wobble += this.wobbleSpeed;
        this.x += this.speedX + Math.sin(this.wobble) * 0.3;
        this.y += this.speedY;

        if (this.y > canvas.height + 10) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // Glow effect
        if (this.size > 2) {
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(42, 70%, 55%, ${this.opacity * 0.15})`;
          ctx.fill();
        }
      }
    }

    // Create particles
    const count = Math.min(60, Math.floor(canvas.width / 15));
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.update();
        p.draw();
      });
      animId = requestAnimationFrame(animate);
    }

    animate();

    // Cleanup on section leave (optional perf)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            if (!animId) animate();
          } else {
            cancelAnimationFrame(animId);
            animId = null;
          }
        });
      },
      { threshold: 0.1 }
    );
    observer.observe($('#hero'));
  }

  // ══════════════════════════════════════════
  //  3. SCRATCH CARD
  // ══════════════════════════════════════════
  function initScratchCard() {
    const canvas = $('#scratch-canvas');
    const container = $('#scratch-card');
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    let isScratching = false;
    let scratchedPercent = 0;

    function setupCanvas() {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      // Draw gold metallic overlay
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#b8952e');
      gradient.addColorStop(0.3, '#d4b44a');
      gradient.addColorStop(0.5, '#e8d48b');
      gradient.addColorStop(0.7, '#d4b44a');
      gradient.addColorStop(1, '#b8952e');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add subtle noise/texture
      for (let i = 0; i < 3000; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const alpha = Math.random() * 0.1;
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
        ctx.fillRect(x, y, 1, 1);
      }

      // Add "Scratch Here" text
      ctx.fillStyle = 'rgba(100, 75, 20, 0.6)';
      ctx.font = '600 14px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✨ SCRATCH HERE ✨', canvas.width / 2, canvas.height / 2);
    }

    // Wait for container to be visible
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setupCanvas();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(container);

    function getPosition(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    }

    function scratch(e) {
      if (!isScratching) return;
      e.preventDefault();
      const pos = getPosition(e);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 22, 0, Math.PI * 2);
      ctx.fill();

      // Check scratch progress
      checkProgress();
    }

    function checkProgress() {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;
      let transparent = 0;
      const total = pixels.length / 4;

      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] < 128) transparent++;
      }

      scratchedPercent = (transparent / total) * 100;

      if (scratchedPercent > 40) {
        // Auto-reveal rest
        canvas.style.transition = 'opacity 0.8s ease';
        canvas.style.opacity = '0';
        setTimeout(() => {
          canvas.style.display = 'none';
        }, 800);
      }
    }

    canvas.addEventListener('mousedown', (e) => {
      isScratching = true;
      scratch(e);
    });
    canvas.addEventListener('mousemove', scratch);
    canvas.addEventListener('mouseup', () => (isScratching = false));
    canvas.addEventListener('mouseleave', () => (isScratching = false));

    canvas.addEventListener('touchstart', (e) => {
      isScratching = true;
      scratch(e);
    }, { passive: false });
    canvas.addEventListener('touchmove', scratch, { passive: false });
    canvas.addEventListener('touchend', () => (isScratching = false));
  }

  // ══════════════════════════════════════════
  //  4. COUNTDOWN TIMER
  // ══════════════════════════════════════════
  function initCountdown() {
    const daysEl = $('#cd-days');
    const hoursEl = $('#cd-hours');
    const minsEl = $('#cd-minutes');
    const secsEl = $('#cd-seconds');

    if (!daysEl) return;

    function update() {
      const now = new Date();
      const diff = WEDDING_DATE - now;

      if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      const prevSecs = secsEl.textContent;
      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(mins).padStart(2, '0');
      secsEl.textContent = String(secs).padStart(2, '0');

      // Add subtle flip animation on second change
      if (prevSecs !== secsEl.textContent) {
        secsEl.style.transform = 'scale(1.1)';
        setTimeout(() => {
          secsEl.style.transform = 'scale(1)';
          secsEl.style.transition = 'transform 0.3s ease';
        }, 100);
      }
    }

    update();
    setInterval(update, 1000);
  }

  // ══════════════════════════════════════════
  //  5. SCROLL REVEAL ANIMATIONS
  // ══════════════════════════════════════════
  function initScrollReveal() {
    const reveals = $$('.reveal');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  // ══════════════════════════════════════════
  //  6. MUSIC TOGGLE
  // ══════════════════════════════════════════
  function initMusicToggle() {
    const btn = $('#music-toggle');
    const audio = $('#bg-music');
    if (!btn || !audio) return;

    let isPlaying = false;

    btn.addEventListener('click', () => {
      isPlaying = !isPlaying;

      if (isPlaying) {
        btn.classList.add('playing');
        audio.volume = 0.3;
        audio.play().catch((err) => {
          console.log('Audio playback failed:', err);
          isPlaying = false;
          btn.classList.remove('playing');
        });
      } else {
        btn.classList.remove('playing');
        audio.pause();
      }
    });
  }

  // ══════════════════════════════════════════
  //  7. RSVP FORM
  // ══════════════════════════════════════════
  function initRSVP() {
    const form = $('#rsvp-form');
    const success = $('#rsvp-success');

    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const data = {
        name: $('#rsvp-name').value,
        email: $('#rsvp-email').value,
        attendance: $('#rsvp-attend').value,
        guests: $('#rsvp-guests').value,
        message: $('#rsvp-message').value,
        timestamp: new Date().toISOString(),
      };

      console.log('📬 RSVP Submission:', data);

      // Animate button
      const btn = $('#rsvp-submit');
      btn.textContent = 'Sending...';
      btn.disabled = true;

      // Simulate submission delay
      setTimeout(() => {
        form.style.display = 'none';
        success.classList.add('show');

        // Create celebration particles
        createCelebrationBurst();
      }, 1200);
    });
  }

  // ── Mini celebration burst on RSVP submit ──
  function createCelebrationBurst() {
    const container = $('#rsvp-section');
    if (!container) return;

    for (let i = 0; i < 20; i++) {
      const spark = document.createElement('div');
      spark.style.cssText = `
        position: absolute;
        width: 6px;
        height: 6px;
        background: ${['#c9a84c', '#e8d48b', '#f5f0e8', '#3d8b5a'][Math.floor(Math.random() * 4)]};
        border-radius: 50%;
        pointer-events: none;
        left: 50%;
        top: 50%;
        z-index: 10;
        animation: celebBurst ${0.8 + Math.random() * 0.6}s ease-out forwards;
        --tx: ${(Math.random() - 0.5) * 200}px;
        --ty: ${(Math.random() - 0.5) * 200}px;
      `;
      container.style.position = 'relative';
      container.appendChild(spark);

      setTimeout(() => spark.remove(), 1500);
    }

    // Add keyframes if not already added
    if (!document.querySelector('#celeb-keyframes')) {
      const style = document.createElement('style');
      style.id = 'celeb-keyframes';
      style.textContent = `
        @keyframes celebBurst {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // ══════════════════════════════════════════
  //  8. SMOOTH SECTION BORDERS (Golden glow lines)
  // ══════════════════════════════════════════
  function addSectionDividers() {
    const sections = $$('main > section');
    sections.forEach((section, i) => {
      if (i === 0) return; // Skip first section
      const divider = document.createElement('div');
      divider.style.cssText = `
        width: 100%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(201,168,76,0.2), transparent);
        position: relative;
      `;
      section.insertAdjacentElement('afterbegin', divider);
    });
  }

  // ══════════════════════════════════════════
  //  INITIALIZE
  // ══════════════════════════════════════════
  document.addEventListener('DOMContentLoaded', () => {
    initEntrance();
    initScratchCard();
    initCountdown();
    initScrollReveal();
    initMusicToggle();
    initRSVP();
    addSectionDividers();
  });

})();
