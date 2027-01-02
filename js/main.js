/* =========================================================
   CHINTA HEMA CHANDU KUMAR — Dynamic Portfolio Engine
   Pure Vanilla JS · Zero Build Step · GitHub Pages Ready
   Loads ALL content from ./data/portfolio.json
   ========================================================= */

(function () {
  'use strict';

  const DATA_URL = './data/portfolio.json';
  const THEME_KEY = 'portfolio-theme';
  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let PORTFOLIO = null;
  let activeDomain = 'All';
  let searchQuery = '';
  let lastFocusedEl = null;
  let roleTimer = null;

  /* ---------- Safe HTML Escaping ---------- */
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------- Inline Crisp SVG Icons ---------- */
  const ICONS = {
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.6-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.82.58A12 12 0 0 0 12 .5z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.05c.53-.98 1.82-2.02 3.75-2.02C21.4 8.68 22 11.12 22 14.3V21h-4v-5.9c0-1.4-.03-3.2-1.95-3.2-1.95 0-2.25 1.52-2.25 3.1V21h-4V9z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  };

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  /* ---------- Theme Toggle (localStorage wrapped in try/catch) ---------- */
  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { }
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      btn.textContent = theme === 'dark' ? '☀' : '☾';
    }
  }

  /* ---------- Résumé Download Helper ---------- */
  /*
   * From Uiverse.io by satyamchaudharydev - https://uiverse.io/satyamchaudharydev/afraid-yak-30
   * MIT License, Copyright (c) satyamchaudharydev (satyam)
   */
  const RESUME_DOWNLOAD_SVG = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" width="2em" height="2em" preserveAspectRatio="xMidYMid meet" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15V3m0 12l-4-4m4 4l4-4M2 17l.621 2.485A2 2 0 0 0 4.561 21h14.878a2 2 0 0 0 1.94-1.515L22 17"></path></svg>';

  function buildResumeButton({ extraClass = '', attrs = '', label = 'Download Résumé', tooltip = 'Size: 299 KB' } = {}) {
    return `
      <button type="button" class="dl-btn${extraClass ? ' ' + extraClass : ''}" data-tooltip="${esc(tooltip)}" aria-label="${esc(label)}"${attrs ? ' ' + attrs : ''}>
        <span class="dl-btn-wrapper">
          <span class="dl-btn-text">${esc(label)}</span>
          <span class="dl-btn-icon">${RESUME_DOWNLOAD_SVG}</span>
        </span>
      </button>
    `;
  }

  function triggerResumeDownload() {
    const pdf = PORTFOLIO?.identity?.resumePdf;
    if (pdf) {
      const a = document.createElement('a');
      a.href = pdf;
      a.download = 'CHINTA_HEMA_CHANDU_KUMAR_Resume.pdf';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('Downloading résumé PDF…');
    } else {
      showToast('Opening print-ready résumé view (Save as PDF)');
      setTimeout(() => window.print(), 350);
    }
  }

  /* ---------- Render Header (1. Navigation) ---------- */
  function renderHeader(data) {
    const header = document.getElementById('site-header');
    const id = data.identity;
    const navItems = [
      { id: 'home', label: 'Home' },
      { id: 'about', label: 'About' },
      { id: 'skills', label: 'Skills' },
      { id: 'projects', label: 'Projects' },
      { id: 'training', label: 'Training' },
      ...(data.certifications && data.certifications.length
        ? [{ id: 'certifications', label: 'Certifications' }]
        : []),
      { id: 'contact', label: 'Contact' },
    ];

    header.innerHTML = `
      <div class="nav-inner">
        <a href="#home" class="brand" aria-label="${esc(id.fullName)} home">
          <span class="brand-badge">${esc(id.initials)}</span>
          <span class="brand-name">${esc(id.fullName)}</span>
        </a>

        <nav class="nav-links" aria-label="Primary navigation">
          ${navItems.map((n) => `<a href="#${n.id}" data-nav="${n.id}">${esc(n.label)}</a>`).join('')}
        </nav>

        <div class="nav-actions">
          <button type="button" id="theme-toggle" class="icon-btn" aria-label="Toggle color theme">${getTheme() === 'dark' ? '☀' : '☾'}</button>
          ${buildResumeButton({ extraClass: 'dl-btn--sm nav-resume-btn dl-btn--tooltip-below', attrs: 'data-resume-btn="true"' })}
          <button type="button" id="hamburger-btn" class="icon-btn hamburger" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu">
            &#9776;
          </button>
        </div>
      </div>

      <nav id="mobile-menu" class="mobile-menu" aria-label="Mobile navigation">
        ${navItems.map((n) => `<a href="#${n.id}" data-nav="${n.id}">${esc(n.label)}</a>`).join('')}
        ${buildResumeButton({ extraClass: 'dl-btn--mobile', attrs: 'data-resume-btn="true"' })}
      </nav>
      <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
    `;

    document.getElementById('theme-toggle').addEventListener('click', () => {
      setTheme(getTheme() === 'dark' ? 'light' : 'dark');
    });

    const burger = document.getElementById('hamburger-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    burger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      burger.innerHTML = open ? '&times;' : '&#9776;';
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.innerHTML = '&#9776;';
      });
    });

    header.querySelectorAll('[data-resume-btn]').forEach((btn) => {
      btn.addEventListener('click', triggerResumeDownload);
    });
  }

  /* ---------- Build Project Preview Visual ---------- */
  function buildProjectPreview(p) {
    if (p.screenshot) {
      return `<img src="${esc(p.screenshot)}" alt="Screenshot of ${esc(p.title)}" loading="lazy" />`;
    }
    const isChart = (p.domain || '').toLowerCase().includes('data') || (p.domain || '').toLowerCase().includes('sql');
    return `
      <div class="preview-card-mock" aria-hidden="true">
        <div class="preview-mock-head">
          <span>${esc(p.domain)}</span>
          <span>${esc(p.stack[0] || '')}</span>
        </div>
        ${isChart
        ? `<div class="preview-mock-bars">
                <span style="height:45%"></span>
                <span class="accent" style="height:90%"></span>
                <span style="height:64%"></span>
                <span style="height:78%"></span>
                <span style="height:50%"></span>
              </div>`
        : `<div class="preview-mock-lines">
                <span></span>
                <span class="short"></span>
                <span></span>
              </div>`
      }
      </div>
    `;
  }

  /* ---------- Render All Main Sections (Exact 12-Step Blueprint Order) ---------- */
  function renderMain(data) {
    const main = document.getElementById('main-content');
    const id = data.identity;
    const c = data.contact;

    const parts = [];

    /* 2. Hero Section */
    parts.push(`
      <section id="home" class="hero">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-photo-card tilt-card" data-tilt="true">
              <div class="hero-photo-frame">
                ${id.photo
        ? `<img src="${esc(id.photo)}" alt="${esc(id.photoAlt || id.fullName)}" />`
        : `<div class="hero-photo-initials" aria-hidden="true">${esc(id.initials)}</div>`
      }
              </div>
              <div class="hero-photo-caption">
                <strong>${esc(id.fullName)}</strong>
                <span>${esc(id.locationShort || id.location || '')}</span>
              </div>
            </div>

            <div class="hero-copy">
              ${id.openToOpportunities && id.availabilityText
        ? `<div class="availability-badge"><span class="pulse-dot" aria-hidden="true"></span>${esc(id.availabilityText)}</div>`
        : ''
      }
              <h1 class="hero-name">${esc(id.fullName)}</h1>
              <p class="hero-role gradient-text">
                <span id="hero-role-text">${esc(id.targetRole)}</span>${!REDUCED_MOTION && id.rotatingRoles && id.rotatingRoles.length > 1
        ? '<span class="typing-caret" aria-hidden="true"></span>'
        : ''
      }
              </p>
              <p class="hero-value">${esc(id.valueProposition)}</p>

              <div class="hero-actions">
                <a href="#projects" class="btn btn-primary">View Projects &darr;</a>
                ${buildResumeButton({ attrs: 'data-hero-resume="true"' })}
              </div>

              <div class="hero-socials">
                ${c.github ? `<a class="social-circle" href="${esc(c.github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">${ICONS.github}</a>` : ''}
                ${c.linkedin ? `<a class="social-circle" href="${esc(c.linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">${ICONS.linkedin}</a>` : ''}
                ${c.email ? `<a class="social-circle" href="mailto:${esc(c.email)}" aria-label="Email ${esc(id.fullName)}">${ICONS.mail}</a>` : ''}
              </div>
            </div>
          </div>

          ${id.highlights && id.highlights.length
        ? `<div class="highlights-grid reveal">
                  ${id.highlights
          .map(
            (h) => `<div class="highlight-pill"><span class="highlight-check" aria-hidden="true">&#10003;</span><span>${esc(h)}</span></div>`
          )
          .join('')}
                </div>`
        : ''
      }
        </div>
      </section>
    `);

    /* 3. Featured Projects (Proof First!) */
    if (data.projects && data.projects.length) {
      const domains = ['All', ...new Set(data.projects.map((p) => p.domain).filter(Boolean))];
      parts.push(`
        <section id="projects" class="section reveal">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">Featured Projects</span>
              <h2 class="section-title">Selected <span class="gradient-text">work &amp; builds</span></h2>
              <p class="section-subtitle">Filter by domain or search by title, tool, or keyword. Open any Case Study for problem, solution, evaluation, contribution, and limitations.</p>
            </div>

            <div class="projects-toolbar">
              <div id="domain-filters" class="filter-group" role="group" aria-label="Filter projects by domain">
                ${domains
          .map(
            (d) => `<button type="button" class="filter-pill ${d === 'All' ? 'active' : ''}" data-domain="${esc(d)}">${esc(d)}</button>`
          )
          .join('')}
              </div>
              <label for="project-search" class="sr-only">Search projects</label>
              <input type="search" id="project-search" class="search-input" placeholder="Search title, stack, keyword…" />
            </div>

            <div id="projects-grid" class="projects-grid"></div>
            <div id="github-repos-slot" hidden></div>
          </div>
        </section>
      `);
    }

    /* 4. About Me (7-card structure matching PPT Slide 9) */
    if (data.about) {
      const a = data.about;
      const cards = Array.isArray(a.cards) && a.cards.length
        ? a.cards
        : [
          { title: 'Problem-Solving Approach', body: a.problemSolving },
          { title: 'Technical Interests', body: a.technicalInterests },
          { title: 'Practical Project Experience', body: a.practicalExperience },
          { title: 'Career Aspiration', body: a.careerAspiration },
        ].filter((x) => x.body);

      parts.push(`
        <section id="about" class="section section-alt reveal">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">About Me</span>
              <h2 class="section-title">Context behind <span class="gradient-text">the projects</span></h2>
              <p class="about-summary">${esc(a.summary)}</p>
            </div>
            <div class="about-grid">
              ${cards
          .map(
            (card, i) => `
                  <article class="about-card tilt-card ${cards.length % 2 === 1 && i === cards.length - 1 ? 'span-wide' : ''}" data-tilt="true">
                    <div class="about-card-head">
                      <h3>${esc(card.title)}</h3>
                      <span class="about-num">${i + 1}</span>
                    </div>
                    <p>${esc(card.body)}</p>
                  </article>`
          )
          .join('')}
            </div>
          </div>
        </section>
      `);
    }

    /* 5. Technical Skills (categorized chips, NO fake percentages) */
    if (data.skills && data.skills.length) {
      parts.push(`
        <section id="skills" class="section reveal">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">Technical Skills</span>
              <h2 class="section-title">Categorized tools <span class="gradient-text">&amp; technologies</span></h2>
              <p class="section-subtitle">Only tools used in coursework, internships, and documented projects.</p>
            </div>
            <div class="skills-grid">
              ${data.skills
          .map(
            (s) => `
                  <article class="skill-card tilt-card" data-tilt="true">
                    <div class="skill-card-head">
                      <span class="skill-code" aria-hidden="true">${esc(s.code)}</span>
                      <div>
                        <h3>${esc(s.category)}</h3>
                        <p>${esc(s.description)}</p>
                      </div>
                    </div>
                    <div class="chip-row">
                      ${s.items.map((item) => `<span class="chip">${esc(item)}</span>`).join('')}
                    </div>
                  </article>`
          )
          .join('')}
            </div>
            <div class="info-panel accent" style="margin-top:1.25rem;text-align:center">
              <p style="font-weight:600;color:var(--text)">Only tools I have actually used in projects, internships, and coursework.</p>
            </div>
          </div>
        </section>
      `);
    }

    /* 6. Training & Internship Journey (never presented as employment) */
    if (data.training && data.training.length) {
      parts.push(`
        <section id="training" class="section section-alt reveal">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">Training &amp; Internship Journey</span>
              <h2 class="section-title">Structured <span class="gradient-text">learning timeline</span></h2>
              <p class="section-subtitle">Hands-on training and short-term internships, presented honestly as training experience.</p>
            </div>
            <div class="timeline-grid">
              ${data.training
          .map(
            (t) => `
                  <article class="timeline-card tilt-card" data-tilt="true">
                    <div class="timeline-head">
                      <span style="display:inline-flex;align-items:center;gap:0.55rem">
                        <span class="timeline-step">${esc(t.step)}</span>
                        <span class="domain-tag">${esc(t.type)}</span>
                      </span>
                      <span class="period-pill">${esc(t.period)}</span>
                    </div>
                    <h3>${esc(t.title)}</h3>
                    <p class="timeline-org">${esc(t.organization)}</p>
                    <ul class="clean-list">
                      ${(t.details || []).map((d) => `<li>${esc(d)}</li>`).join('')}
                    </ul>
                    ${t.certificateUrl
                ? `<div style="margin-top:1.1rem">
                            <a class="btn btn-outline btn-sm" href="${esc(t.certificateUrl)}" target="_blank" rel="noopener noreferrer">View Certificate &nearr;</a>
                          </div>`
                : ''
              }
                  </article>`
          )
          .join('')}
            </div>
          </div>
        </section>
      `);
    }

    /* 8. Education */
    if (data.education && data.education.length) {
      parts.push(`
        <section id="education" class="section reveal">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">Education</span>
              <h2 class="section-title">Academic <span class="gradient-text">background</span></h2>
            </div>
            <div class="edu-grid">
              ${data.education
          .map(
            (e) => `
                  <article class="edu-card tilt-card" data-tilt="true">
                    <div>
                      <div class="project-meta">
                        <span class="period-pill">${esc(e.period)}</span>
                        <span class="score-pill">${esc(e.score)}</span>
                      </div>
                      <h3>${esc(e.institution)}</h3>
                    </div>
                    <p style="font-size:0.86rem;color:var(--text-muted);padding-top:0.7rem;border-top:1px solid var(--border)">${esc(e.degree)}</p>
                  </article>`
          )
          .join('')}
            </div>
          </div>
        </section>
      `);
    }

    /* 9. Certifications & Achievements (only rendered when populated) */
    const hasCerts = data.certifications && data.certifications.length;
    const hasAch = data.achievements && data.achievements.length;
    if (hasCerts || hasAch) {
      parts.push(`
        <section id="certifications" class="section section-alt reveal">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">Certifications${hasAch ? ' &amp; Achievements' : ''}</span>
              <h2 class="section-title">Earned <span class="gradient-text">credentials</span></h2>
            </div>
            ${hasCerts
          ? `<div class="certs-grid">
                    ${data.certifications
            .map(
              (cert, i) => cert.credentialUrl
                ? `<a class="cert-card tilt-card cert-card-link" data-tilt="true" href="${esc(cert.credentialUrl)}" target="_blank" rel="noopener noreferrer" aria-label="View certificate: ${esc(cert.title)}">
                              <h3>${esc(cert.title)}</h3>
                              <div class="cert-issuer">
                                <span>${esc(cert.issuer)}${cert.year ? ' · ' + esc(cert.year) : ''}</span>
                                <span style="color:var(--cyan);font-weight:600;white-space:nowrap">View &nearr;</span>
                              </div>
                            </a>`
                : cert.courseCode || cert.detailsNote
                  ? `<button type="button" class="cert-card tilt-card" data-tilt="true" data-cert-idx="${i}" style="text-align:left;cursor:pointer;font-family:inherit" aria-label="Open details for ${esc(cert.title)}">
                              <h3>${esc(cert.title)}</h3>
                              <div class="cert-issuer">
                                <span>${esc(cert.issuer)}${cert.year ? ' · ' + esc(cert.year) : ''}</span>
                                <span style="color:var(--cyan);font-weight:600;white-space:nowrap">View &nearr;</span>
                              </div>
                            </button>`
                  : `<article class="cert-card tilt-card" data-tilt="true">
                              <h3>${esc(cert.title)}</h3>
                              <div class="cert-issuer">
                                <span>${esc(cert.issuer)}${cert.year ? ' · ' + esc(cert.year) : ''}</span>
                              </div>
                            </article>`
            )
            .join('')}
                  </div>`
          : ''
        }
            ${hasAch
          ? `<ul class="clean-list" style="margin-top:1.5rem">
                    ${data.achievements.map((a) => `<li>${esc(a)}</li>`).join('')}
                  </ul>`
          : ''
        }
          </div>
        </section>
      `);
    }

    /* 10. Blog (hidden silently if empty) */
    if (data.blog && data.blog.length) {
      parts.push(`
        <section id="blog" class="section section-alt reveal">
          <div class="container">
            <div class="section-head">
              <span class="eyebrow">Technical Blog</span>
              <h2 class="section-title">Writing &amp; <span class="gradient-text">notes</span></h2>
            </div>
            <div class="blog-grid">
              ${data.blog
          .map(
            (post) => `
                  <a class="blog-card tilt-card" data-tilt="true" href="${esc(post.url)}" target="_blank" rel="noopener noreferrer">
                    <h3>${esc(post.title)}</h3>
                    <span style="color:var(--cyan);font-size:0.8rem">Read post &rarr;</span>
                  </a>`
          )
          .join('')}
            </div>
          </div>
        </section>
      `);
    }

    /* 11. Contact */
    parts.push(`
      <section id="contact" class="section reveal">
        <div class="container">
          <div class="contact-shell">
            <div>
              <span class="eyebrow">Contact</span>
              <h2 class="section-title">Let&apos;s connect &amp; build <span class="gradient-text">something real.</span></h2>
              <p class="section-subtitle">Available for internships, entry-level opportunities, and collaborative projects across Python, SQL, MySQL, and applied AI.</p>

              <div class="contact-links">
                ${c.email ? `<a class="contact-link-row" href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}
                ${c.phone ? `<a class="contact-link-row" href="tel:${esc(c.phone.replace(/\s+/g, ''))}">${esc(c.phone)}</a>` : ''}
                ${c.github ? `<a class="contact-link-row" href="${esc(c.github)}" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>` : ''}
                ${c.linkedin ? `<a class="contact-link-row" href="${esc(c.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn &nearr;</a>` : ''}
              </div>

              <div style="margin-top:1.35rem;display:flex;flex-wrap:wrap;gap:0.6rem">
                ${c.email ? `<button type="button" class="btn btn-outline btn-sm" id="copy-email-btn">Copy Email</button>` : ''}
                ${buildResumeButton({ extraClass: 'dl-btn--sm', attrs: 'id="contact-resume-btn"' })}
              </div>
            </div>

            <form id="contact-form" class="contact-form" novalidate>
              <div class="form-row">
                <div class="field">
                  <label for="cf-name">Name *</label>
                  <input id="cf-name" name="name" type="text" placeholder="Your name" required />
                </div>
                <div class="field">
                  <label for="cf-email">Email *</label>
                  <input id="cf-email" name="email" type="email" placeholder="you@example.com" required />
                </div>
              </div>
              <div class="field">
                <label for="cf-message">Message *</label>
                <textarea id="cf-message" name="message" placeholder="Tell me about the opportunity or project…" required></textarea>
              </div>
              <p id="form-status" class="form-status" role="status" aria-live="polite" hidden></p>
              <button type="submit" class="btn btn-primary">Send Message &rarr;</button>
            </form>
          </div>
        </div>
      </section>
    `);

    main.innerHTML = parts.join('');

    /* Attach dynamic events */
    const heroResume = main.querySelector('[data-hero-resume]');
    if (heroResume) heroResume.addEventListener('click', triggerResumeDownload);

    const contactResume = document.getElementById('contact-resume-btn');
    if (contactResume) contactResume.addEventListener('click', triggerResumeDownload);

    const copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn && c.email) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(c.email);
          showToast('Email copied: ' + c.email);
        } catch (e) {
          showToast(c.email);
        }
      });
    }

    main.querySelectorAll('[data-cert-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cert = data.certifications[Number(btn.getAttribute('data-cert-idx'))];
        if (cert) openCertDetails(cert);
      });
    });

    /* Project filter pills & search */
    const filterWrap = document.getElementById('domain-filters');
    if (filterWrap) {
      filterWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-domain]');
        if (!btn) return;
        activeDomain = btn.getAttribute('data-domain');
        filterWrap.querySelectorAll('.filter-pill').forEach((p) => p.classList.toggle('active', p === btn));
        renderProjectsGrid();
      });
    }

    const searchInput = document.getElementById('project-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        renderProjectsGrid();
      });
    }

    renderProjectsGrid();
    bindContactForm(c);
    initTypingRole(id);
    initTiltCards();
    initRevealAndSpy();
    loadGitHubRepos(c.githubUsername);
  }

  /* ---------- Render Filterable Projects Grid ---------- */
  function renderProjectsGrid() {
    const grid = document.getElementById('projects-grid');
    if (!grid || !PORTFOLIO) return;

    const list = PORTFOLIO.projects.filter((p) => {
      const domMatch = activeDomain === 'All' || p.domain === activeDomain;
      const q = searchQuery;
      const textMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.domain.toLowerCase().includes(q) ||
        p.problem.toLowerCase().includes(q) ||
        p.solution.toLowerCase().includes(q) ||
        (p.stack || []).some((s) => s.toLowerCase().includes(q));
      return domMatch && textMatch;
    });

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><p>No projects match your current filter.</p></div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (p, idx) => `
        <article class="project-card tilt-card" data-tilt="true">
          <div>
            ${p.githubUrl
            ? `<a href="${esc(p.githubUrl)}" target="_blank" rel="noopener noreferrer" class="project-preview" aria-label="Open ${esc(p.title)} on GitHub">${buildProjectPreview(p)}</a>`
            : `<div class="project-preview">${buildProjectPreview(p)}</div>`
          }
            <div style="padding:0.9rem 0.2rem 0">
              <div class="project-meta">
                <span class="domain-tag">${esc(p.domain)}</span>
                <span class="project-index">#0${idx + 1}</span>
              </div>
              <h3 class="project-title">${p.githubUrl
            ? `<a href="${esc(p.githubUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.title)} &nearr;</a>`
            : esc(p.title)
          }</h3>
              <p class="project-desc"><strong>Problem:</strong> ${esc(p.problem)}</p>
              <p class="project-desc"><strong>Solution:</strong> ${esc(p.solution)}</p>
            </div>
          </div>

          <div class="project-footer">
            <div class="chip-row">
              ${(p.stack || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}
            </div>
            <div class="project-actions">
              ${p.liveDemoUrl ? `<a class="btn btn-primary btn-sm" href="${esc(p.liveDemoUrl)}" target="_blank" rel="noopener noreferrer">Live Demo</a>` : ''}
              ${p.githubUrl ? `<a class="btn btn-outline btn-sm" href="${esc(p.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
              <button type="button" class="btn btn-ghost btn-sm" data-open-project="${esc(p.id)}">Case Study</button>
            </div>
          </div>
        </article>`
      )
      .join('');

    grid.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const project = PORTFOLIO.projects.find((p) => p.id === btn.getAttribute('data-open-project'));
        if (project) openCaseStudy(project);
      });
    });

    initTiltCards(grid);
  }

  /* ---------- Accessible Focus-Trapped Case-Study Modal ---------- */
  function openCaseStudy(p) {
    const modal = document.getElementById('case-study-modal');
    const meta = document.getElementById('modal-meta');
    const body = document.getElementById('modal-body');
    if (!modal || !body) return;

    lastFocusedEl = document.activeElement;
    meta.innerHTML = `<span class="domain-tag">${esc(p.domain)}</span><span class="period-pill">Case Study</span>`;

    body.innerHTML = `
      <div>
        <h2 id="modal-title" class="modal-title">${esc(p.title)}</h2>
        <div class="chip-row" style="margin-top:0.7rem">
          ${(p.stack || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}
        </div>
      </div>

      <div class="capstone-two-col">
        <div class="info-panel">
          <div class="info-label">Business Problem</div>
          <p>${esc(p.problem)}</p>
        </div>
        <div class="info-panel accent">
          <div class="info-label">Solution Overview</div>
          <p>${esc(p.solution)}</p>
        </div>
      </div>

      ${p.features && p.features.length
        ? `<div>
              <div class="info-label">Key Features</div>
              <ul class="clean-list" style="margin-top:0.4rem">
                ${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}
              </ul>
            </div>`
        : ''
      }

      <div class="capstone-two-col">
        <div class="info-panel warn">
          <div class="info-label">Evaluation</div>
          <p>${esc(p.evaluation)}</p>
        </div>
        <div class="info-panel">
          <div class="info-label">Individual Contribution</div>
          <p>${esc(p.contribution)}</p>
        </div>
      </div>

      <div class="info-panel danger">
        <div class="info-label">Limitations</div>
        <p>${esc(p.limitations)}</p>
      </div>

      ${p.codeSnippet
        ? `<div class="code-block">
              <div class="code-block-label">${esc(p.codeSnippetLabel || 'Illustrative Pattern')}</div>
              <pre><code>${esc(p.codeSnippet)}</code></pre>
            </div>`
        : ''
      }

      <div style="display:flex;flex-wrap:wrap;gap:0.65rem">
        ${p.liveDemoUrl ? `<a class="btn btn-primary btn-sm" href="${esc(p.liveDemoUrl)}" target="_blank" rel="noopener noreferrer">Live Demo</a>` : ''}
        ${p.githubUrl ? `<a class="btn btn-outline btn-sm" href="${esc(p.githubUrl)}" target="_blank" rel="noopener noreferrer">View GitHub &nearr;</a>` : ''}
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('modal-close').focus();
  }

  function openCertDetails(cert) {
    const modal = document.getElementById('case-study-modal');
    const meta = document.getElementById('modal-meta');
    const body = document.getElementById('modal-body');
    if (!modal || !body) return;

    lastFocusedEl = document.activeElement;
    meta.innerHTML = `<span class="domain-tag">${esc(cert.issuer)}</span><span class="period-pill">${esc(cert.year || 'Coursework')}</span>`;
    body.innerHTML = `
      <div class="cert-view-card">
        <span class="cert-view-eyebrow">${esc(cert.issuer)} · Coursework Record</span>
        <div class="cert-view-divider" aria-hidden="true"></div>
        <p class="cert-view-name">${esc(PORTFOLIO?.identity?.fullName || '')}</p>
        <h2 id="modal-title" class="cert-view-title">${esc(cert.title)}</h2>
        <div class="cert-view-meta">
          ${cert.courseCode ? `<span class="chip">${esc(cert.courseCode)}</span>` : ''}
          ${cert.year ? `<span class="chip">Session: ${esc(cert.year)}</span>` : ''}
          <span class="chip">${esc(cert.issuer)}</span>
        </div>
        <p class="cert-view-note">${esc(cert.detailsNote || '')}</p>
      </div>
    `;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('modal-close').focus();
  }

  function closeCaseStudy() {
    const modal = document.getElementById('case-study-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function bindModalEvents() {
    const modal = document.getElementById('case-study-modal');
    const closeBtn = document.getElementById('modal-close');
    if (!modal || !closeBtn) return;

    closeBtn.addEventListener('click', closeCaseStudy);
    modal.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeCaseStudy);
    });

    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') {
        closeCaseStudy();
        return;
      }
      if (e.key === 'Tab') {
        const focusable = modal.querySelectorAll(
          'button:not([disabled]), [href], input, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Optional Live GitHub Repos (silent fail) ---------- */
  async function loadGitHubRepos(username) {
    const slot = document.getElementById('github-repos-slot');
    if (!slot || !username) return;
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=4`);
      if (!res.ok) return;
      const repos = await res.json();
      if (!Array.isArray(repos)) return;
      const clean = repos.filter((r) => !r.fork).slice(0, 4);
      if (!clean.length) return;

      slot.innerHTML = `
        <div class="gh-repos-wrap">
          <div class="gh-repos-head">
            <h3>Latest Public GitHub Repositories</h3>
            <a href="https://github.com/${encodeURIComponent(username)}" target="_blank" rel="noopener noreferrer">@${esc(username)} &nearr;</a>
          </div>
          <div class="gh-repos-grid">
            ${clean
          .map(
            (r) => `
                <a class="gh-repo-card" href="${esc(r.html_url)}" target="_blank" rel="noopener noreferrer">
                  <div>
                    <div class="gh-repo-name">${esc(r.name)}</div>
                    <p class="gh-repo-desc">${esc(r.description || 'Public GitHub repository.')}</p>
                  </div>
                  <div class="gh-repo-meta">
                    <span>${esc(r.language || 'Code')}</span>
                    <span>&#9733; ${Number(r.stargazers_count) || 0}</span>
                  </div>
                </a>`
          )
          .join('')}
          </div>
        </div>
      `;
      slot.hidden = false;
    } catch (e) {
      // Silently ignore network/rate-limit errors
    }
  }

  /* ---------- Contact Form (Formspree optional + mailto fallback) ---------- */
  function bindContactForm(contact) {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');
    if (!form || !status) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();

      status.hidden = false;
      if (!name || !email || !message) {
        status.className = 'form-status error';
        status.textContent = 'Please complete all required fields.';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.className = 'form-status error';
        status.textContent = 'Please enter a valid email address.';
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const origLabel = submitBtn ? submitBtn.textContent : 'Send Message';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }
      status.className = 'form-status';
      status.textContent = 'Sending your message…';

      const endpoint = contact.formspreeEndpoint || contact.formSubmitEndpoint;
      if (endpoint) {
        try {
          const isFormSubmit = endpoint.includes('formsubmit.co');
          const payload = isFormSubmit
            ? {
                name,
                email,
                message,
                _subject: `New Portfolio Message from ${name}`,
                _replyto: email,
                _captcha: 'false',
                _template: 'table',
              }
            : { name, email, message };

          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.success !== 'false' && data.success !== false) {
            status.className = 'form-status success';
            status.textContent = 'Message sent directly to my inbox. Thank you!';
            showToast('Message sent!');
            form.reset();
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = origLabel;
            }
            return;
          }
          if (typeof data.message === 'string' && data.message.toLowerCase().includes('activation')) {
            status.className = 'form-status success';
            status.textContent = 'First-time setup: please click the activation link sent to chandukumarchinta@gmail.com to enable direct emails.';
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = origLabel;
            }
            return;
          }
        } catch (err) {
          // Fall through gracefully to mailto
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = origLabel;
      }
      const subject = encodeURIComponent(`Portfolio message from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
      status.className = 'form-status success';
      status.textContent = 'Opening your email app with your message ready to send.';
    });
  }

  /* ---------- Render Footer (12. Footer) ---------- */
  function renderFooter(data) {
    const footer = document.getElementById('site-footer');
    const year = new Date().getFullYear();
    const c = data.contact;
    footer.innerHTML = `
      <div class="container footer-inner">
        <div>
          <p>&copy; ${year} ${esc(data.identity.fullName)}</p>
          <p style="margin-top:0.2rem;font-size:0.68rem">Last updated: ${esc(data.meta.lastUpdated || '')} &middot; ${esc(data.identity.locationShort || '')}</p>
        </div>
        <div class="footer-socials">
          ${c.github ? `<a class="btn btn-outline btn-sm" href="${esc(c.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
          ${c.linkedin ? `<a class="btn btn-outline btn-sm" href="${esc(c.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ''}
          ${c.email ? `<a class="btn btn-outline btn-sm" href="mailto:${esc(c.email)}">Email</a>` : ''}
        </div>
      </div>
    `;
  }

  /* ---------- Vanilla JS 3D Card Tilt + Dynamic Chromatic Hue ---------- */
  function initTiltCards(scope) {
    if (REDUCED_MOTION) return;
    const cards = (scope || document).querySelectorAll('[data-tilt="true"]:not([data-tilt-bound])');
    cards.forEach((card) => {
      card.setAttribute('data-tilt-bound', '1');
      const maxTilt = card.classList.contains('hero-photo-card') ? 10 : 7;

      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * (maxTilt * 2);
        const rotX = (0.5 - y) * (maxTilt * 2);
        // Cycle cleanly across Emerald (155) -> Cyan (190) -> Electric Blue (220) -> Violet (265)
        const hue = Math.round(155 + x * 110 + y * 15);
        card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(4px)`;
        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        card.style.setProperty('--card-hue', String(hue));
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });

    /* Subtle magnetic pull on primary buttons & social icons */
    const mags = (scope || document).querySelectorAll('.btn-primary, .social-circle');
    mags.forEach((el) => {
      if (el.hasAttribute('data-mag-bound')) return;
      el.setAttribute('data-mag-bound', '1');
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ---------- Magnetic 3D Grid Ripple / Cyber Wave Engine ---------- */
  function initInteractiveFX() {
    if (REDUCED_MOTION) return;
    const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const aura = document.getElementById('cursor-aura');
    const dot = document.getElementById('cursor-dot');
    const canvas = document.getElementById('fx-canvas');

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currX = targetX;
    let currY = targetY;
    let pointerActive = false;
    let mouseSpeed = 0;
    let lastX = targetX;
    let lastY = targetY;
    const waves = []; // Click-triggered propagating 3D cyber shockwaves

    const mapPaletteHue = (t) => {
      // Smoothly map 0..1 across Emerald (156) -> Cyan (188) -> Electric Blue (217) -> Violet (262)
      const stops = [156, 188, 217, 262];
      const pos = Math.max(0, Math.min(1, t)) * (stops.length - 1);
      const idx = Math.min(stops.length - 2, Math.floor(pos));
      const frac = pos - idx;
      return stops[idx] + (stops[idx + 1] - stops[idx]) * frac;
    };

    if (!isCoarse) {
      window.addEventListener('pointermove', (e) => {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        mouseSpeed = Math.min(40, Math.hypot(dx, dy));
        lastX = targetX = e.clientX;
        lastY = targetY = e.clientY;
        pointerActive = true;

        const cursorHue = Math.round(mapPaletteHue(e.clientX / Math.max(1, window.innerWidth)));
        document.documentElement.style.setProperty('--cursor-hue', String(cursorHue));

        if (aura) aura.classList.add('active');
        if (dot) {
          dot.classList.add('active');
          const overInteractive = !!e.target.closest('a, button, input, textarea, [data-tilt]');
          dot.classList.toggle('hovering', overInteractive);
        }
      }, { passive: true });

      document.addEventListener('mouseleave', () => {
        if (aura) aura.classList.remove('active');
        if (dot) dot.classList.remove('active');
        pointerActive = false;
      });
    }

    // Trigger 3D cyber wave shockwave ONLY on empty background clicks (NOT combined with buttons)
    window.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, .btn, .filter-pill, .icon-btn, .social-circle, .nav-links a, .mobile-menu a, .back-to-top')) {
        return;
      }
      const clickHue = Math.round(mapPaletteHue(e.clientX / Math.max(1, window.innerWidth)));
      waves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        speed: 9.5,
        maxRadius: Math.hypot(window.innerWidth, window.innerHeight) * 0.65,
        hue: clickHue,
      });
      if (waves.length > 4) waves.shift();

      if (!isCoarse) {
        const ripple = document.createElement('div');
        ripple.className = 'click-ripple';
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        ripple.style.setProperty('--ripple-hue', String(clickHue));
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 680);
      }
    }, { passive: true });

    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let gridSpacing = 44;
    let offsetX = 0;
    let offsetY = 0;
    let gridPoints = [];

    function buildGrid() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      gridSpacing = width < 640 ? 48 : 42;
      cols = Math.ceil(width / gridSpacing) + 2;
      rows = Math.ceil(height / gridSpacing) + 2;
      offsetX = ((width - (cols - 1) * gridSpacing) / 2);
      offsetY = ((height - (rows - 1) * gridSpacing) / 2);
      gridPoints = new Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = offsetX + c * gridSpacing;
          const by = offsetY + r * gridSpacing;
          gridPoints[r * cols + c] = { bx, by, x: bx, y: by, energy: 0, hue: 217 };
        }
      }
    }

    buildGrid();
    window.addEventListener('resize', buildGrid, { passive: true });

    let time = 0;
    function frame() {
      time += 0.025;
      mouseSpeed *= 0.92;
      currX += (targetX - currX) * 0.16;
      currY += (targetY - currY) * 0.16;

      if (!isCoarse) {
        if (aura) aura.style.transform = `translate3d(${currX - 240}px, ${currY - 240}px, 0)`;
        if (dot) {
          const offset = dot.classList.contains('hovering') ? 11 : 5;
          dot.style.transform = `translate3d(${targetX - offset}px, ${targetY - offset}px, 0)`;
        }
      }

      // Advance active click shockwaves
      for (let w = waves.length - 1; w >= 0; w--) {
        waves[w].radius += waves[w].speed;
        if (waves[w].radius > waves[w].maxRadius) {
          waves.splice(w, 1);
        }
      }

      const isLight = getTheme() === 'light';
      const fieldRadius = width < 640 ? 150 : 230;
      ctx.clearRect(0, 0, width, height);

      // Compute warped 3D cyber wave positions & chromatic energy per grid node
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const pt = gridPoints[r * cols + c];
          let dxTotal = 0;
          let dyTotal = 0;
          let energy = 0;
          let hueAcc = mapPaletteHue((pt.bx / Math.max(1, width)) * 0.8 + Math.sin(time * 0.5 + r * 0.12) * 0.1 + 0.1);

          // Gentle ambient breathing cyber wave across the lattice
          const ambientWave = Math.sin(c * 0.35 + time * 1.15) * Math.cos(r * 0.35 - time * 0.9);
          dyTotal += ambientWave * 2.2;

          // Magnetic cursor warp & ripple depression
          if (pointerActive && !isCoarse) {
            const dx = pt.bx - currX;
            const dy = pt.by - currY;
            const dist = Math.hypot(dx, dy);
            if (dist < fieldRadius && dist > 0.1) {
              const norm = 1 - dist / fieldRadius;
              const smooth = norm * norm;
              const push = smooth * (20 + mouseSpeed * 0.55);
              const waveMod = Math.sin(dist * 0.065 - time * 5.2) * smooth * 9;
              dxTotal += (dx / dist) * (push + waveMod);
              dyTotal += (dy / dist) * (push + waveMod) - smooth * 7;
              energy = Math.max(energy, smooth);
              hueAcc = mapPaletteHue(((pt.bx + pt.by) / Math.max(1, width + height)) * 0.9 + Math.sin(dist * 0.02 - time * 2) * 0.15 + 0.08);
            }
          }

          // Click shockwave ripples
          for (let w = 0; w < waves.length; w++) {
            const wave = waves[w];
            const dx = pt.bx - wave.x;
            const dy = pt.by - wave.y;
            const dist = Math.hypot(dx, dy);
            const ringDist = Math.abs(dist - wave.radius);
            if (ringDist < 72 && dist > 0.1) {
              const life = 1 - wave.radius / wave.maxRadius;
              const ringFactor = (1 - ringDist / 72) * life;
              const push = Math.sin((1 - ringDist / 72) * Math.PI) * 18 * life;
              dxTotal += (dx / dist) * push;
              dyTotal += (dy / dist) * push;
              energy = Math.max(energy, ringFactor * 1.15);
              hueAcc = wave.hue + ringFactor * 28;
            }
          }

          pt.x = pt.bx + dxTotal;
          pt.y = pt.by + dyTotal;
          pt.energy = Math.min(1, energy);
          pt.hue = hueAcc;
        }
      }

      // Draw glowing cyber mesh lines ONLY where the grid has wave energy
      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const pt = gridPoints[r * cols + c];
          if (pt.energy > 0.06) {
            if (c + 1 < cols) {
              const right = gridPoints[r * cols + c + 1];
              const alpha = Math.min(0.6, ((pt.energy + right.energy) / 2) * (isLight ? 0.42 : 0.62));
              ctx.beginPath();
              ctx.moveTo(pt.x, pt.y);
              ctx.lineTo(right.x, right.y);
              ctx.strokeStyle = `hsla(${pt.hue}, 95%, ${isLight ? 46 : 62}%, ${alpha})`;
              ctx.stroke();
            }
            if (r + 1 < rows) {
              const down = gridPoints[(r + 1) * cols + c];
              const alpha = Math.min(0.6, ((pt.energy + down.energy) / 2) * (isLight ? 0.42 : 0.62));
              ctx.beginPath();
              ctx.moveTo(pt.x, pt.y);
              ctx.lineTo(down.x, down.y);
              ctx.strokeStyle = `hsla(${pt.hue}, 95%, ${isLight ? 46 : 62}%, ${alpha})`;
              ctx.stroke();
            }
          }
        }
      }

      // Draw geometric grid nodes (crisp dots -> glowing diamonds/beacons on ripple)
      for (let i = 0; i < gridPoints.length; i++) {
        const pt = gridPoints[i];
        const e = pt.energy;
        if (e > 0.14) {
          const size = 1.6 + e * 3.1;
          ctx.fillStyle = `hsla(${pt.hue}, 96%, ${isLight ? 45 : 66}%, ${isLight ? 0.35 + e * 0.55 : 0.4 + e * 0.6})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
          ctx.fill();

          if (e > 0.55) {
            ctx.strokeStyle = `hsla(${pt.hue}, 98%, ${isLight ? 45 : 72}%, ${(e - 0.45) * 0.7})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pt.x - size * 1.9, pt.y);
            ctx.lineTo(pt.x + size * 1.9, pt.y);
            ctx.moveTo(pt.x, pt.y - size * 1.9);
            ctx.lineTo(pt.x, pt.y + size * 1.9);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = isLight ? 'rgba(37, 99, 235, 0.18)' : 'rgba(148, 163, 184, 0.2)';
          ctx.fillRect(pt.x - 0.9, pt.y - 0.9, 1.8, 1.8);
        }
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  /* ---------- Subtle Hero Role Typing/Rotation ---------- */
  function initTypingRole(identity) {
    const el = document.getElementById('hero-role-text');
    const roles = identity.rotatingRoles;
    if (!el || REDUCED_MOTION || !Array.isArray(roles) || roles.length < 2) return;

    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    clearTimeout(roleTimer);
    function tick() {
      const word = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = word.slice(0, charIdx);
        if (charIdx === word.length) {
          deleting = true;
          roleTimer = setTimeout(tick, 2200);
          return;
        }
        roleTimer = setTimeout(tick, 55);
      } else {
        charIdx--;
        el.textContent = word.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          roleTimer = setTimeout(tick, 320);
          return;
        }
        roleTimer = setTimeout(tick, 28);
      }
    }
    roleTimer = setTimeout(tick, 2600);
  }

  /* ---------- Scroll Reveal, Stagger Cards, Active Nav & Back-to-Top ---------- */
  function initRevealAndSpy() {
    const reveals = document.querySelectorAll('.reveal');
    const staggerTargets = document.querySelectorAll(
      '.projects-grid .tilt-card, .about-grid .tilt-card, .skills-grid .tilt-card, .timeline-grid .tilt-card, .edu-grid .tilt-card, .certs-grid .tilt-card'
    );
    staggerTargets.forEach((el, i) => {
      el.classList.add('stagger-item');
      el.style.setProperty('--stagger', `${(i % 4) * 70}ms`);
    });

    if ('IntersectionObserver' in window && !REDUCED_MOTION) {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              revObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      reveals.forEach((el) => revObs.observe(el));
      staggerTargets.forEach((el) => revObs.observe(el));

      const navObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              document.querySelectorAll('[data-nav]').forEach((a) => {
                a.classList.toggle('active', a.getAttribute('data-nav') === id);
              });
            }
          });
        },
        { rootMargin: '-30% 0px -55% 0px', threshold: 0.05 }
      );
      document.querySelectorAll('main section[id]').forEach((sec) => navObs.observe(sec));
    } else {
      reveals.forEach((el) => el.classList.add('visible'));
      staggerTargets.forEach((el) => el.classList.add('visible'));
    }

    const backTop = document.getElementById('back-to-top');
    const progress = document.getElementById('scroll-progress');
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (progress) progress.style.width = `${Math.min(100, (y / max) * 100)}%`;
        if (backTop) backTop.hidden = y < 420;
      },
      { passive: true }
    );
    if (backTop) {
      backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  }

  /* ---------- Friendly JSON Load Error ---------- */
  function showLoadError() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="error-box" role="alert">
        <h1>Could not load portfolio data</h1>
        <p>This site reads its content from <code>data/portfolio.json</code> using <code>fetch()</code>, so it must be served over HTTP (not opened via double-click).</p>
        <p>Run <code>python -m http.server 8000</code> inside the project folder and open <code>http://localhost:8000</code>.</p>
      </div>
    `;
  }

  /* ---------- Standalone Button Click Animation: Liquid Curtain Split ---------- */
  function initButtonClickFX() {
    if (REDUCED_MOTION) return;
    const selector = 'button, .btn, .filter-pill, .icon-btn, .social-circle, .nav-links a, .mobile-menu a, .back-to-top';

    document.addEventListener('pointerdown', (e) => {
      const target = e.target.closest(selector);
      if (!target || target.disabled || target.classList.contains('dl-btn')) return;

      // Crisp elastic pop
      target.classList.remove('btn-curtain-pop');
      void target.offsetWidth;
      target.classList.add('btn-curtain-pop');
      setTimeout(() => target.classList.remove('btn-curtain-pop'), 440);

      // Left & right glowing liquid curtain halves + luminous center seam
      const left = document.createElement('span');
      left.className = 'btn-curtain-left';
      const right = document.createElement('span');
      right.className = 'btn-curtain-right';
      const seam = document.createElement('span');
      seam.className = 'btn-curtain-seam';

      target.appendChild(left);
      target.appendChild(right);
      target.appendChild(seam);

      setTimeout(() => {
        left.remove();
        right.remove();
        seam.remove();
      }, 520);
    }, { passive: true });
  }

  /* ---------- Bootstrap ---------- */
  async function init() {
    bindModalEvents();
    initButtonClickFX();
    try {
      const res = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      PORTFOLIO = await res.json();

      if (PORTFOLIO.meta?.title) document.title = PORTFOLIO.meta.title;
      renderHeader(PORTFOLIO);
      renderMain(PORTFOLIO);
      renderFooter(PORTFOLIO);
      initInteractiveFX();
    } catch (err) {
      showLoadError();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
