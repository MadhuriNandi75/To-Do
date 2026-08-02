// ===== STATE =====
let state = {
  tasks: [],
  currentPage: 'today',
  sidebarOpen: true,
  settings: {
    notifications: true,
    sound: false,
    darkMode: false,
    reminders: true,
  },
  profile: {
    name: 'Bloom User',
    emoji: '🌸',
    tagline: 'Making every day bloom 🌷',
  },
  streak: {
    count: 0,
    lastActiveDate: null,
  }
};

// ===== QUOTES =====
const quotes = [
  "You are capable of amazing things. 🌸",
  "One task at a time. You've got this! 🌼",
  "Progress, not perfection. Keep going! 🌻",
  "Every little step counts. Proud of you! 💐",
  "Today is full of beautiful possibilities. 🌷",
  "Rest is productive too. Be kind to yourself 🍃",
  "Your effort is already enough. ✨",
];

// ===== FLOATIES =====
const floatieEmojis = ['🌸','🌼','🍃','🦋','⭐','🌈','🍀','✨','🌷','🎈','🌙','☁️','🎀','🌺','🫧'];

// ===== CATEGORY ICONS (global so renderReminders can use it) =====
const catIcons = { today:'☀️', upcoming:'📅', grocery:'🛒', study:'📚', family:'🏡' };

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  applyDarkMode();
  initFloaties();
  updateClock();
  setInterval(updateClock, 1000);
  setInterval(checkReminders, 30000);
  navigate('today');
  setDefaultDate();
  updateStreak();
});

// ===== PERSIST =====
function saveState() {
  try { localStorage.setItem('bloom_state', JSON.stringify(state)); } catch(e) {}
}
function loadState() {
  try {
    const saved = localStorage.getItem('bloom_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      state.tasks    = parsed.tasks    || [];
      state.settings = { ...state.settings, ...(parsed.settings || {}) };
      state.profile  = { ...state.profile,  ...(parsed.profile  || {}) };
      state.streak   = { ...state.streak,   ...(parsed.streak   || {}) };
    }
  } catch(e) {}
}

function uid() { return '_' + Math.random().toString(36).slice(2,9); }

// ===== CLOCK =====
function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ===== GREETING =====
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning ☀️';
  if (h < 17) return 'Good Afternoon 🌤️';
  return 'Good Evening 🌙';
}

// ===== FIX 5: REAL DAY STREAK =====
function updateStreak() {
  const todayStr = new Date().toISOString().split('T')[0];
  const last = state.streak.lastActiveDate;

  if (!last) {
    state.streak.count = 1;
    state.streak.lastActiveDate = todayStr;
  } else if (last === todayStr) {
    // Already counted today
  } else {
    const lastDate = new Date(last + 'T00:00');
    const today    = new Date(todayStr + 'T00:00');
    const diffDays = Math.round((today - lastDate) / 86400000);
    if (diffDays === 1) {
      state.streak.count += 1;
    } else {
      state.streak.count = 1;
    }
    state.streak.lastActiveDate = todayStr;
  }
  saveState();
}

// ===== FIX 4: DARK MODE =====
function applyDarkMode() {
  if (state.settings.darkMode) {
    document.body.classList.add('dark');
  } else {
    document.body.classList.remove('dark');
  }
}

// ===== FLOATIES =====
function initFloaties() {
  const container = document.getElementById('floaties');
  const count = 18;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'floatie';
    el.textContent = floatieEmojis[Math.floor(Math.random() * floatieEmojis.length)];
    const left  = Math.random() * 95;
    const delay = Math.random() * 20;
    const dur   = 18 + Math.random() * 20;
    el.style.cssText = `left:${left}%;bottom:-40px;animation-delay:${delay}s;animation-duration:${dur}s;font-size:${16 + Math.random()*14}px;`;
    el.addEventListener('click', playFloatie.bind(null, el));
    container.appendChild(el);
  }
}

function playFloatie(el) {
  const transforms = [
    'scale(2) rotate(360deg)', 'scale(0.5) rotate(-180deg)',
    'translateX(40px) scale(1.5)', 'translateY(-20px) scale(1.8) rotate(45deg)',
  ];
  const colors = ['#f4a7b9','#a8ddc5','#c4b5f4','#f9c09b','#f7e08a','#9ecdf2'];
  el.style.transform = transforms[Math.floor(Math.random() * transforms.length)];
  el.style.color     = colors[Math.floor(Math.random() * colors.length)];
  el.style.fontSize  = (16 + Math.random() * 20) + 'px';
  el.textContent     = floatieEmojis[Math.floor(Math.random() * floatieEmojis.length)];
  setTimeout(() => { el.style.transform = ''; el.style.color = ''; }, 800);
}

