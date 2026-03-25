// =============================================
//   HealthPulse — script.js
//   Handles: date, form, mood, dashboard, history
// =============================================

// ---- STORAGE KEY ----
const STORAGE_KEY = 'healthpulse_records';

// ---- GLOBALS ----
let selectedMood = '';
let records = loadRecords();

// =========================================
// 1. SET TODAY'S DATE IN HERO + FORM INPUT
// =========================================
function setTodayDate() {
  const now = new Date();

  // Hero label
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent = now.toLocaleDateString('en-IN', options);

  // Pre-fill date input with today
  const yyyy = now.getFullYear();
  const mm   = String(now.getMonth() + 1).padStart(2, '0');
  const dd   = String(now.getDate()).padStart(2, '0');
  document.getElementById('inputDate').value = `${yyyy}-${mm}-${dd}`;
}

// =========================================
// 2. MOOD SELECTOR
// =========================================
function initMoodSelector() {
  const btns = document.querySelectorAll('.mood-btn');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedMood = btn.dataset.mood;
    });
  });
}

// =========================================
// 3. FORM SUBMIT — SAVE UPDATE
// =========================================
document.getElementById('healthForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const date   = document.getElementById('inputDate').value;
  const weight = document.getElementById('inputWeight').value;
  const steps  = document.getElementById('inputSteps').value;
  const water  = document.getElementById('inputWater').value;
  const sleep  = document.getElementById('inputSleep').value;
  const bp     = document.getElementById('inputBP').value;
  const notes  = document.getElementById('inputNotes').value;

  // Basic validation — at least date must be filled
  if (!date) {
    alert('Please select a date before saving!');
    return;
  }

  const record = {
    id:     Date.now(),
    date,
    weight: weight || null,
    steps:  steps  || null,
    water:  water  || null,
    sleep:  sleep  || null,
    bp:     bp     || null,
    mood:   selectedMood || null,
    notes:  notes  || null,
  };

  // Check if same date record already exists → update it
  const existingIdx = records.findIndex(r => r.date === date);
  if (existingIdx !== -1) {
    if (confirm('A record for this date already exists. Overwrite it?')) {
      records[existingIdx] = record;
    } else {
      return;
    }
  } else {
    records.unshift(record); // add newest first
  }

  saveRecords();
  updateDashboard(record);
  renderHistory();
  showToast('✅ Health update saved!');
  clearForm();
});

// =========================================
// 4. CLEAR FORM BUTTON
// =========================================
document.getElementById('clearBtn').addEventListener('click', clearForm);

function clearForm() {
  document.getElementById('inputWeight').value = '';
  document.getElementById('inputSteps').value  = '';
  document.getElementById('inputWater').value  = '';
  document.getElementById('inputSleep').value  = '';
  document.getElementById('inputBP').value     = '';
  document.getElementById('inputNotes').value  = '';

  // Reset mood selection
  selectedMood = '';
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
}

// =========================================
// 5. UPDATE DASHBOARD WITH RECORD DATA
// =========================================
function updateDashboard(record) {
  // Hero quick-stats
  document.getElementById('displaySteps').textContent = record.steps ? Number(record.steps).toLocaleString() : '—';
  document.getElementById('displayWater').textContent = record.water ? record.water + 'L' : '—';
  document.getElementById('displaySleep').textContent = record.sleep ? record.sleep + 'h' : '—';
  document.getElementById('displayMood').textContent  = record.mood  ? record.mood.split(' ')[0] : '—';

  // Progress bars
  const stepsGoal = 10000;
  const waterGoal = 3;
  const sleepGoal = 8;

  const stepsPct = record.steps ? Math.min((record.steps / stepsGoal) * 100, 100) : 0;
  const waterPct = record.water ? Math.min((record.water / waterGoal) * 100, 100) : 0;
  const sleepPct = record.sleep ? Math.min((record.sleep / sleepGoal) * 100, 100) : 0;

  document.getElementById('progressSteps').style.width = stepsPct + '%';
  document.getElementById('progressWater').style.width = waterPct + '%';
  document.getElementById('progressSleep').style.width = sleepPct + '%';

  document.getElementById('labelSteps').textContent =
    record.steps ? `${Number(record.steps).toLocaleString()} / 10,000 steps` : 'Goal: 10,000 steps';
  document.getElementById('labelWater').textContent =
    record.water ? `${record.water}L / 3L` : 'Goal: 3 Litres';
  document.getElementById('labelSleep').textContent =
    record.sleep ? `${record.sleep}h / 8h` : 'Goal: 8 hours';

  // Mood card
  document.getElementById('moodDisplay').textContent =
    record.mood ? record.mood : 'Not logged yet';
}

