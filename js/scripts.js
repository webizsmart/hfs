'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ==============================
     LOADING SCREEN
  ============================== */
  const loadingScreen = document.getElementById('loadingScreen');
  const loadingProgress = document.getElementById('loadingProgress');
  let progress = 0;
  const loadInterval = setInterval(() => {
    progress += Math.random() * 12;
    if (progress >= 100) {
      progress = 100;
      clearInterval(loadInterval);
      setTimeout(() => {
        loadingScreen.classList.add('hidden');
        document.body.style.cursor = 'none';
        initReveal();
        initCountUp();
      }, 300);
    }
    loadingProgress.style.width = progress + '%';
  }, 60);

  /* ==============================
     CUSTOM CURSOR
  ============================== */
  const cursor = document.getElementById('cursor');
  const cursorFollower = document.getElementById('cursorFollower');
  let mx = -100, my = -100, fx = -100, fy = -100;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
  });
  function followCursor() {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    cursorFollower.style.left = fx + 'px';
    cursorFollower.style.top = fy + 'px';
    requestAnimationFrame(followCursor);
  }
  followCursor();

  document.querySelectorAll('a, button, .category-card, .product-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '20px'; cursor.style.height = '20px';
      cursorFollower.style.width = '60px'; cursorFollower.style.height = '60px';
      cursorFollower.style.borderColor = 'rgba(74,222,128,0.6)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '10px'; cursor.style.height = '10px';
      cursorFollower.style.width = '36px'; cursorFollower.style.height = '36px';
      cursorFollower.style.borderColor = 'rgba(74,222,128,0.4)';
    });
  });

  /* ==============================
     SCROLL PROGRESS + HEADER
  ============================== */
  const scrollProgress = document.getElementById('scrollProgress');
  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = pct + '%';

    if (scrollTop > 80) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (scrollTop > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ==============================
     HERO SLIDER
  ============================== */
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelectorAll('.dot');
  let heroIndex = 0;
  let heroTimer;

  function showHeroSlide(index) {
    heroSlides.forEach(s => s.classList.remove('active'));
    heroDots.forEach(d => d.classList.remove('active'));
    heroIndex = (index + heroSlides.length) % heroSlides.length;
    heroSlides[heroIndex].classList.add('active');
    heroDots[heroIndex].classList.add('active');
  }

  function startHeroTimer() {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => showHeroSlide(heroIndex + 1), 6000);
  }

  document.getElementById('heroNext').addEventListener('click', () => { showHeroSlide(heroIndex + 1); startHeroTimer(); });
  document.getElementById('heroPrev').addEventListener('click', () => { showHeroSlide(heroIndex - 1); startHeroTimer(); });
  heroDots.forEach(dot => {
    dot.addEventListener('click', () => { showHeroSlide(+dot.dataset.index); startHeroTimer(); });
  });
  showHeroSlide(0);
  startHeroTimer();

  /* ==============================
     PARTICLE CANVAS
  ============================== */
  const particleContainer = document.getElementById('heroParticles');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  particleContainer.appendChild(canvas);

  function resizeCanvas() {
    canvas.width = particleContainer.offsetWidth;
    canvas.height = particleContainer.offsetHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  const particles = Array.from({ length: 60 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.5 + 0.5,
    dx: (Math.random() - 0.5) * 0.4,
    dy: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.5 + 0.1,
    color: Math.random() > 0.5 ? '74,222,128' : '96,165,250',
  }));

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
    });

    // draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(74,222,128,${0.05 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  /* ==============================
     COUNTUP ANIMATION
  ============================== */
  function initCountUp() {
    document.querySelectorAll('.stat-num').forEach(el => {
      const target = +el.dataset.count;
      let current = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        current += step;
        if (current >= target) { current = target; clearInterval(timer); }
        el.textContent = Math.floor(current).toLocaleString('ko-KR');
      }, 20);
    });
  }

  /* ==============================
     SCROLL REVEAL
  ============================== */
  function initReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal-section, .reveal-item').forEach(el => observer.observe(el));
  }

  /* ==============================
     PROMOTION COUNTDOWN TIMER
  ============================== */
  function initTimer() {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const timerH = document.getElementById('timer-h');
    const timerM = document.getElementById('timer-m');
    const timerS = document.getElementById('timer-s');

    function updateTimer() {
      const now = new Date();
      const diff = Math.max(0, end - now);
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      timerH.textContent = String(h).padStart(2, '0');
      timerM.textContent = String(m).padStart(2, '0');
      timerS.textContent = String(s).padStart(2, '0');
    }
    updateTimer();
    setInterval(updateTimer, 1000);
  }
  initTimer();

  /* ==============================
     PRODUCT TABS
  ============================== */
  const ptabs = document.querySelectorAll('.ptab');
  const productCards = document.querySelectorAll('.product-card');

  ptabs.forEach(tab => {
    tab.addEventListener('click', () => {
      ptabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.tab;
      productCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = 'block';
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = ''; }, 10);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
  // Show all by default
  productCards.forEach(card => card.style.display = 'block');

  /* ==============================
     REVIEW SLIDER
  ============================== */
  const reviewTrack = document.getElementById('reviewTrack');
  const reviewCards = document.querySelectorAll('.review-card');
  const rdots = document.querySelectorAll('.rdot');
  let rIndex = 0;
  let rTimer;
  const cardWidth = 340 + 24; // minWidth + gap

  function showReview(index) {
    rIndex = (index + reviewCards.length) % reviewCards.length;
    reviewTrack.style.transform = `translateX(-${rIndex * cardWidth}px)`;
    rdots.forEach(d => d.classList.remove('active'));
    if (rdots[rIndex]) rdots[rIndex].classList.add('active');
  }

  document.getElementById('reviewNext').addEventListener('click', () => { showReview(rIndex + 1); resetRTimer(); });
  document.getElementById('reviewPrev').addEventListener('click', () => { showReview(rIndex - 1); resetRTimer(); });
  rdots.forEach(d => d.addEventListener('click', () => { showReview(+d.dataset.index); resetRTimer(); }));

  function resetRTimer() {
    clearInterval(rTimer);
    rTimer = setInterval(() => showReview(rIndex + 1), 5000);
  }
  resetRTimer();

  /* ==============================
     ADD TO CART (Toast)
  ============================== */
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');

  function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const name = card.querySelector('h3').textContent;
      showToast(`"${name}"을(를) 장바구니에 담았습니다!`);
      // Badge count
      const badge = document.querySelector('.cart-badge');
      if (badge) badge.textContent = +badge.textContent + 1;
    });
  });

  document.querySelectorAll('.p-action-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const icon = btn.querySelector('i');
      if (icon.classList.contains('far')) {
        icon.classList.replace('far', 'fas');
        icon.style.color = '#f472b6';
        const card = btn.closest('.product-card');
        const name = card.querySelector('h3').textContent;
        showToast(`"${name}"을(를) 위시리스트에 추가했습니다!`);
      } else {
        icon.classList.replace('fas', 'far');
        icon.style.color = '';
      }
    });
  });

  /* ==============================
     NEWSLETTER FORM
  ============================== */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', e => {
      e.preventDefault();
      const emailInput = document.getElementById('newsletterEmail');
      if (emailInput.value.trim()) {
        showToast('뉴스레터 구독이 완료되었습니다! 감사합니다. 🎉');
        emailInput.value = '';
      }
    });
  }

  /* ==============================
     MOBILE MENU
  ============================== */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenuBtn.classList.toggle('open');
      mainNav.classList.toggle('mobile-open');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenuBtn.classList.remove('open');
        mainNav.classList.remove('mobile-open');
      });
    });
  }

  /* ==============================
     SMOOTH SCROLL FOR ANCHORS
  ============================== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
