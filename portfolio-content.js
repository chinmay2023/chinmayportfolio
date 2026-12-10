(() => {
  const cfg = window.PORTFOLIO_ADMIN_CONFIG || {};
  if (!window.supabase || !cfg.supabaseUrl || cfg.supabaseUrl.includes('YOUR_PROJECT') || !cfg.supabaseAnonKey || cfg.supabaseAnonKey.includes('YOUR_')) return;
  const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  const esc = value => String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const safeUrl = value => { try { const u = new URL(value); return ['https:','http:','mailto:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
  client.from('portfolio_content').select('content').eq('id',1).maybeSingle().then(({data}) => {
    const content = data?.content;
    if (!content) return;
    const p = content.profile || {};
    for (const key of ['name','title','summary','photoUrl']) {
      if (!p[key]) continue;
      document.querySelectorAll(`[data-portfolio="${key}"]`).forEach(el => {
        if (el instanceof HTMLImageElement) { el.src = safeUrl(p[key]) || el.src; if (key === 'photoUrl' && p.name) el.alt = p.name; }
        else el.textContent = p[key];
      });
    }
    for (const key of ['email','github','linkedin']) {
      const url = key === 'email' ? `mailto:${p.email || ''}` : safeUrl(p[key]);
      if (!url) continue;
      document.querySelectorAll(`[data-portfolio-link="${key}"]`).forEach(el => el.href = url);
    }
    if (p.email) document.querySelectorAll('[data-portfolio="contactEmail"]').forEach(el => el.textContent = p.email);
    if (p.phone) document.querySelectorAll('[data-portfolio="contactPhone"]').forEach(el => el.textContent = p.phone);
    if (Array.isArray(content.experience) && content.experience.length) {
      const root = document.getElementById('experience-list');
      root.innerHTML = content.experience.map(item => `<article class="glass-card p-8 rounded-2xl"><div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2"><h3 class="text-2xl font-bold text-slate-100">${esc(item.role)}</h3><span class="font-mono text-xs text-teal-400 px-3 py-1 bg-teal-950/80 border border-teal-800/60 rounded-full">${esc(item.period)}</span></div><p class="text-slate-400 font-medium mb-6">${esc([item.company,item.location].filter(Boolean).join(' • '))}</p><ul class="space-y-3 text-slate-300 text-sm leading-relaxed">${String(item.description||'').split('\n').filter(Boolean).map(line=>`<li class="flex items-start gap-3"><i class="fa-solid fa-check text-teal-400 mt-1"></i><span>${esc(line)}</span></li>`).join('')}</ul></article>`).join('');
    }
    if (Array.isArray(content.certifications) && content.certifications.length) {
      const root = document.getElementById('certifications-list');
      root.innerHTML = content.certifications.map(item => `<article class="glass-card p-6 rounded-2xl"><div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3"><div><h3 class="font-bold text-slate-100 text-lg">${esc(item.name)}</h3><p class="text-slate-400 text-sm mt-1">${esc(item.issuer)}</p></div><span class="text-xs text-teal-400 font-mono bg-teal-950/80 px-3 py-1 border border-teal-800/60 rounded-full">${esc(item.date)}</span></div><p class="text-slate-400 text-xs leading-relaxed mb-4">${esc(item.description)}</p>${safeUrl(item.url) ? `<a href="${esc(safeUrl(item.url))}" target="_blank" rel="noreferrer" class="text-xs text-teal-400 underline">Verify credential</a>` : ''}</article>`).join('');
    }
  }).catch(() => {});
})();