// =========================================
// 6. RENDER HISTORY LIST
// =========================================
function renderHistory() {
  const container = document.getElementById('historyList');
  const actionsEl = document.getElementById('historyActions');

  if (records.length === 0) {
    container.innerHTML = '<p class="empty-msg">No records yet. Start by logging your first update above! 💪</p>';
    actionsEl.style.display = 'none';
    return;
  }

  actionsEl.style.display = 'block';
  container.innerHTML = '';

  records.forEach(rec => {
    const card = document.createElement('div');
    card.className = 'history-card';
    card.dataset.id = rec.id;

    // Format date nicely
    const dateObj   = new Date(rec.date + 'T00:00:00');
    const dateLabel = dateObj.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });

    // Build metric tags
    const tags = [];
    if (rec.steps)  tags.push(`🚶 ${Number(rec.steps).toLocaleString()} steps`);
    if (rec.water)  tags.push(`💧 ${rec.water}L water`);
    if (rec.sleep)  tags.push(`😴 ${rec.sleep}h sleep`);
    if (rec.weight) tags.push(`⚖️ ${rec.weight}kg`);
    if (rec.bp)     tags.push(`🩺 ${rec.bp}`);
    if (rec.mood)   tags.push(rec.mood);

    const tagsHTML = tags.length
      ? tags.map(t => `<span class="metric-tag">${t}</span>`).join('')
      : '<span class="metric-tag">No metrics recorded</span>';

    const notesHTML = rec.notes
      ? `<p class="history-notes">📝 ${rec.notes}</p>`
      : '';

    card.innerHTML = `
      <div>
        <div class="history-date">${dateLabel}</div>
        <div class="history-metrics">${tagsHTML}</div>
        ${notesHTML}
      </div>
      <button class="btn-delete" title="Delete this record" onclick="deleteRecord(${rec.id})">🗑️</button>
    `;

    container.appendChild(card);
  });
}

// =========================================
// 7. DELETE A SINGLE RECORD
// =========================================
function deleteRecord(id) {
  if (!confirm('Delete this health record?')) return;
  records = records.filter(r => r.id !== id);
  saveRecords();
  renderHistory();

  // Reset dashboard if no records left
  if (records.length === 0) {
    resetDashboard();
  }
}

// =========================================
// 8. CLEAR ALL HISTORY
// =========================================
document.getElementById('clearAllBtn').addEventListener('click', () => {
  if (!confirm('Are you sure you want to delete ALL health records? This cannot be undone.')) return;
  records = [];
  saveRecords();
  renderHistory();
  resetDashboard();
  showToast('🗑️ All records cleared.');
});

function resetDashboard() {
  ['displaySteps','displayWater','displaySleep','displayMood'].forEach(id => {
    document.getElementById(id).textContent = '—';
  });
  ['progressSteps','progressWater','progressSleep'].forEach(id => {
    document.getElementById(id).style.width = '0%';
  });
  document.getElementById('labelSteps').textContent = 'Goal: 10,000 steps';
  document.getElementById('labelWater').textContent = 'Goal: 3 Litres';
  document.getElementById('labelSleep').textContent = 'Goal: 8 hours';
  document.getElementById('moodDisplay').textContent = 'Not logged yet';
}

// =========================================
// 9. TOAST NOTIFICATION
// =========================================
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// =========================================
// 10. LOCALSTORAGE HELPERS
// =========================================
function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function loadRecords() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

// =========================================
// 11. INIT — RUN ON PAGE LOAD
// =========================================
function init() {
  setTodayDate();
  initMoodSelector();
  renderHistory();

  // If there's an existing record for today, populate the dashboard
  const today = new Date();
  const yyyy  = today.getFullYear();
  const mm    = String(today.getMonth() + 1).padStart(2, '0');
  const dd    = String(today.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  const todayRecord = records.find(r => r.date === todayStr);
  if (todayRecord) {
    updateDashboard(todayRecord);
  }
}

init();
