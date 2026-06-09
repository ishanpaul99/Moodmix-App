const STORAGE_KEY = 'moodmixEntries';
const entriesContainer = document.getElementById('entries-container');
const timelineList = document.getElementById('timeline-list');
const searchInput = document.getElementById('search-input');
const filterButtons = Array.from(document.querySelectorAll('.filter-button'));
const randomMemoryBtn = document.getElementById('random-memory-btn');
const currentYear = document.getElementById('current-year');
const thisDayMemoryEl = document.getElementById('this-day-memory');
const vibeMood = document.getElementById('vibe-mood');
const vibeSong = document.getElementById('vibe-song');
const vibeArtist = document.getElementById('vibe-artist');
const vibeDate = document.getElementById('vibe-date');
const statTotal = document.getElementById('stat-total');
const statMood = document.getElementById('stat-mood');
const statFavorites = document.getElementById('stat-favorites');
const statArtists = document.getElementById('stat-artists');
const statStreak = document.getElementById('stat-streak');
const pctHappy = document.getElementById('pct-happy');
const pctNostalgic = document.getElementById('pct-nostalgic');
const pctEnergetic = document.getElementById('pct-energetic');
const pctCalm = document.getElementById('pct-calm');
const barHappy = document.getElementById('bar-happy');
const barNostalgic = document.getElementById('bar-nostalgic');
const barEnergetic = document.getElementById('bar-energetic');
const barCalm = document.getElementById('bar-calm');
const insightPattern = document.getElementById('insight-pattern');
const insightArtist = document.getElementById('insight-artist');
const insightMonth = document.getElementById('insight-month');
const achievementsList = document.getElementById('achievements-list');
const entryForm = document.getElementById('entry-form');
const entryDate = document.getElementById('entry-date');
const entryMood = document.getElementById('entry-mood');
const entrySong = document.getElementById('entry-song');
const entryArtist = document.getElementById('entry-artist');
const entryNote = document.getElementById('entry-note');

let entries = [];
let activeFilter = 'all';
let searchTerm = '';

