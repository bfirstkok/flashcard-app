const STORAGE_KEY = 'flashcard_decks';

const DEFAULT_DECKS = {
  'JavaScript': [
    { front: 'What is a closure?', back: 'A function that retains access to its lexical scope even when executed outside it.' },
    { front: 'What does === check?', back: 'Strict equality — checks both value and type.' },
    { front: 'What is the event loop?', back: 'A mechanism that processes the call stack and task queue to handle async code.' },
    { front: 'What is a Promise?', back: 'An object representing the eventual completion or failure of an async operation.' },
    { front: 'Difference: null vs undefined?', back: 'undefined: variable declared but not assigned. null: intentionally empty value.' },
  ],
  'Python': [
    { front: 'What is a decorator?', back: 'A function that wraps another function to modify or extend its behavior.' },
    { front: 'List vs Tuple difference?', back: 'Lists are mutable; tuples are immutable.' },
    { front: 'What is a generator?', back: 'A function that yields values one at a time using the yield keyword.' },
    { front: 'What does __init__ do?', back: 'It is the constructor method called when a new object instance is created.' },
    { front: 'What is a virtual environment?', back: 'An isolated Python environment for managing project-specific dependencies.' },
  ],
};

let decks = loadDecks();
let currentDeck = Object.keys(decks)[0];
let cardIndex = 0;
let correctCount = 0;
let wrongCount = 0;
let shuffled = false;
let order = [];

// DOM refs
const deckSelect    = document.getElementById('deckSelect');
const flashcard     = document.getElementById('flashcard');
const frontFace     = document.getElementById('frontFace');
const backFace      = document.getElementById('backFace');
const cardProgress  = document.getElementById('cardProgress');
const deckScore     = document.getElementById('deckScore');
const studyView     = document.getElementById('studyView');
const editView      = document.getElementById('editView');
const studyNavBtn   = document.getElementById('studyNavBtn');
const editNavBtn    = document.getElementById('editNavBtn');

// Events
deckSelect.addEventListener('change', () => { currentDeck = deckSelect.value; resetStudy(); });
document.getElementById('newDeckBtn').addEventListener('click', createDeck);
document.getElementById('cardContainer').addEventListener('click', flipCard);
document.getElementById('flipBtn').addEventListener('click', flipCard);
document.getElementById('correctBtn').addEventListener('click', () => markCard(true));
document.getElementById('wrongBtn').addEventListener('click', () => markCard(false));
document.getElementById('nextBtn').addEventListener('click', () => navigate(1));
document.getElementById('prevBtn').addEventListener('click', () => navigate(-1));
document.getElementById('shuffleBtn').addEventListener('click', toggleShuffle);
document.getElementById('addCardBtn').addEventListener('click', addCard);
studyNavBtn.addEventListener('click', () => switchView('study'));
editNavBtn.addEventListener('click',  () => switchView('edit'));

// Init
populateDeckSelect();
resetStudy();

function loadDecks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_DECKS;
  } catch { return DEFAULT_DECKS; }
}
function saveDecks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(decks)); }

function populateDeckSelect() {
  deckSelect.innerHTML = '';
  Object.keys(decks).forEach(name => {
    const opt = document.createElement('option');
    opt.value = opt.textContent = name;
    if (name === currentDeck) opt.selected = true;
    deckSelect.appendChild(opt);
  });
}

function resetStudy() {
  const cards = decks[currentDeck] || [];
  order = cards.map((_, i) => i);
  cardIndex = 0;
  correctCount = 0;
  wrongCount = 0;
  if (shuffled) order.sort(() => Math.random() - 0.5);
  flashcard.classList.remove('flipped');
  showCard();
}

function showCard() {
  const cards = decks[currentDeck] || [];
  if (!cards.length) { frontFace.textContent = 'No cards in this deck.'; backFace.textContent = ''; return; }
  const card = cards[order[cardIndex]];
  frontFace.textContent = card.front;
  backFace.textContent  = card.back;
  flashcard.classList.remove('flipped');
  cardProgress.textContent = `${cardIndex + 1} / ${cards.length}`;
  deckScore.textContent = `✅ ${correctCount}  ❌ ${wrongCount}`;
}

function flipCard() { flashcard.classList.toggle('flipped'); }

function markCard(correct) {
  if (correct) correctCount++; else wrongCount++;
  navigate(1);
}

function navigate(dir) {
  const len = (decks[currentDeck] || []).length;
  cardIndex = (cardIndex + dir + len) % len;
  showCard();
}

function toggleShuffle() {
  shuffled = !shuffled;
  document.getElementById('shuffleBtn').style.color = shuffled ? '#58a6ff' : '';
  resetStudy();
}

function createDeck() {
  const name = prompt('Deck name:')?.trim();
  if (!name) return;
  if (decks[name]) { alert('Deck already exists.'); return; }
  decks[name] = [];
  saveDecks();
  currentDeck = name;
  populateDeckSelect();
  resetStudy();
}

function switchView(view) {
  studyView.classList.toggle('hidden', view !== 'study');
  editView.classList.toggle('hidden', view !== 'edit');
  studyNavBtn.classList.toggle('active', view === 'study');
  editNavBtn.classList.toggle('active', view === 'edit');
  if (view === 'edit') renderEditView();
}

function renderEditView() {
  document.getElementById('editDeckName').textContent = currentDeck;
  const list = document.getElementById('cardList');
  list.innerHTML = '';
  (decks[currentDeck] || []).forEach((card, i) => {
    const div = document.createElement('div');
    div.className = 'card-item';
    div.innerHTML = `<span>${card.front}</span><span class="sep">→</span><span>${card.back}</span>`;
    const del = document.createElement('button');
    del.textContent = '✕';
    del.addEventListener('click', () => { decks[currentDeck].splice(i, 1); saveDecks(); renderEditView(); resetStudy(); });
    div.appendChild(del);
    list.appendChild(div);
  });
}

function addCard() {
  const front = document.getElementById('newFront').value.trim();
  const back  = document.getElementById('newBack').value.trim();
  if (!front || !back) return alert('Please fill in both sides.');
  decks[currentDeck].push({ front, back });
  saveDecks();
  document.getElementById('newFront').value = '';
  document.getElementById('newBack').value = '';
  renderEditView();
  resetStudy();
}
