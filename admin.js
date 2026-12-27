(() => {
  const $ = id => document.getElementById(id);
  const login = $('login'), editor = $('editor'), status = $('status'), logout = $('logout');
  const saveToast = $('save-toast');
  let saveToastTimer;
  let content;
  const say = (message, error = false) => { status.textContent = message; status.className = error ? 'status error' : 'status'; };
  const showSavedToast = () => {
    saveToast.classList.add('show');
    clearTimeout(saveToastTimer);
    saveToastTimer = setTimeout(() => saveToast.classList.remove('show'), 3200);
  };
  const request = async (url, options = {}) => {
    const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...options.headers } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
    return data;
  };
  const schemas = {
    skills: ['category', 'title', 'itemsText'],
    projects: ['title', 'category', 'githubUrl', 'liveUrl', 'highlightsText', 'technologiesText'],
    experience: ['role', 'company', 'location', 'period', 'description'],
    education: ['degree', 'institution', 'details'],
    certifications: ['name', 'issuer', 'date', 'description', 'url', 'coursesText']
  };
  function updateStats() {
    $('skill-count').textContent = content.skills.length;
    $('project-count').textContent = content.projects.length;
    $('experience-count').textContent = content.experience.length;
    $('cert-count').textContent = content.certifications.length;
  }
  function openEditor() {
    return request('/api/portfolio').then(data => {
      content = data; login.classList.add('hidden'); editor.classList.remove('hidden'); logout.classList.remove('hidden');
      const profile = content.profile || {}, form = $('editor');
      updateStats();
      $('name-value').textContent = profile.name || '';
      $('photo-file-name').textContent = 'No file selected';
      for (const key of ['title', 'summary', 'email', 'github', 'linkedin']) form.elements[key].value = profile[key] || '';
      form.elements.typedSubtitle.value = content.typedSubtitle || '';
      Object.keys(schemas).forEach(draw); say('Loaded your saved portfolio content.');
    });
  }
  login.addEventListener('submit', async event => {
    event.preventDefault(); say('Signing in…'); const values = Object.fromEntries(new FormData(login));
    try { await request('/api/admin/login', { method: 'POST', body: JSON.stringify(values) }); await openEditor(); } catch (error) { say(error.message, true); }
  });
  logout.addEventListener('click', async () => { await request('/api/admin/logout', { method: 'POST', body: '{}' }).catch(() => {}); location.reload(); });
  $('choose-photo').addEventListener('click', () => $('photo-input').click());
  $('photo-input').addEventListener('change', event => {
    const file = event.target.files[0];
    $('photo-file-name').textContent = file ? file.name : 'No file selected';
  });
  document.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => {
    const kind = button.dataset.add;
    content[kind].push({}); draw(kind); updateStats();
    const card = $(`${kind}-list`).lastElementChild;
    say(`${({ skills: 'Skill group', projects: 'Project', experience: 'Role', education: 'Education entry', certifications: 'Credential' })[kind]} added. Fill in the details below.`);
    requestAnimationFrame(() => {
      card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card?.querySelector('input, textarea, select')?.focus({ preventScroll: true });
    });
  }));

  function fieldValue(kind, item, key) {
    if (key === 'itemsText') return (item.items || []).join('\n');
    if (key === 'technologiesText') return (item.technologies || []).join('\n');
    if (key === 'highlightsText') return (item.highlights || []).join('\n');
    if (key === 'coursesText') return (item.courses || []).map(course => `${course.name || ''} | ${course.url || ''}`).join('\n');
    return item[key] || '';
  }
  function updateItem(item, key, value) {
    if (key === 'itemsText') item.items = value.split('\n').map(line => line.trim()).filter(Boolean);
    else if (key === 'technologiesText') item.technologies = value.split('\n').map(line => line.trim()).filter(Boolean);
    else if (key === 'highlightsText') item.highlights = value.split('\n').map(line => line.trim()).filter(Boolean);
    else if (key === 'coursesText') item.courses = value.split('\n').map(line => {
      const [name, ...urlParts] = line.split('|'); return { name: name.trim(), url: urlParts.join('|').trim() };
    }).filter(course => course.name || course.url);
    else item[key] = value;
  }
  function draw(kind) {
    const list = $(`${kind}-list`); list.replaceChildren();
    (content[kind] || []).forEach((item, index) => {
      const card = document.createElement('div'); card.className = 'entry';
      const heading = document.createElement('div'); heading.className = 'entry-head';
      const title = document.createElement('strong'); title.textContent = `${({ skills: 'Skill group', projects: 'Project', experience: 'Role', education: 'Education entry', certifications: 'Credential' })[kind]} ${index + 1}`;
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'remove-entry'; remove.textContent = 'Remove';
      remove.addEventListener('click', () => { content[kind].splice(index, 1); draw(kind); updateStats(); }); heading.append(title, remove); card.append(heading);
      const fields = document.createElement('div'); fields.className = 'entry-fields';
      for (const key of schemas[kind]) {
        const label = document.createElement('label'); label.textContent = ({ itemsText: 'Skills (one per line)', technologiesText: 'Technologies (one per line)', highlightsText: 'Project details (one per line)', coursesText: 'Course links (one per line: name | URL)' })[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase());
        let input;
        if (['description', 'itemsText', 'technologiesText', 'highlightsText', 'coursesText'].includes(key)) { input = document.createElement('textarea'); input.rows = key === 'description' || key === 'highlightsText' ? 4 : 3; }
        else if (kind === 'skills' && key === 'category') {
          input = document.createElement('select');
          for (const [value, text] of [['backend', 'Backend & AI'], ['database', 'Database & Security'], ['tools', 'Frontend & Tools']]) { const option = document.createElement('option'); option.value = value; option.textContent = text; input.append(option); }
        } else { input = document.createElement('input'); if (key.toLowerCase().includes('url')) input.type = 'url'; }
        input.value = fieldValue(kind, item, key); input.addEventListener('input', () => updateItem(item, key, input.value)); label.append(input);
        if (['description', 'itemsText', 'technologiesText', 'highlightsText', 'coursesText'].includes(key)) label.classList.add('field-wide');
        fields.append(label);
      }
      card.append(fields);
      list.append(card);
    });
  }

  editor.addEventListener('submit', async event => {
    event.preventDefault(); const button = $('save'); button.disabled = true; say('Saving portfolio…');
    try {
      const form = $('editor'); content.profile ||= {};
      for (const key of ['title', 'summary', 'email', 'github', 'linkedin']) content.profile[key] = form.elements[key].value.trim();
      delete content.profile.phone;
      content.typedSubtitle = form.elements.typedSubtitle.value.trim();
      const photo = form.elements.photo.files[0];
      if (photo) {
        if (photo.size > 3 * 1024 * 1024) throw new Error('Image must be 3 MB or smaller for Vercel upload.');
        const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1]); reader.onerror = () => reject(new Error('Could not read image.')); reader.readAsDataURL(photo); });
        const uploaded = await request('/api/admin/upload', { method: 'POST', body: JSON.stringify({ name: photo.name, type: photo.type, data }) }); content.profile.photoUrl = uploaded.url;
      }
      await request('/api/admin/portfolio', { method: 'PUT', body: JSON.stringify(content) }); updateStats(); say('Saved. Your public portfolio now shows these changes.'); showSavedToast();
    } catch (error) { say(error.message, true); } finally { button.disabled = false; }
  });
  request('/api/admin/session').then(session => session.authenticated ? openEditor() : say('Sign in with the admin credentials configured in .env.')).catch(error => say(error.message, true));
})();
