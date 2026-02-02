// =========================
// DATA: 4+ arrays met objecten
// =========================
const broth = [
  { naam: "Tonkotsu", emoji: "🐷🥛", rating: 5 },
  { naam: "Shoyu", emoji: "🍶🟤", rating: 4 },
  { naam: "Miso", emoji: "🫘🍲", rating: 4 },
  { naam: "Shio", emoji: "🧂🌊", rating: 3 },
];

const noodles = [
  { naam: "Thin straight", emoji: "〰️", rating: 4 },
  { naam: "Thick wavy", emoji: "🍜", rating: 5 },
  { naam: "Udon-style", emoji: "➰", rating: 4 },
  { naam: "Rice noodles", emoji: "🌾", rating: 3 },
];

const toppings = [
  { naam: "Chashu pork", emoji: "🥓", rating: 5 },
  { naam: "Soft egg", emoji: "🥚", rating: 4 },
  { naam: "Nori", emoji: "🌿", rating: 3 },
  { naam: "Bamboo shoots", emoji: "🎋", rating: 3 },
  { naam: "Corn", emoji: "🌽", rating: 2 },
  { naam: "Kimchi", emoji: "🥬", rating: 4 },
];

const spiceLevel = [
  { naam: "Mild", emoji: "🙂", rating: 1, spice: 1 },
  { naam: "Medium", emoji: "🌶️", rating: 2, spice: 2 },
  { naam: "Hot", emoji: "🔥", rating: 3, spice: 3 },
  { naam: "Inferno", emoji: "☄️", rating: 4, spice: 4 },
];

// Bonus: “special touch” (optioneel extra categorie)
const specialTouch = [
  { naam: "Garlic oil", emoji: "🧄🛢️", rating: 3 },
  { naam: "Black sesame", emoji: "⚫🌰", rating: 2 },
  { naam: "Yuzu zest", emoji: "🍋✨", rating: 4 },
  { naam: "Butter bomb", emoji: "🧈💥", rating: 3 },
];

// =========================
// DOM refs
// =========================
const cookBtn = document.getElementById("cookBtn");
const specialBtn = document.getElementById("specialBtn");
const currentBowlEl = document.getElementById("currentBowl");
const specialListEl = document.getElementById("specialList");
const favoritesEl = document.getElementById("favorites");

// Favorieten in memory (array)
let favorites = [];

// =========================
// Helpers
// =========================
function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeBowl() {
  const b = pickRandom(broth);
  const n = pickRandom(noodles);
  const t = pickRandom(toppings);
  const s = pickRandom(spiceLevel);
  const x = pickRandom(specialTouch);

  // Bonus score: ratings + spice
  const score = b.rating + n.rating + t.rating + s.rating + (s.spice ?? 0) + x.rating;

  return {
    broth: b,
    noodles: n,
    toppings: t,
    spice: s,
    special: x,
    score,
    // id om duplicates in favorieten te verminderen
    id: `${b.naam}|${n.naam}|${t.naam}|${s.naam}|${x.naam}`
  };
}

function bowlSentence(bowl) {
  return `${bowl.broth.naam} ${bowl.broth.emoji} + ${bowl.noodles.naam} ${bowl.noodles.emoji} + ${bowl.toppings.naam} ${bowl.toppings.emoji} + ${bowl.spice.naam} ${bowl.spice.emoji} + ${bowl.special.naam} ${bowl.special.emoji}`;
}

// =========================
// Render functies
// =========================
function renderCurrentBowl(bowl) {
  currentBowlEl.classList.remove("muted");
  currentBowlEl.innerHTML = `
    <div class="bowl-title">🍜 Jouw ramen bowl</div>

    <div class="row">
      <span class="pill">Broth: ${bowl.broth.emoji} ${bowl.broth.naam} (⭐${bowl.broth.rating})</span>
      <span class="pill">Noodles: ${bowl.noodles.emoji} ${bowl.noodles.naam} (⭐${bowl.noodles.rating})</span>
      <span class="pill">Topping: ${bowl.toppings.emoji} ${bowl.toppings.naam} (⭐${bowl.toppings.rating})</span>
      <span class="pill">Spice: ${bowl.spice.emoji} ${bowl.spice.naam} (⭐${bowl.spice.rating}, 🌶️${bowl.spice.spice})</span>
      <span class="pill">Special: ${bowl.special.emoji} ${bowl.special.naam} (⭐${bowl.special.rating})</span>
    </div>

    <div class="score">Ramen score: ${bowl.score} 🏆</div>
    <div class="muted" style="margin-top:8px;">${bowlSentence(bowl)}</div>

    <div class="actions">
      <button id="favBtn" class="btn small">Save as favorite ⭐</button>
      <button id="rerollBtn" class="btn btn-ghost small">Reroll 🔁</button>
    </div>
  `;

  // events op dynamische knoppen
  document.getElementById("favBtn").addEventListener("click", () => addFavorite(bowl));
  document.getElementById("rerollBtn").addEventListener("click", () => {
    const newBowl = makeBowl();
    renderCurrentBowl(newBowl);
  });
}

function renderSpecials(bowls) {
  specialListEl.classList.remove("muted");
  specialListEl.innerHTML = bowls.map((bowl, idx) => `
    <div class="item">
      <div class="item-header">
        <div class="item-name">Chef’s Bowl #${idx + 1} — score ${bowl.score}</div>
        <button class="icon-btn" data-fav-id="${bowl.id}">⭐</button>
      </div>
      <div class="muted">${bowlSentence(bowl)}</div>
    </div>
  `).join("");

  // Loop: event listeners op alle ster knoppen
  const favBtns = specialListEl.querySelectorAll("[data-fav-id]");
  favBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-fav-id");
      const bowl = bowls.find(b => b.id === id);
      if (bowl) addFavorite(bowl);
    });
  });
}

function renderFavorites() {
  if (favorites.length === 0) {
    favoritesEl.classList.add("muted");
    favoritesEl.textContent = "Nog geen favorieten opgeslagen.";
    return;
  }

  favoritesEl.classList.remove("muted");
  favoritesEl.innerHTML = favorites.map((bowl, idx) => `
    <div class="item">
      <div class="item-header">
        <div class="item-name">Favoriet #${idx + 1} — score ${bowl.score}</div>
        <button class="icon-btn" data-remove-id="${bowl.id}">✖</button>
      </div>
      <div class="muted">${bowlSentence(bowl)}</div>
    </div>
  `).join("");

  // remove knoppen
  favoritesEl.querySelectorAll("[data-remove-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-remove-id");
      favorites = favorites.filter(b => b.id !== id);
      renderFavorites();
    });
  });
}

function addFavorite(bowl) {
  // Geen duplicates
  const exists = favorites.some(b => b.id === bowl.id);
  if (!exists) {
    favorites.unshift(bowl); // newest bovenaan
    renderFavorites();
  }
}

// Events

cookBtn.addEventListener("click", () => {
  const bowl = makeBowl();
  renderCurrentBowl(bowl);
});

specialBtn.addEventListener("click", () => {
  // Loop: 5 random bowls in één klik
  const bowls = Array.from({ length: 5 }, () => makeBowl());
  renderSpecials(bowls);
});