// ===== SIDEBAR =====
function toggleSidebar() {
  const sb   = document.getElementById('sidebar');
  const main = document.getElementById('main');
  const isMobile = window.innerWidth <= 768;
  if (isMobile) {
    sb.classList.toggle('open');
  } else {
    state.sidebarOpen = !state.sidebarOpen;
    sb.classList.toggle('collapsed', !state.sidebarOpen);
    main.classList.toggle('expanded', !state.sidebarOpen);
  }
}

// ===== NAVIGATION =====
function navigate(page) {
  state.currentPage = page;
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const target = document.querySelector(`[data-page="${page}"]`);
  if (target) target.classList.add('active');

  const titles = {
    today:     [getGreeting(), 'Let\'s make today bloom 🌸'],
    reminders: ['Reminders 🔔', 'Stay on track, always'],
    missed:    ['Missed Tasks ⚠️', 'Review and reschedule'],
    profile:   ['My Profile 👤', 'Your Bloom journey'],
    settings:  ['Settings ⚙️', 'Customize your experience'],
  };
  const [title, sub] = titles[page] || ['Bloom', ''];
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-sub').textContent   = sub;
  updateBadges();
  renderPage(page);
}

function renderPage(page) {
  const el = document.getElementById('content');
  switch(page) {
    case 'today':     el.innerHTML = renderToday();     break;
    case 'reminders': el.innerHTML = renderReminders(); break;
    case 'missed':    el.innerHTML = renderMissed();    break;
    case 'profile':   el.innerHTML = renderProfile();   break;
    case 'settings':  el.innerHTML = renderSettings();  break;
  }
}

// ===== BADGES =====
function updateBadges() {
  const nowMs = Date.now();
  const reminders = state.tasks.filter(t => {
    if (t.done || !t.time || !t.date) return false;
    const dt   = new Date(`${t.date}T${t.time}`).getTime();
    const diff = (dt - nowMs) / 60000;
    return diff >= 0 && diff <= 60;
  });
  const missed = getMissedTasks();
  document.getElementById('reminder-badge').textContent = reminders.length;
  document.getElementById('missed-badge').textContent   = missed.length;
}

function getMissedTasks() {
  const now = new Date();
  return state.tasks.filter(t => {
    if (t.done || !t.date) return false;
    const taskDate = new Date(t.date + (t.time ? `T${t.time}` : 'T23:59'));
    return taskDate < now;
  });
}

// ===== RENDER TODAY (FIX 1: all tasks dated today) =====
function renderToday() {
  const todayStr  = new Date().toISOString().split('T')[0];
  const allTasks  = state.tasks.filter(t => t.date === todayStr);
  const done      = allTasks.filter(t => t.done).length;
  const total     = allTasks.length;
  const pct       = total ? Math.round((done / total) * 100) : 0;
  const quote     = quotes[Math.floor(Math.random() * quotes.length)];
  const pending   = allTasks.filter(t => !t.done);
  const completed = allTasks.filter(t => t.done);

  return `
  <div class="quote-banner">
    <span style="font-size:24px">🌸</span>
    <span class="quote-text">${quote}</span>
  </div>

  <div class="summary-grid">
    <div class="sum-card pink">
      <span class="sum-icon">📋</span>
      <span class="sum-val">${total}</span>
      <span class="sum-label">Today's Tasks</span>
    </div>
    <div class="sum-card mint">
      <span class="sum-icon">✅</span>
      <span class="sum-val">${done}</span>
      <span class="sum-label">Completed</span>
    </div>
    <div class="sum-card yellow">
      <span class="sum-icon">⏳</span>
      <span class="sum-val">${pending.length}</span>
      <span class="sum-label">Pending</span>
    </div>
    <div class="sum-card coral">
      <span class="sum-icon">⚠️</span>
      <span class="sum-val">${getMissedTasks().length}</span>
      <span class="sum-label">Missed</span>
    </div>
    <div class="sum-card lavender">
      <span class="sum-icon">🔔</span>
      <span class="sum-val">${state.tasks.filter(t => t.time).length}</span>
      <span class="sum-label">Reminders Set</span>
    </div>
  </div>

  <div class="daily-progress-wrap">
    <div class="daily-progress-label">
      <span class="daily-progress-text">Today's Progress</span>
      <span class="daily-progress-pct">${pct}%</span>
    </div>
    <div class="daily-progress-bar">
      <div class="daily-progress-fill" style="width:${pct}%"></div>
    </div>
  </div>

  <div class="section-header">
    <span class="section-title">Today's Tasks ☀️</span>
    <span class="section-badge">${pending.length} pending</span>
  </div>
  <div class="tasks-list">
    ${pending.length
      ? pending.map(t => renderTaskCard(t)).join('')
      : '<div class="empty-state"><span class="empty-emoji">🎉</span><p>All done for today! Incredible!</p></div>'}
  </div>

  ${completed.length ? `
  <div class="section-header">
    <span class="section-title">Completed ✅</span>
    <span class="section-badge">${completed.length}</span>
  </div>
  <div class="tasks-list">
    ${completed.map(t => renderTaskCard(t)).join('')}
  </div>` : ''}
  `;
}

