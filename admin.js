(() => {
  const cfg = window.PORTFOLIO_ADMIN_CONFIG || {};
  const status = document.getElementById('status');
  const login = document.getElementById('login');
  const editor = document.getElementById('editor');
  const client = window.supabase?.createClient(cfg.supabaseUrl || '', cfg.supabaseAnonKey || '');
  const blank = () => ({
    profile:{name:'Chinmay Pendke',title:'Python Django & Backend Engineer',summary:'Python Django Developer with 7 months of full-time backend internship experience engineering scalable RESTful APIs, LLM integrations, and optimized PostgreSQL architectures. Specialized in cutting query latencies and enforcing zero-trust security with JWT and RBAC.',email:'pendkechinmay@gmail.com',phone:'+91-7774999781',github:'https://github.com/chinmay2023',linkedin:'https://www.linkedin.com/in/chinmay-pendke-a99701247/'},
    experience:[
      {role:'Full Stack Developer',company:'Wiriya Technology Pvt Ltd',location:'Pune, Maharashtra',period:'Sep 2026 – Present',description:'Engineered full-stack CRM features in PHP (Laravel) and React, building dynamic modules for lead management, customer reporting, invoicing, estimates, and quotations used in daily sales operations.\nIntegrated Meta Graph API and Webhooks for real-time Facebook and Instagram Lead Ads capture, with automated round-robin lead routing, duplicate filtering, and webhook delivery logs.\nArchitected a two-way WhatsApp Cloud API messaging module, enabling sales agents to send and receive customer conversations directly inside the CRM.\nImplemented granular Role-Based Access Control (RBAC), role-scoped lead visibility, and dynamic PDF generation templates for GST invoices, estimates, and quotations.\nBuilt biometric attendance synchronization workflows and maintained Git release branches across Linux and Windows production environments.'},
      {role:'Python Backend Developer Intern',company:'Tej Gyan Foundation (TGF)',location:'Pune, Maharashtra',period:'Jan 2025 – Aug 2025 (7 Months)',description:'Engineered 15+ production-ready REST API endpoints using Django REST Framework to support multi-role platform access and high-concurrency requests.\nImplemented JWT authentication and custom RBAC middleware to secure protected API endpoints.\nOptimized PostgreSQL ORM queries and indexing strategies to reduce execution latency.\nBuilt OpenCV computer vision pipelines integrated with Django for a face detection attendance system with 95%+ accuracy.\nWorked with Celery and Redis for asynchronous tasks and conducted application security audits.'}
    ],
    certifications:[
      {name:'Oracle Cloud Infrastructure 2025 Foundations Associate',issuer:'Oracle University • ID: 103178604OCI25FNDCFA',date:'Nov 15, 2025',description:'Validates foundational knowledge of cloud concepts, core OCI services, security, architecture, and cloud management.',url:'https://catalog-education.oracle.com/ords/certview/sharebadge?id=0F23C318C2FCF0A0311B919CB6757052D6CD1B943EC43C8DF971986350DCE659'},
      {name:'Meta Front-End Development Specialization',issuer:'Authorized by Meta via Coursera',date:'Completed 2023',description:'Comprehensive 7-course series covering modern web architecture, JavaScript, React, version control, and UI/UX design.',url:'https://coursera.org/verify/N6UKSCSRWM3H'}
    ]
  });
  let content = blank();
  const say = (message, error = false) => { status.textContent = message; status.className = `my-5 text-sm ${error ? 'text-rose-300' : 'text-teal-300'}`; };
  const esc = value => String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  async function load() {
    if (!client || cfg.supabaseUrl?.includes('YOUR_PROJECT') || cfg.supabaseAnonKey?.includes('YOUR_')) {
      say('Setup needed: add your Supabase project URL, anon key, and owner email in admin-config.js.', true); return;
    }
    const {data:{session}} = await client.auth.getSession();
    if (session) await showEditor(session.user);
  }
  async function showEditor(user) {
    if (user.email?.toLowerCase() !== cfg.ownerEmail?.toLowerCase()) {
      await client.auth.signOut(); say('This account is not authorized to edit this portfolio.', true); return;
    }
    login.classList.add('hidden'); editor.classList.remove('hidden');
    document.getElementById('signed-in').textContent = `Signed in as ${user.email}`;
    const {data,error} = await client.from('portfolio_content').select('content').eq('id',1).maybeSingle();
    if(error){say(error.message,true);return;}
    content = data?.content && (data.content.experience?.length || data.content.certifications?.length || data.content.profile?.name)
      ? {...blank(), ...data.content}
      : blank();
    content.profile ||= {}; content.experience ||= []; content.certifications ||= [];
    fillProfile(); drawList('experience'); drawList('certifications'); say('Loaded. Changes are private until you save them.');
  }
  login.addEventListener('submit', async event => {
    event.preventDefault(); const form = new FormData(login);
    if(String(form.get('email')).toLowerCase() !== cfg.ownerEmail?.toLowerCase()){say('That email is not the configured portfolio owner.',true);return;}
    say('Signing in…'); const {data,error} = await client.auth.signInWithPassword({email:form.get('email'),password:form.get('password')});
    if(error){say(error.message,true);return;} await showEditor(data.user);
  });
  document.getElementById('reset-password').addEventListener('click', async () => {
    const email = login.elements.email.value;
    if(!email){say('Enter your owner email first.',true);return;}
    const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:`${location.origin}/admin.html`});
    say(error ? error.message : 'If the account exists, a password reset email has been sent.',!!error);
  });
  document.getElementById('sign-out').addEventListener('click', async()=>{await client.auth.signOut();location.reload();});
  function fillProfile(){const f=document.getElementById('profile-form'); for(const key of ['name','title','summary','email','phone','github','linkedin']) f.elements[key].value=content.profile[key]||'';}
  document.getElementById('profile-form').addEventListener('submit',e=>{e.preventDefault();save();});
  document.querySelectorAll('[data-add]').forEach(button=>button.addEventListener('click',()=>{content[button.dataset.add].push({});drawList(button.dataset.add);}));
  function fieldsFor(kind){return kind==='experience'?['role','company','location','period','description']:['name','issuer','date','description','url'];}
  function drawList(kind){const box=document.getElementById(`${kind}-list`);box.innerHTML='';content[kind].forEach((item,index)=>{const card=document.createElement('div');card.className='entry';card.innerHTML=`<div class="flex justify-between items-center mb-2"><strong>${kind==='experience'?'Experience':'Certification'} ${index+1}</strong><button type="button" class="remove text-rose-300 text-sm">Remove</button></div>`+fieldsFor(kind).map(key=>`<label class="text-xs text-slate-400">${key[0].toUpperCase()+key.slice(1)}${key==='description'?'<textarea rows="4" data-key="'+key+'">'+esc(item[key])+'</textarea>':'<input data-key="'+key+'" value="'+esc(item[key])+'">'}</label>`).join('');card.querySelectorAll('[data-key]').forEach(input=>input.addEventListener('input',()=>{item[input.dataset.key]=input.value;}));card.querySelector('.remove').addEventListener('click',()=>{content[kind].splice(index,1);drawList(kind);});box.appendChild(card);});}
  document.getElementById('save-all').addEventListener('click',save);
  async function save(){
    const f=document.getElementById('profile-form'); for(const key of ['name','title','summary','email','phone','github','linkedin']) content.profile[key]=f.elements[key].value.trim();
    const photo=f.elements.photo.files[0];
    if(photo){
      if(!photo.type.startsWith('image/')||photo.size>5*1024*1024){say('Choose an image smaller than 5 MB.',true);return;}
      const path=`profile/${Date.now()}-${photo.name.replace(/[^a-zA-Z0-9._-]/g,'-')}`;
      const {error}=await client.storage.from('portfolio').upload(path,photo,{upsert:true,contentType:photo.type});
      if(error){say(error.message,true);return;} content.profile.photoUrl=client.storage.from('portfolio').getPublicUrl(path).data.publicUrl;
    }
    say('Saving…'); const {error}=await client.from('portfolio_content').upsert({id:1,content,updated_at:new Date().toISOString()});
    say(error?error.message:'Saved. The public portfolio will show these changes.',!!error);
  }
  load().catch(error=>say(error.message,true));
})();