function loadEntries() {
  const saved = localStorage.getItem(STORAGE_KEY);
  entries = saved ? JSON.parse(saved).map(entry => ({ ...entry, date: new Date(entry.date) })) : [];
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatDate(date) {
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function renderEntries() {
  const filtered = entries
    .filter(entry => {
      const query = searchTerm.trim().toLowerCase();
      const matchesSearch = !query || [entry.song, entry.artist, entry.note].some(field => field.toLowerCase().includes(query));
      const matchesFilter = activeFilter === 'all' || (activeFilter === 'favorites' ? entry.favorite : entry.mood === activeFilter);
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => b.date - a.date);

  entriesContainer.innerHTML = filtered.length
    ? filtered.map(entry => createEntryCard(entry)).join('')
    : '<p class="no-entries">No entries match your search or filter yet.</p>';
}

function createEntryCard(entry) {
  const favoriteClass = entry.favorite ? 'favorite' : '';
  const favoriteText = entry.favorite ? 'Unfavorite' : 'Favorite';
  return `
    <article class="entry-card ${favoriteClass}">
      <div class="entry-meta">
        <span class="entry-date">${formatDate(entry.date)}</span>
        <span class="entry-mood">${entry.mood}</span>
      </div>
      <div>
        <h3 class="entry-title">${entry.song}</h3>
        <p class="entry-artist">${entry.artist}</p>
        <p class="entry-note">${entry.note}</p>
      </div>
      <button class="favorite-action" data-id="${entry.id}">${entry.favorite ? '❤️ Favorited' : '🤍 Favorite'}</button>
    </article>
  `;
}

function renderTimeline() {
  const sorted = [...entries].sort((a, b) => a.date - b.date);
  timelineList.innerHTML = sorted.length
    ? sorted.map(entry => `
      <div class="timeline-card">
        <div class="timeline-row">
          <span>${formatDate(entry.date)}</span>
          <span>${entry.mood}</span>
        </div>
        <strong>${entry.song} • ${entry.artist}</strong>
        <span>${entry.note}</span>
      </div>
    `).join('')
    : '<p class="no-entries">Your timeline will fill with memories once you add journal entries.</p>';
}

function renderStats() {
  const total = entries.length;
  const moodCounts = entries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {});
  const mostUsedMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
  const favoritesCount = entries.filter(entry => entry.favorite).length;
  const uniqueArtists = new Set(entries.map(entry => entry.artist.toLowerCase())).size;
  statTotal.textContent = total;
  statMood.textContent = mostUsedMood;
  statFavorites.textContent = favoritesCount;
  statArtists.textContent = uniqueArtists;
  statStreak.textContent = calculateStreak();

  const moodTotal = entries.length || 1;
  const happy = Math.round((moodCounts['😊 Happy'] || 0) / moodTotal * 100);
  const nostalgic = Math.round((moodCounts['🌧 Nostalgic'] || 0) / moodTotal * 100);
  const energetic = Math.round((moodCounts['🔥 Energetic'] || 0) / moodTotal * 100);
  const calm = Math.round((moodCounts['😌 Calm'] || 0) / moodTotal * 100);

  pctHappy.textContent = `${happy}%`;
  pctNostalgic.textContent = `${nostalgic}%`;
  pctEnergetic.textContent = `${energetic}%`;
  pctCalm.textContent = `${calm}%`;

  barHappy.style.width = `${happy}%`;
  barNostalgic.style.width = `${nostalgic}%`;
  barEnergetic.style.width = `${energetic}%`;
  barCalm.style.width = `${calm}%`;
}

function calculateStreak() {
  if (!entries.length) return '0 days';
  const sortedDates = [...new Set(entries.map(entry => entry.date.toDateString()))].sort((a, b) => new Date(a) - new Date(b));
  let streak = 1;
  let longest = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const current = new Date(sortedDates[i]);
    const previous = new Date(sortedDates[i - 1]);
    const diff = (current - previous) / (1000 * 60 * 60 * 24);
    if (diff === 1) {
      streak += 1;
      longest = Math.max(longest, streak);
    } else {
      streak = 1;
    }
  }
  return `${longest} day${longest === 1 ? '' : 's'}`;
}

function renderInsights() {
  if (!entries.length) {
    insightPattern.textContent = 'Add your first entry to unlock personalized music insights.';
    insightArtist.textContent = 'Your favorite artist will shine through soon.';
    insightMonth.textContent = 'Your happiest month will appear after several entries.';
    return;
  }

  const moodCounts = entries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {});
  const musicCounts = entries.reduce((acc, entry) => {
    acc[entry.artist] = (acc[entry.artist] || 0) + 1;
    return acc;
  }, {});
  const monthlyMood = {};
  entries.forEach(entry => {
    const key = `${entry.date.getFullYear()}-${entry.date.getMonth() + 1}`;
    monthlyMood[key] = monthlyMood[key] || {};
    monthlyMood[key][entry.mood] = (monthlyMood[key][entry.mood] || 0) + 1;
  });

  const favoriteMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0][0];
  const favoriteArtist = Object.entries(musicCounts).sort((a, b) => b[1] - a[1])[0][0];
  const happiestMonth = Object.entries(monthlyMood)
    .map(([key, moods]) => {
      const topMood = Object.entries(moods).sort((a, b) => b[1] - a[1])[0];
      return { key, mood: topMood[0], count: topMood[1] };
    })
    .sort((a, b) => b.count - a.count)[0];

  insightPattern.textContent = `You listen to ${favoriteMood.toLowerCase()} songs most often.`;
  insightArtist.textContent = `${favoriteArtist} appears frequently in your journal.`;
  insightMonth.textContent = `Your happiest month was ${formatMonth(happiestMonth.key)}.`;
}

function formatMonth(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1).toLocaleString(undefined, { month: 'long', year: 'numeric' });
}

function renderCurrentVibe() {
  if (!entries.length) {
    vibeMood.textContent = '—';
    vibeSong.textContent = '—';
    vibeArtist.textContent = '—';
    vibeDate.textContent = '—';
    return;
  }
  const latest = [...entries].sort((a, b) => b.date - a.date)[0];
  vibeMood.textContent = latest.mood;
  vibeSong.textContent = latest.song;
  vibeArtist.textContent = latest.artist;
  vibeDate.textContent = formatDate(latest.date);
}