// ===== FIX 1: RENDER REMINDERS (shows ALL tasks with time, not just pending) =====
function renderReminders() {
  const now = Date.now();

  // Show ALL tasks that have a time — done or not — so page is never wrongly empty
  const withTime = state.tasks.filter(t => t.time && t.date);
  withTime.sort((a, b) => {
    const da = new Date(`${a.date}T${a.time}`).getTime();
    const db = new Date(`${b.date}T${b.time}`).getTime();
    return da - db;
  });

  const categorized = withTime.map(t => {
    const dt      = new Date(`${t.date}T${t.time}`).getTime();
    const diffMin = (dt - now) / 60000;
    let urgency, cls, badge, badgeCls;

    if (t.done) {
      urgency = 'Completed'; cls = ''; badge = 'DONE'; badgeCls = 'rb-later';
    } else if (diffMin < 0) {
      urgency = 'Overdue!';  cls = 'urgent'; badge = 'OVERDUE'; badgeCls = 'rb-urgent';
    } else if (diffMin <= 30) {
      urgency = `In ${Math.round(diffMin)} min`;
      cls = 'urgent'; badge = 'SOON'; badgeCls = 'rb-soon';
    } else if (diffMin <= 120) {
      urgency = `In ${(diffMin / 60).toFixed(1)}h`;
      cls = 'upcoming-r'; badge = 'UPCOMING'; badgeCls = 'rb-soon';
    } else {
      urgency = formatDate(t.date) + ' at ' + t.time;
      cls = ''; badge = 'LATER'; badgeCls = 'rb-later';
    }
    return { ...t, urgency, cls, badge, badgeCls };
  });

  return `
  <div class="section-header">
    <span class="section-title">Active Reminders 🔔</span>
    <span class="section-badge">${categorized.length} set</span>
  </div>
  <div>
    ${categorized.length
      ? categorized.map(t => `
        <div class="reminder-card ${t.cls}">
          <span class="reminder-icon">${catIcons[t.category] || '📌'}</span>
          <div class="reminder-body">
            <div class="reminder-title">${t.title}</div>
            <div class="reminder-time">⏰ ${t.urgency} &nbsp;·&nbsp; ${t.desc || 'No details'}</div>
          </div>
          <span class="reminder-badge ${t.badgeCls}">${t.badge}</span>
          ${!t.done
            ? `<button class="task-action-btn" onclick="toggleTask('${t.id}')" title="Mark done" style="font-size:18px">✅</button>`
            : '<span style="font-size:18px">✅</span>'}
        </div>`).join('')
      : '<div class="empty-state"><span class="empty-emoji">🔔</span><p>No tasks with a reminder time yet.<br>Add a task and set a time to see it here!</p></div>'}
  </div>`;
}

