import './styles/main.css';
import * as THREE from 'three';
import {
  PROFILE,
  FEATURED_PROJECTS,
  MORE_PROJECTS,
  SKILL_GROUPS,
  EDUCATION,
  EXPERIENCE,
} from './data/portfolio.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPortfolio() {
  const main = document.getElementById('main-content');
  const year = new Date().getFullYear();

  main.innerHTML = `
    <!-- About -->
    <section class="section" id="about" aria-labelledby="about-heading">
      <div class="container">
        <div class="section-grid">
          <div class="section-label">
            <span class="eyebrow">01 / About</span>
            <h2 id="about-heading">Engineering AI beyond demos.</h2>
          </div>
          <div class="section-content">
            <p class="lead">${escapeHtml(PROFILE.intro)}</p>
            <p class="body-text">${escapeHtml(PROFILE.about)}</p>
            <div class="about-actions">
              <a class="btn-cream" href="${escapeHtml(PROFILE.resumePath)}" download="Dhruv-Navadiya-Resume.pdf">
                Download Resume
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14"/></svg>
              </a>
              <a class="btn-outline" href="${escapeHtml(PROFILE.github)}" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a class="btn-outline" href="${escapeHtml(PROFILE.linkedin)}" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Skills -->
    <section class="section" id="skills" aria-labelledby="skills-heading">
      <div class="container">
        <div class="section-header-row">
          <div>
            <span class="eyebrow">02 / Technical Skills</span>
            <h2 id="skills-heading">Stack &amp; capabilities.</h2>
          </div>
          <p class="section-note">Grouped by domain across applied ML, retrieval, and backend infrastructure.</p>
        </div>
        <div class="skills-grid">
          ${SKILL_GROUPS.map(
            (group) => `
            <article class="skill-card">
              <h3>${escapeHtml(group.group)}</h3>
              <ul class="tag-list">
                ${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
              </ul>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Selected Projects -->
    <section class="section" id="projects" aria-labelledby="projects-heading">
      <div class="container">
        <div class="section-header-row">
          <div>
            <span class="eyebrow">03 / Selected Projects</span>
            <h2 id="projects-heading">Systems built &amp; evaluated.</h2>
          </div>
          <p class="section-note">Six core projects spanning GenAI, hybrid RAG, security automation, distributed queues, and data pipelines.</p>
        </div>

        <div class="projects-grid">
          ${FEATURED_PROJECTS.map(
            (proj) => `
            <article class="project-card">
              <div class="project-top">
                <span class="project-num">${escapeHtml(proj.number)}</span>
                <span class="project-cat">${escapeHtml(proj.category)}</span>
              </div>
              <h3>${escapeHtml(proj.title)}</h3>
              <p class="project-summary">${escapeHtml(proj.summary)}</p>
              ${proj.proof ? `<div class="project-proof"><strong>${escapeHtml(proj.proof.value)}</strong><span>${escapeHtml(proj.proof.label)}</span><small>${escapeHtml(proj.proof.context)}</small></div>` : ''}
              <ul class="tag-list compact">
                ${proj.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join('')}
              </ul>
              <div class="project-footer">
                <button class="text-action" type="button" data-project-id="${escapeHtml(proj.id)}">
                  Inspect architecture
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
                </button>
                ${
                  proj.repoUrl
                    ? `<a class="repo-link" href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
                    : `<span class="repo-pending">${escapeHtml(proj.repoNote || 'Repository pending')}</span>`
                }
              </div>
            </article>
          `
          ).join('')}
        </div>

        <div class="more-projects">
          <h3 class="more-heading">More on GitHub</h3>
          <div class="more-list">
            ${MORE_PROJECTS.map(
              (item) => `
              <a class="more-row" href="${escapeHtml(item.repoUrl)}" target="_blank" rel="noopener noreferrer">
                <div class="more-row-main">
                  <span class="more-title">${escapeHtml(item.title)}</span>
                  <span class="more-cat">${escapeHtml(item.category)}</span>
                </div>
                <p class="more-desc">${escapeHtml(item.description)}</p>
                <span class="more-arrow" aria-hidden="true">↗</span>
              </a>
            `
            ).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Education & Experience -->
    <section class="section" id="education" aria-labelledby="education-heading">
      <div class="container">
        <div class="section-header-row">
          <div>
            <span class="eyebrow">04 / Education &amp; Experience</span>
            <h2 id="education-heading">Academic foundation &amp; work.</h2>
          </div>
        </div>

        <div class="timeline-grid">
          <article class="timeline-card">
            <span class="timeline-meta">${escapeHtml(EDUCATION.graduation)}</span>
            <h3>${escapeHtml(EDUCATION.degree)}</h3>
            <p class="timeline-org">${escapeHtml(EDUCATION.institution)}</p>
            <p class="timeline-highlight">${escapeHtml(EDUCATION.cgpa)}</p>
            <p class="timeline-label">Relevant coursework</p>
            <ul class="tag-list compact">
              ${EDUCATION.coursework.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
            </ul>
          </article>

          ${EXPERIENCE.map(
            (exp) => `
            <article class="timeline-card">
              <span class="timeline-meta">${escapeHtml(exp.period)}</span>
              <h3>${escapeHtml(exp.role)}</h3>
              <p class="timeline-org">Independent / Client Projects</p>
              <p class="body-text">${escapeHtml(exp.summary)}</p>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Contact -->
    <section class="section contact-section" id="contact" aria-labelledby="contact-heading">
      <div class="container">
        <div class="contact-box">
          <span class="eyebrow">05 / Contact</span>
          <h2 id="contact-heading">Open to ML &amp; GenAI engineering roles.</h2>
          <p class="body-text">
            Looking for Machine Learning, Generative AI, Applied AI, or backend-focused AI engineering internships and entry-level opportunities.
          </p>
          <div class="contact-actions">
            <a class="btn-cream" href="mailto:${escapeHtml(PROFILE.email)}">
              ${escapeHtml(PROFILE.email)}
            </a>
            <button class="btn-outline" id="copy-email" type="button">
              Copy email
            </button>
            <a class="btn-outline" href="${escapeHtml(PROFILE.resumePath)}" download="Dhruv-Navadiya-Resume.pdf">
              Resume PDF
            </a>
          </div>
          <div class="contact-links">
            <a href="${escapeHtml(PROFILE.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href="${escapeHtml(PROFILE.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          </div>
        </div>
      </div>
    </section>

    <footer class="site-footer">
      <div class="container footer-inner">
        <span>${escapeHtml(PROFILE.name)} · ${escapeHtml(PROFILE.location)}</span>
        <div class="footer-links">
          <a href="mailto:${escapeHtml(PROFILE.email)}">${escapeHtml(PROFILE.email)}</a>
          <a href="${escapeHtml(PROFILE.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <span>&copy; ${year}</span>
        </div>
      </div>
    </footer>
  `;
}

function setupModal() {
  const modal = document.getElementById('project-modal');
  const modalPanel = modal.querySelector('.modal-panel');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalBody = document.getElementById('modal-body');
  const closeBtn = document.getElementById('modal-close');
  let lastTrigger = null;

  function openProject(projectId, trigger) {
    const proj = FEATURED_PROJECTS.find((p) => p.id === projectId);
    if (!proj) return;

    lastTrigger = trigger || null;
    modalCategory.textContent = `${proj.number} · ${proj.category}`;
    modalTitle.textContent = proj.title;

    modalBody.innerHTML = `
      <div class="modal-section">
        <h4>Problem</h4>
        <p>${escapeHtml(proj.problem)}</p>
      </div>
      <div class="modal-section">
        <h4>Solution</h4>
        <p>${escapeHtml(proj.solution)}</p>
      </div>
      <div class="modal-section">
        <h4>Key Technical Decisions</h4>
        <ul class="modal-list">
          ${proj.technicalDecisions.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
        </ul>
      </div>
      <div class="modal-section">
        <h4>Evaluation &amp; Scope</h4>
        <p>${escapeHtml(proj.evaluation)}</p>
      </div>
      <div class="modal-section">
        <h4>Limitations</h4>
        <p>${escapeHtml(proj.limitations)}</p>
      </div>
      <div class="modal-section">
        <h4>Technologies</h4>
        <ul class="tag-list compact">
          ${proj.tags.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>
      </div>
      <div class="modal-actions">
        ${
          proj.repoUrl
            ? `<a class="btn-cream" href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer">View Repository on GitHub ↗</a>`
            : `<span class="repo-pending">${escapeHtml(proj.repoNote || 'Repository pending confirmation')}</span>`
        }
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalPanel.focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-project-id]');
    if (btn) {
      openProject(btn.getAttribute('data-project-id'), btn);
    }
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}

function setupInteractions() {
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(PROFILE.email);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 2000);
      } catch {
        window.location.href = `mailto:${PROFILE.email}`;
      }
    });
  }

  const header = document.getElementById('site-header');
  const progress = document.getElementById('scroll-progress');
  const navSections = [...document.querySelectorAll('.site-header nav a[href^="#"]')];
  let scrollTicking = false;
  const updateHeader = () => {
    const threshold = window.innerHeight * 0.45;
    header.classList.toggle('scrolled', window.scrollY > threshold);
  };
  const updateScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const amount = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      progress.style.transform = `scaleX(${amount})`;
      updateHeader();
      const marker = window.scrollY + window.innerHeight * 0.36;
      let currentSection = '';
      navSections.forEach((link) => {
        const section = document.querySelector(link.getAttribute('href'));
        if (section && section.offsetTop <= marker) currentSection = link.getAttribute('href');
      });
      navSections.forEach((link) => {
        const active = link.getAttribute('href') === currentSection;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      scrollTicking = false;
    });
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateHeader();

  const revealTargets = document.querySelectorAll('.section-header-row, .section-grid, .skill-card, .project-card, .timeline-card, .contact-box, .more-projects, .more-row, .about-actions > *, .contact-actions > *');
  revealTargets.forEach((element) => {
    element.classList.add('reveal');
  });
  document.querySelectorAll('.skills-grid, .projects-grid, .timeline-grid, .more-list').forEach((group) => {
    [...group.children].forEach((element, index) => {
      element.style.setProperty('--reveal-delay', `${Math.min(index * 85, 340)}ms`);
      element.classList.add('reveal');
    });
  });
  document.querySelectorAll('.about-actions > *, .contact-actions > *').forEach((element, index) => {
    element.classList.add('reveal');
    element.style.setProperty('--reveal-delay', `${index * 90}ms`);
  });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((element) => revealObserver.observe(element));

  setupCursorFollower();
}

