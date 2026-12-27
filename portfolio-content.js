(() => {
  const esc = value => String(value || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const safeUrl = value => { try { const url = new URL(value, location.origin); return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : ''; } catch { return ''; } };
  const link = (url, label, classes) => safeUrl(url) ? `<a href="${esc(safeUrl(url))}" target="_blank" rel="noreferrer" class="${classes}">${label}</a>` : '';
  const defaultSubtitle = 'Building robust APIs, microservices, & backend architectures.';
  const subtitle = document.getElementById('typed-subtitle');
  let subtitleTimer;
  let activeSubtitle = '';
  const typeSubtitle = value => {
    if (!subtitle) return;
    const text = String(value || defaultSubtitle);
    if (text === activeSubtitle) return;
    clearInterval(subtitleTimer);
    activeSubtitle = text;
    subtitle.textContent = '';
    let index = 0;
    subtitleTimer = setInterval(() => {
      subtitle.textContent += text[index++];
      if (index >= text.length) clearInterval(subtitleTimer);
    }, 38);
  };
  typeSubtitle(defaultSubtitle);
  fetch('/api/portfolio', { cache: 'no-store' }).then(response => { if (!response.ok) throw new Error('Could not load portfolio content'); return response.json(); }).then(content => {
    const profile = content.profile || {};
    for (const key of ['name', 'title', 'summary', 'photoUrl']) {
      if (!profile[key]) continue;
      document.querySelectorAll(`[data-portfolio="${key}"]`).forEach(el => {
        if (el instanceof HTMLImageElement) {
          const source = safeUrl(profile[key]);
          if (key === 'photoUrl') {
            if (profile.name) el.alt = profile.name;
            if (!source || source === el.currentSrc) return;
            const replacement = new Image();
            replacement.fetchPriority = 'high';
            replacement.decoding = 'async';
            replacement.onload = () => { el.src = source; };
            replacement.src = source;
          } else if (source) el.src = source;
        }
        else el.textContent = profile[key];
      });
    }
    if (profile.title && profile.name) document.title = `${profile.name} | ${profile.title}`;
    const ogTitle = document.querySelector('meta[property="og:title"]'); if (ogTitle && profile.title && profile.name) ogTitle.content = `${profile.name} | ${profile.title}`;
    const ogDescription = document.querySelector('meta[property="og:description"]'); if (ogDescription && profile.summary) ogDescription.content = profile.summary;
    typeSubtitle(content.typedSubtitle || defaultSubtitle);
    for (const key of ['email', 'github', 'linkedin']) {
      const href = key === 'email'
        ? (profile.email ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}` : '')
        : safeUrl(profile[key]);
      if (href) document.querySelectorAll(`[data-portfolio-link="${key}"]`).forEach(el => el.href = href);
    }
    if (profile.email) document.querySelectorAll('[data-portfolio="contactEmail"]').forEach(el => el.textContent = profile.email);

    const skills = document.getElementById('skills-grid');
    if (skills && Array.isArray(content.skills)) skills.innerHTML = content.skills.map(item => `<div class="skill-card glass-card p-6 rounded-2xl" data-category="${esc(item.category)}"><div class="flex items-center gap-3 text-teal-400 mb-4"><i class="fa-solid ${esc(item.icon || 'fa-code')} text-xl"></i><h3 class="font-semibold text-lg text-neutral-100">${esc(item.title)}</h3></div><div class="flex flex-wrap gap-2">${(item.items || []).map(skill => `<span class="bg-neutral-800/80 text-neutral-300 text-xs font-mono px-3 py-1.5 rounded-lg border border-neutral-700/50">${esc(skill)}</span>`).join('')}</div></div>`).join('');

    const projects = document.getElementById('projects-list');
    if (projects && Array.isArray(content.projects)) projects.innerHTML = content.projects.map(item => `<article class="glass-card p-6 rounded-2xl flex flex-col justify-between"><div><div class="flex justify-between items-center gap-3 mb-4"><span class="text-teal-400 font-mono text-xs px-2.5 py-1 bg-teal-950/60 rounded-md border border-teal-800/40">${esc(item.category)}</span><div class="flex items-center gap-3">${item.githubUrl ? link(item.githubUrl, '<i class="fa-brands fa-github text-base"></i>', 'text-neutral-400 hover:text-teal-400 transition') : ''}${item.liveUrl ? link(item.liveUrl, '<span>Live App</span> <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>', 'text-teal-400 hover:text-teal-300 transition flex items-center gap-1 font-mono text-xs') : ''}</div></div><h3 class="text-xl font-bold text-neutral-100 mb-3">${esc(item.title)}</h3><ul class="text-neutral-400 text-sm leading-relaxed mb-6 space-y-2">${(item.highlights || []).map(line => `<li class="flex items-start gap-2"><i class="fa-solid fa-angle-right text-teal-400 mt-1"></i><span>${esc(line)}</span></li>`).join('')}</ul></div><div class="flex flex-wrap gap-2 font-mono text-xs text-teal-400 pt-4 border-t border-neutral-800/60">${(item.technologies || []).map(technology => `<span>${esc(technology)}</span>`).join(' • ')}</div></article>`).join('');

    const experience = document.getElementById('experience-list');
    if (experience && Array.isArray(content.experience)) experience.innerHTML = content.experience.map(item => `<article class="glass-card p-8 rounded-2xl"><div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2"><h3 class="text-2xl font-bold text-neutral-100">${esc(item.role)}</h3><span class="font-mono text-xs text-teal-400 px-3 py-1 bg-teal-950/80 border border-teal-800/60 rounded-full">${esc(item.period)}</span></div><p class="text-neutral-400 font-medium mb-6">${esc([item.company, item.location].filter(Boolean).join(' • '))}</p><ul class="space-y-3 text-neutral-300 text-sm leading-relaxed">${String(item.description || '').split('\n').filter(Boolean).map(line => `<li class="flex items-start gap-3"><i class="fa-solid fa-check text-teal-400 mt-1"></i><span>${esc(line)}</span></li>`).join('')}</ul></article>`).join('');

    const education = document.getElementById('education-list');
    if (education && Array.isArray(content.education)) education.innerHTML = content.education.map(item => `<article class="glass-card p-6 rounded-2xl"><h3 class="font-bold text-neutral-100">${esc(item.degree)}</h3><p class="text-neutral-400 text-sm">${esc(item.institution)}</p><span class="text-xs text-teal-400 font-mono mt-2 block">${esc(item.details)}</span></article>`).join('');

    const certifications = document.getElementById('certifications-list');
    if (certifications && Array.isArray(content.certifications)) certifications.innerHTML = content.certifications.map(item => `<article class="glass-card p-6 rounded-2xl"><div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3"><div><h3 class="font-bold text-neutral-100 text-lg">${esc(item.name)}</h3><p class="text-neutral-400 text-sm mt-1">${esc(item.issuer)}</p></div><span class="text-xs text-teal-400 font-mono bg-teal-950/80 px-3 py-1 border border-teal-800/60 rounded-full whitespace-nowrap shrink-0 self-start">${esc(item.date)}</span></div><p class="text-neutral-400 text-xs leading-relaxed mb-4">${esc(item.description)}</p>${item.url ? link(item.url, 'Verify credential', 'text-xs text-teal-400 underline') : ''}${Array.isArray(item.courses) && item.courses.length ? `<div class="border-t border-neutral-800/80 pt-4 mt-4"><p class="text-xs font-mono text-neutral-400 mb-2">Completed Courses & Verification:</p><div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">${item.courses.map(course => link(course.url, `<span>${esc(course.name)}</span><i class="fa-solid fa-arrow-up-right-from-square text-[10px] text-neutral-500"></i>`, 'p-2 bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800 hover:border-teal-400/40 rounded-lg flex justify-between items-center transition group text-neutral-300 hover:text-teal-400')).join('')}</div></div>` : ''}</article>`).join('');
  }).catch(error => console.error(error));
})();