// ===== RENDER MISSED =====
function renderMissed() {
  const missed = getMissedTasks();
  return `
  <div class="section-header">
    <span class="section-title">Missed Tasks ⚠️</span>
    <span class="section-badge">${missed.length} to review</span>
  </div>
  ${missed.length ? `
  <div style="background:var(--coral-light);border:1.5px solid var(--coral);border-radius:14px;padding:14px 18px;margin-bottom:20px;font-size:13px;color:#c04a30;font-weight:500;">
    ⚠️ These tasks passed their deadline. Review and reschedule or mark them as done!
  </div>` : ''}
  <div>
    ${missed.length
      ? missed.map(t => `
        <div class="missed-card">
          <span class="missed-icon">⚠️</span>
          <div class="missed-body">
            <div class="missed-title">${t.title}</div>
            <div class="missed-meta">Was due: ${formatDate(t.date)}${t.time ? ' at ' + t.time : ''}</div>
            ${t.desc ? `<div style="font-size:11px;color:var(--text-3);margin-top:3px">${t.desc}</div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
            <button class="reschedule-btn" onclick="rescheduleTask('${t.id}')">Reschedule</button>
            <button class="task-action-btn" onclick="toggleTask('${t.id}')" title="Mark done" style="font-size:16px">✅</button>
          </div>
        </div>`).join('')
      : '<div class="empty-state"><span class="empty-emoji">🌟</span><p>No missed tasks! You\'re crushing it!</p></div>'}
  </div>`;
}

// ===== RENDER PROFILE (FIX 5: real streak) =====
function renderProfile() {
  const total  = state.tasks.length;
  const done   = state.tasks.filter(t => t.done).length;
  const streak = state.streak.count || 1;

  return `
  <div class="profile-card">
    <div class="profile-avatar">${state.profile.emoji}</div>
    <div class="profile-name">${state.profile.name}</div>
    <div class="profile-tagline">${state.profile.tagline}</div>
    <div class="profile-stats">
      <div class="stat"><div class="stat-val">${total}</div><div class="stat-label">Total Tasks</div></div>
      <div class="stat"><div class="stat-val">${done}</div><div class="stat-label">Completed</div></div>
      <div class="stat"><div class="stat-val">${streak}</div><div class="stat-label">Day Streak 🔥</div></div>
    </div>
    <button class="edit-profile-btn" onclick="editProfile()">✏️ Edit Profile</button>
  </div>
  <div class="mt-md">
    <div class="section-header"><span class="section-title">Your Achievements 🏆</span></div>
    <div class="summary-grid">
      <div class="sum-card pink"><span class="sum-icon">🌸</span><span class="sum-val">${done}</span><span class="sum-label">Tasks Done</span></div>
      <div class="sum-card mint"><span class="sum-icon">🔥</span><span class="sum-val">${streak}</span><span class="sum-label">Day Streak</span></div>
      <div class="sum-card lavender"><span class="sum-icon">⭐</span><span class="sum-val">${Math.floor(done * 1.5)}</span><span class="sum-label">Bloom Points</span></div>
    </div>
  </div>`;
}

// ===== RENDER SETTINGS (FIX 4: dark mode works) =====
function renderSettings() {
  return `
  <div class="settings-section">
    <div class="section-title" style="margin-bottom:12px">Notifications 🔔</div>
    <div class="settings-card">
      ${settingToggle('notifications', '🔔', 'Push Notifications', 'Get reminded about tasks')}
      ${settingToggle('sound', '🔊', 'Sound Alerts', 'Play a chime with reminders')}
      ${settingToggle('reminders', '⏰', 'Smart Reminders', '15 min early reminders')}
    </div>
  </div>
  <div class="settings-section">
    <div class="section-title" style="margin-bottom:12px">Appearance 🎨</div>
    <div class="settings-card">
      <div class="settings-item">
        <div class="settings-item-left">
          <span class="settings-item-icon">🎨</span>
          <div>
            <div class="settings-item-label">Theme Color</div>
            <div class="settings-item-desc">Customize your accent color</div>
          </div>
        </div>
        <div class="theme-pills">
          <div class="theme-pill active" style="background:#e05c7e" onclick="setTheme('#e05c7e','#fde8ee')" title="Rose"></div>
          <div class="theme-pill" style="background:#7c5cbf" onclick="setTheme('#7c5cbf','#f0ecff')" title="Violet"></div>
          <div class="theme-pill" style="background:#3a9e72" onclick="setTheme('#3a9e72','#e6f8f0')" title="Mint"></div>
          <div class="theme-pill" style="background:#f97b45" onclick="setTheme('#f97b45','#fff0ec')" title="Coral"></div>
          <div class="theme-pill" style="background:#2a7fc2" onclick="setTheme('#2a7fc2','#e8f4ff')" title="Blue"></div>
        </div>
      </div>
      ${settingToggle('darkMode', '🌙', 'Dark Mode', 'Switch to dark theme')}
    </div>
  </div>
  <div class="settings-section">
    <div class="section-title" style="margin-bottom:12px">Data 💾</div>
    <div class="settings-card">
      <div class="settings-item">
        <div class="settings-item-left">
          <span class="settings-item-icon">🗑️</span>
          <div>
            <div class="settings-item-label">Clear Completed</div>
            <div class="settings-item-desc">Remove all done tasks</div>
          </div>
        </div>
        <button onclick="clearCompleted()" style="font-size:12px;font-weight:600;padding:6px 16px;background:var(--coral-light);color:#c04a30;border-radius:20px;border:none;cursor:pointer">Clear</button>
      </div>
      <div class="settings-item">
        <div class="settings-item-left">
          <span class="settings-item-icon">💣</span>
          <div>
            <div class="settings-item-label">Reset All Data</div>
            <div class="settings-item-desc">Clears everything and starts fresh</div>
          </div>
        </div>
        <button onclick="resetData()" style="font-size:12px;font-weight:600;padding:6px 16px;background:var(--coral);color:#fff;border-radius:20px;border:none;cursor:pointer">Reset</button>
      </div>
    </div>
  </div>`;
}

function settingToggle(key, icon, label, desc) {
  const on = state.settings[key];
  return `
  <div class="settings-item">
    <div class="settings-item-left">
      <span class="settings-item-icon">${icon}</span>
      <div>
        <div class="settings-item-label">${label}</div>
        <div class="settings-item-desc">${desc}</div>
      </div>
    </div>
    <div class="toggle ${on ? 'on' : ''}" onclick="toggleSetting('${key}')"></div>
  </div>`;
}

// ===== TASK CARD =====
function renderTaskCard(t) {
  const catTagClass = { today:'tag-today', upcoming:'tag-upcoming', grocery:'tag-grocery', study:'tag-study', family:'tag-family' };
  const catLabel    = { today:'Today', upcoming:'Upcoming', grocery:'Grocery', study:'Study', family:'Family' };
  const now = new Date();
  let timeInfo = '';
  if (t.date) {
    const taskDt = new Date(t.date + (t.time ? `T${t.time}` : 'T23:59'));
    if (taskDt < now && !t.done) {
      timeInfo = `<span class="task-time-tag overdue">⚠️ Overdue</span>`;
    } else if (t.done && t.time) {
      timeInfo = `<span class="task-time-tag early">✅ Done</span>`;
    } else if (t.time) {
      timeInfo = `<span class="task-time-tag">⏰ ${t.time}</span>`;
    }
    timeInfo += `<span class="task-time-tag">📅 ${formatDate(t.date)}</span>`;
  }
  return `
  <div class="task-card ${t.done ? 'done' : ''} priority-${t.priority}" id="task-${t.id}">
    <div class="task-check ${t.done ? 'checked' : ''}" onclick="toggleTask('${t.id}')">${t.done ? '✓' : ''}</div>
    <div class="task-body">
      <div class="task-title">${t.title}</div>
      ${t.desc ? `<div class="task-desc">${t.desc}</div>` : ''}
      <div class="task-meta">
        <span class="task-tag ${catTagClass[t.category] || ''}">${catLabel[t.category] || t.category}</span>
        ${timeInfo}
        <span class="chip ${t.priority==='high'?'chip-coral':t.priority==='medium'?'chip-yellow':'chip-mint'}">${t.priority}</span>
      </div>
    </div>
    <div class="task-actions">
      <button class="task-action-btn delete" onclick="deleteTask('${t.id}')" title="Delete">🗑️</button>
    </div>
  </div>`;
}

// ===== HELPERS =====
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d     = new Date(dateStr + 'T00:00');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff  = Math.round((d - today) / 86400000);
  if (diff === 0)  return 'Today';
  if (diff === 1)  return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month:'short', day:'numeric' });
}

// ===== ACTIONS =====
function toggleTask(id) {
  const t = state.tasks.find(t => t.id === id);
  if (!t) return;
  t.done = !t.done;
  saveState();
  updateStreak();
  showToast(t.done ? '🎉 Task completed! Great job!' : '↩️ Task marked as pending');
  updateBadges();
  renderPage(state.currentPage);
}

function deleteTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  saveState();
  showToast('🗑️ Task deleted');
  updateBadges();
  renderPage(state.currentPage);
}

function rescheduleTask(id) {
  const t = state.tasks.find(t => t.id === id);
  if (!t) return;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  t.date     = tomorrow.toISOString().split('T')[0];
  t.category = 'upcoming';
  saveState();
  showToast('📅 Task rescheduled to tomorrow!');
  updateBadges();
  renderPage(state.currentPage);
}

// FIX 4: toggleSetting applies dark mode immediately when toggled
function toggleSetting(key) {
  state.settings[key] = !state.settings[key];
  saveState();
  if (key === 'darkMode') applyDarkMode();
  renderPage('settings');
}

function setTheme(accent, accentLight) {
  document.documentElement.style.setProperty('--accent', accent);
  document.documentElement.style.setProperty('--pink', accent + '99');
  document.documentElement.style.setProperty('--pink-light', accentLight);
  showToast('🎨 Theme updated!');
}

function clearCompleted() {
  state.tasks = state.tasks.filter(t => !t.done);
  saveState();
  showToast('✨ Completed tasks cleared!');
  updateBadges();
  renderPage(state.currentPage);
}

function resetData() {
  if (confirm('Reset all data? Everything will be cleared.')) {
    state.tasks  = [];
    state.streak = { count: 0, lastActiveDate: null };
    saveState();
    showToast('🌸 App reset! Start fresh 🌿');
    updateBadges();
    renderPage('today');
  }
}

function editProfile() {
  const name    = prompt('Enter your name:', state.profile.name);
  if (name)    state.profile.name    = name.trim()    || state.profile.name;
  const tagline = prompt('Enter your tagline:', state.profile.tagline);
  if (tagline) state.profile.tagline = tagline.trim() || state.profile.tagline;
  saveState();
  renderPage('profile');
  showToast('✨ Profile updated!');
}

// ===== MODAL =====
function openModal() {
  document.getElementById('modal-overlay').classList.add('open');
  setDefaultDate();
  document.getElementById('task-title').focus();
}
function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}
function setDefaultDate() {
  const today     = new Date().toISOString().split('T')[0];
  const dateField = document.getElementById('task-date');
  if (dateField) dateField.value = today;
}

document.addEventListener('change', function(e) {
  if (e.target.id === 'task-category') {
    const v = e.target.value;
    document.getElementById('study-extra').style.display  = v === 'study'  ? 'flex' : 'none';
    document.getElementById('family-extra').style.display = v === 'family' ? 'flex' : 'none';
  }
});

function addTask() {
  const title = document.getElementById('task-title').value.trim();
  if (!title) { showToast('⚠️ Please enter a task title!'); return; }
  const task = {
    id:        uid(),
    title,
    desc:      document.getElementById('task-desc').value.trim(),
    category:  document.getElementById('task-category').value,
    priority:  document.getElementById('task-priority').value,
    date:      document.getElementById('task-date').value,
    time:      document.getElementById('task-time').value,
    done:      false,
    created:   Date.now(),
    subject:   document.getElementById('task-subject')?.value?.trim() || '',
    eventType: document.getElementById('task-event')?.value || '',
  };
  state.tasks.push(task);
  saveState();
  closeModal();
  showToast('🌸 Task added successfully!');
  updateBadges();
  navigate('today');
  document.getElementById('task-title').value = '';
  document.getElementById('task-desc').value  = '';
  document.getElementById('task-time').value  = '';
  if (document.getElementById('task-subject')) document.getElementById('task-subject').value = '';
}

// ===== FIX 2 & 3: REMINDERS CHECK WITH REAL WEB AUDIO CHIME =====
const alertedTasks = new Set();

function playChime() {
  // FIX 3: Real sound via Web Audio API — no external files needed
  try {
    const ctx   = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6 — pleasant chime
    notes.forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.18);
      gain.gain.setValueAtTime(0.35, ctx.currentTime + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.45);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime  + i * 0.18 + 0.45);
    });
  } catch(e) {
    console.log('Audio context error:', e);
  }
}

function checkReminders() {
  if (!state.settings.reminders) return;
  const now = Date.now();

  state.tasks.forEach(t => {
    if (t.done || !t.time || !t.date) return;
    const dt      = new Date(`${t.date}T${t.time}`).getTime();
    const diffMin = (dt - now) / 60000;

    // FIX 2: 15-min early alert (14–16 min window catches every 30s poll)
    const key15 = `${t.id}_15`;
    if (diffMin >= 14 && diffMin <= 16 && !alertedTasks.has(key15)) {
      alertedTasks.add(key15);
      showToast(`🔔 "${t.title}" starts in 15 minutes!`);
      if (state.settings.sound) playChime();
    }

    // At-time alert (0–2 min window)
    const keyNow = `${t.id}_now`;
    if (diffMin >= 0 && diffMin <= 2 && !alertedTasks.has(keyNow)) {
      alertedTasks.add(keyNow);
      showToast(`⏰ Time for: "${t.title}"!`);
      if (state.settings.sound) playChime();
    }
  });

  updateBadges();
}

// ===== TOAST =====
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3500);
}

// ===== KEYBOARD =====
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') { openModal(); e.preventDefault(); }
});