function setupCursorFollower() {
  const cursor = document.getElementById('cursor-follower');
  if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let x = -100; let y = -100; let targetX = x; let targetY = y;
  let frame = null;
  const animate = () => {
    frame = null;
    x += (targetX - x) * 0.22; y += (targetY - y) * 0.22;
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    if (Math.abs(targetX - x) > 0.2 || Math.abs(targetY - y) > 0.2) frame = requestAnimationFrame(animate);
  };
  const move = (event) => {
    targetX = event.clientX; targetY = event.clientY; cursor.classList.add('visible');
    if (frame === null) frame = requestAnimationFrame(animate);
  };
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerleave', () => { cursor.classList.remove('visible'); });
  document.addEventListener('pointerover', (event) => {
    const interactive = event.target.closest('a, button, .project-card, .skill-card');
    cursor.classList.toggle('active', Boolean(interactive));
  });
  document.addEventListener('pointerout', (event) => {
    if (event.relatedTarget && event.target.closest('a, button, .project-card, .skill-card') && !event.relatedTarget.closest('a, button, .project-card, .skill-card')) cursor.classList.remove('active');
  });
  window.addEventListener('blur', () => { cursor.classList.remove('visible', 'active'); });
}

function initValley() {
  const valleyEl = document.getElementById('valley');
  const host = valleyEl.querySelector('.js-canvas-container');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const core = new THREE.Group();
  scene.add(core);
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.35, 3),
    new THREE.MeshBasicMaterial({ color: 0xc6f36a, wireframe: true, transparent: true, opacity: 0.29 })
  );
  core.add(shell);
  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.02, 5),
    new THREE.MeshBasicMaterial({ color: 0xa4c85d, wireframe: true, transparent: true, opacity: 0.12 })
  );
  core.add(inner);
  const particleCount = 1450;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const i3 = i * 3;
    const r = 1.15 + Math.random() * 2.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.cos(phi);
    positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const c = new THREE.Color().setHSL(0.19 + Math.random() * 0.045, 0.55, 0.48 + Math.random() * 0.34);
    colors[i3] = c.r; colors[i3 + 1] = c.g; colors[i3 + 2] = c.b;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ size: 0.023, vertexColors: true, transparent: true, opacity: 0.76, sizeAttenuation: true }));
  scene.add(particles);

  const rings = new THREE.Group();
  core.add(rings);
  [1.77, 2.08].forEach((radius, index) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.003, 6, 180), new THREE.MeshBasicMaterial({ color: index ? 0x758a54 : 0xd1f77b, transparent: true, opacity: index ? 0.23 : 0.45 }));
    ring.rotation.set(0.9 + index * 0.42, 0.25 + index * 0.6, 0.55);
    rings.add(ring);
  });

  let mx = 0; let my = 0; let tx = 0; let ty = 0;
  const onPointer = (event) => { tx = (event.clientX / window.innerWidth - 0.5) * 0.34; ty = (event.clientY / window.innerHeight - 0.5) * 0.22; };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) window.addEventListener('pointermove', onPointer, { passive: true });
  const resize = () => {
    const width = host.clientWidth; const height = host.clientHeight;
    camera.aspect = width / height; camera.position.z = width < 700 ? 10 : 8.2;
    core.position.x = width < 700 ? 0.75 : 1.25;
    particles.position.x = width < 700 ? 0.75 : 1.25;
    camera.updateProjectionMatrix(); renderer.setSize(width, height);
    if (reduceMotion) renderer.render(scene, camera);
  };
  window.addEventListener('resize', resize, { passive: true });
  const clock = new THREE.Clock();
  let scrollPhase = 0;
  const animate = () => {
    if (!reduceMotion) requestAnimationFrame(animate);
    const t = reduceMotion ? 0 : clock.getElapsedTime();
    const targetScrollPhase = reduceMotion ? 0 : Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.1)));
    scrollPhase += (targetScrollPhase - scrollPhase) * 0.045;
    mx += (tx - mx) * 0.025; my += (ty - my) * 0.025;
    core.rotation.y = t * 0.085 + mx; core.rotation.x = Math.sin(t * 0.13) * 0.1 + my;
    shell.rotation.y = -t * 0.035; inner.rotation.y = t * 0.055;
    particles.rotation.y = -t * 0.018; particles.rotation.x = Math.sin(t * 0.09) * 0.045;
    rings.rotation.y = t * 0.025;
    core.rotation.z = scrollPhase * 0.24;
    core.scale.setScalar(1 - scrollPhase * 0.15);
    renderer.render(scene, camera);
  };
  resize(); animate();
}