function renderThisDayMemory() {
  if (!entries.length) {
    thisDayMemoryEl.textContent = 'No past memory found for today yet.';
    return;
  }
  const today = new Date();
  const sameDayEntries = entries.filter(entry => entry.date.getDate() === today.getDate() && entry.date.getMonth() === today.getMonth() && entry.date.getFullYear() !== today.getFullYear());
  if (!sameDayEntries.length) {
    thisDayMemoryEl.textContent = 'No past memory found for today yet.';
    return;
  }
  const random = sameDayEntries[Math.floor(Math.random() * sameDayEntries.length)];
  thisDayMemoryEl.textContent = `${formatDate(random.date)} — ${random.song} by ${random.artist} (${random.mood})`;
}

function updateAchievements() {
  const count = entries.length;
  const badgeElements = Array.from(achievementsList.children);
  badgeElements.forEach(badge => {
    const label = badge.textContent.trim();
    let active = false;
    if (label === 'First Entry') active = count >= 1;
    if (label === '10 Entries Logged') active = count >= 10;
    if (label === '50 Entries Logged') active = count >= 50;
    if (label === '100 Entries Logged') active = count >= 100;
    badge.classList.toggle('active', active);
  });
}

function setDateToToday() {
  const today = new Date().toISOString().slice(0, 10);
  entryDate.value = today;
}

function createEntry(data) {
  const entry = {
    id: Date.now().toString(),
    date: new Date(data.date),
    mood: data.mood,
    song: data.song,
    artist: data.artist,
    note: data.note,
    favorite: false,
  };
  entries.push(entry);
  saveEntries();
  refreshUI();
}

function refreshUI() {
  renderEntries();
  renderTimeline();
  renderStats();
  renderInsights();
  renderCurrentVibe();
  renderThisDayMemory();
  updateAchievements();
}

function handleFormSubmit(event) {
  event.preventDefault();
  createEntry({
    date: entryDate.value,
    mood: entryMood.value,
    song: entrySong.value.trim(),
    artist: entryArtist.value.trim(),
    note: entryNote.value.trim(),
  });
  entrySong.value = '';
  entryArtist.value = '';
  entryNote.value = '';
  entryMood.value = '😊 Happy';
}

function handleFavoriteToggle(event) {
  const button = event.target.closest('.favorite-action');
  if (!button) return;
  const id = button.dataset.id;
  const entry = entries.find(item => item.id === id);
  if (!entry) return;
  entry.favorite = !entry.favorite;
  saveEntries();
  refreshUI();
}

function handleFilterChange(event) {
  const button = event.target.closest('.filter-button');
  if (!button) return;
  activeFilter = button.dataset.filter;
  filterButtons.forEach(btn => btn.classList.toggle('active', btn === button));
  renderEntries();
}

function handleSearchInput(event) {
  searchTerm = event.target.value;
  renderEntries();
}

function handleRandomMemory() {
  if (!entries.length) {
    alert('Add an entry first to see a random memory.');
    return;
  }
  const random = entries[Math.floor(Math.random() * entries.length)];
  document.body.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => {
    alert(`Random Memory:\n${formatDate(random.date)}\n${random.mood} — ${random.song} by ${random.artist}\n\n${random.note}`);
  }, 300);
}

function highlightActiveFilter() {
  filterButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.filter === activeFilter);
  });
}

function init() {
  loadEntries();
  setDateToToday();
  currentYear.textContent = new Date().getFullYear();
  highlightActiveFilter();
  refreshUI();
  entryForm.addEventListener('submit', handleFormSubmit);
  entriesContainer.addEventListener('click', handleFavoriteToggle);
  filterButtons.forEach(button => button.addEventListener('click', handleFilterChange));
  searchInput.addEventListener('input', handleSearchInput);
  randomMemoryBtn.addEventListener('click', handleRandomMemory);
}

init();