function initAmbientField() {
  const canvas = document.getElementById('ambient-field');
  const context = canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!context) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let phase = 0;
  let frame = null;
  let particles = [];

  const resize = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.2 : 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(54, Math.max(22, Math.round((width * height) / 38000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.19,
      vy: (Math.random() - 0.5) * 0.13,
      radius: 0.6 + Math.random() * 1.4,
      wobble: Math.random() * Math.PI * 2,
    }));
    draw();
  };

  const draw = () => {
    frame = null;
    context.clearRect(0, 0, width, height);
    const drift = reduceMotion ? 0 : phase;

    const glowX = width * (0.76 + Math.sin(drift * 0.22) * 0.09);
    const glowY = height * (0.34 + Math.cos(drift * 0.18) * 0.16);
    const glow = context.createRadialGradient(glowX, glowY, 0, glowX, glowY, Math.max(width, height) * 0.68);
    glow.addColorStop(0, 'rgba(153, 190, 91, 0.036)');
    glow.addColorStop(0.48, 'rgba(117, 151, 69, 0.014)');
    glow.addColorStop(1, 'rgba(11, 13, 11, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    context.lineWidth = 0.75;
    for (let band = 0; band < 3; band += 1) {
      const offset = band * 0.38;
      const center = height * (0.24 + band * 0.28) + Math.sin(drift * 0.16 + offset) * height * 0.035;
      context.beginPath();
      context.moveTo(-width * 0.04, center + Math.sin(drift * 0.13 + offset) * 34);
      context.bezierCurveTo(width * 0.3, center - 90 + Math.sin(drift * 0.19 + offset) * 38, width * 0.64, center + 100 + Math.cos(drift * 0.17 + offset) * 42, width * 1.04, center - 24);
      context.strokeStyle = `rgba(198, 243, 106, ${0.018 + band * 0.004})`;
      context.stroke();
    }

    for (let i = 0; i < particles.length; i += 1) {
      const particle = particles[i];
      if (!reduceMotion) {
        particle.x += particle.vx + Math.sin(drift * 0.26 + particle.wobble) * 0.06;
        particle.y += particle.vy + Math.cos(drift * 0.2 + particle.wobble) * 0.04;
        if (particle.x < -12) particle.x = width + 12;
        if (particle.x > width + 12) particle.x = -12;
        if (particle.y < -12) particle.y = height + 12;
        if (particle.y > height + 12) particle.y = -12;
      }
      for (let j = i + 1; j < particles.length; j += 1) {
        const other = particles[j];
        const dx = particle.x - other.x;
        const dy = particle.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 118) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(198, 243, 106, ${(1 - distance / 118) * 0.045})`;
          context.lineWidth = 0.55;
          context.stroke();
        }
      }
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = 'rgba(207, 235, 164, 0.19)';
      context.fill();
    }

    if (!reduceMotion && !document.hidden) {
      phase += 0.006;
      frame = requestAnimationFrame(draw);
    }
  };

  const resume = () => {
    if (!reduceMotion && !document.hidden && frame === null) frame = requestAnimationFrame(draw);
  };
  const pause = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  };
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
  resize();
}

renderPortfolio();
setupModal();
setupInteractions();
initValley();
initAmbientField();
