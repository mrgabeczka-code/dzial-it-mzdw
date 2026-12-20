// Walidator spójności fabuły. Uruchom z głównego folderu gry:
//   node tools/validate-story.mjs                 (bez argumentów: jeśli istnieje story/core.js, ładuje
//                                                  core.js i dalej pliki z story/ w kolejności aktów;
//                                                  w przeciwnym razie sprawdza stare story.js)
//   node tools/validate-story.mjs a.js b.js ...   (ładuje podane pliki po kolei do jednego środowiska)
// Nic nie instaluje, nie modyfikuje plików, wymaga tylko Node.js.
import fs from "node:fs";
import vm from "node:vm";

const ORDER = ["core", "prolog", "akt1", "akt2", "akt3", "akt3b", "akt4", "akt5", "epilog", "aneks"];
let storyFiles = process.argv.slice(2);
if (!storyFiles.length) {
  if (fs.existsSync("story/core.js")) {
    const present = fs.readdirSync("story").filter((f) => f.endsWith(".js")).map((f) => f.replace(/\.js$/, ""));
    const known = ORDER.filter((n) => present.includes(n));
    const extra = present.filter((n) => !ORDER.includes(n)).sort();
    storyFiles = [...known, ...extra].map((n) => `story/${n}.js`);
  } else storyFiles = ["story.js"];
}
const storyFile = storyFiles.join(" + ");
const load = (files) => {
  const sandbox = { window: {}, console };
  vm.createContext(sandbox);
  for (const file of [].concat(files)) {
    vm.runInContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
  }
  return sandbox.window;
};

const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const dataWin = load("data.js");
const storyWin = load(storyFiles);
const S = storyWin.MZDW_STORY;
const D = dataWin.MZDW_DATA;
if (!S) { console.error(`BŁĄD: ${storyFile} nie ustawia window.MZDW_STORY`); process.exit(1); }
if (!D) { console.error("BŁĄD: data.js nie ustawia window.MZDW_DATA"); process.exit(1); }

const roomIds = new Set(D.FLOORS.flatMap((f) => f.rooms.map((r) => r.id)));
const heroIds = new Set(D.HEROES.map((h) => h.id));
const questIds = new Set(S.QUESTS.map((q) => q.id));
const actNums = new Set(S.ACTS.map((a) => a.num));
const dlg = S.DIALOGUES || {};
const clues = S.CLUES || {};
const endings = S.ENDINGS || {};
const minigameRegistry = process.env.MINIGAMES ? new Set(process.env.MINIGAMES.split(",")) : null;

// duplikaty ID zadań
const seen = new Set();
for (const q of S.QUESTS) { if (seen.has(q.id)) err(`Zduplikowane ID zadania: ${q.id}`); seen.add(q.id); }

for (const q of S.QUESTS) {
  const at = `zadanie ${q.id}`;
  if (!actNums.has(q.act)) err(`${at}: act=${q.act} nie istnieje w ACTS`);
  if (q.roomId && !roomIds.has(q.roomId)) err(`${at}: roomId "${q.roomId}" nie istnieje w data.js`);
  for (const n of q.next || []) if (!questIds.has(n)) err(`${at}: next "${n}" nie istnieje`);
  for (const key of ["dialogueId", "introDialogueId", "outroDialogueId"]) {
    if (q[key] && !dlg[q[key]]) err(`${at}: ${key} "${q[key]}" nie ma w DIALOGUES`);
  }
  for (const h of q.recommended || []) if (!heroIds.has(h)) err(`${at}: recommended zawiera nieznanego bohatera "${h}"`);
  if (q.sceneHeroes !== undefined) {
    if (!Array.isArray(q.sceneHeroes) || !q.roomId) err(`${at}: sceneHeroes wymaga tablicy i roomId`);
    else for (const h of q.sceneHeroes) {
      if (!heroIds.has(h)) err(`${at}: sceneHeroes zawiera nieznanego bohatera "${h}"`);
    }
  }
  if (q.forbidHeroId && !heroIds.has(q.forbidHeroId)) err(`${at}: forbidHeroId "${q.forbidHeroId}" nieznany`);
  if (q.kind === "dialogue" && !q.dialogueId) err(`${at}: kind=dialogue bez dialogueId`);
  if (q.kind === "minigame" && !q.minigame) err(`${at}: kind=minigame bez pola minigame`);
  if (minigameRegistry && q.minigame && !minigameRegistry.has(q.minigame)) warn(`${at}: minigra "${q.minigame}" nie na liście MINIGAMES`);
}

const referencedDialogues = new Set(
  S.QUESTS.flatMap((q) => [q.dialogueId, q.introDialogueId, q.outroDialogueId].filter(Boolean))
);
function validateLine(line, at) {
  if (typeof line === "string") return;
  if (!line || typeof line !== "object" || typeof line.text !== "string" || !line.text.trim() ||
      typeof line.speaker !== "string" || !line.speaker.trim()) {
    err(`${at}: wymagana treść i nazwa rozmówcy`);
    return;
  }
  if (line.avatarHero && !heroIds.has(line.avatarHero)) err(`${at}: avatarHero "${line.avatarHero}" nieznany`);
}

for (const [id, d] of Object.entries(dlg)) {
  const at = `dialog ${id}`;
  if (!Array.isArray(d.lines) || !d.lines.length) err(`${at}: brak lines`);
  else d.lines.forEach((line, i) => validateLine(line, `${at}, kwestia #${i + 1}`));
  if (d.avatarHero && !heroIds.has(d.avatarHero)) err(`${at}: avatarHero "${d.avatarHero}" nieznany`);
  if (!referencedDialogues.has(id)) warn(`${at}: żadne zadanie go nie używa`);
  (d.choices || []).forEach((c, i) => {
    const cat = `${at}, wybór #${i + 1}`;
    if (c.clue && !clues[c.clue]) err(`${cat}: clue "${c.clue}" nie ma w CLUES`);
    if (c.requireClue && !clues[c.requireClue]) err(`${cat}: requireClue "${c.requireClue}" nie ma w CLUES`);
    if (c.ending && !endings[c.ending]) err(`${cat}: ending "${c.ending}" nie ma w ENDINGS`);
    if (!c.label) err(`${cat}: brak label`);
    if (Array.isArray(c.reply)) {
      if (!c.reply.length) err(`${cat}: pusta odpowiedź`);
      c.reply.forEach((line, j) => validateLine(line, `${cat}, odpowiedź #${j + 1}`));
    } else if (c.reply !== undefined) validateLine(c.reply, `${cat}, odpowiedź`);
  });
}

for (const [id, c] of Object.entries(clues)) {
  if (c.id !== id) err(`trop ${id}: pole id="${c.id}" różni się od klucza`);
  if (!c.title || !c.desc) err(`trop ${id}: brak title/desc`);
}

// zadania nieosiągalne: żadne nie wskazuje na nie w next i nie są pierwsze w swoim akcie
const targeted = new Set(S.QUESTS.flatMap((q) => q.next || []));
const firstQuest = S.QUESTS[0]?.id;
for (const q of S.QUESTS) {
  if (q.type === "main" && q.id !== firstQuest && !targeted.has(q.id)) warn(`zadanie ${q.id}: nikt na nie nie wskazuje (next)`);
}

console.log(`Plik: ${storyFile}`);
console.log(`Akty: ${S.ACTS.length} | Zadania: ${S.QUESTS.length} | Dialogi: ${Object.keys(dlg).length} | Tropy: ${Object.keys(clues).length} | Zakończenia: ${Object.keys(endings).length}`);
warns.forEach((w) => console.log("  uwaga:", w));
errors.forEach((e) => console.log("  BŁĄD :", e));
console.log(errors.length ? `\nWYNIK: ${errors.length} błędów` : "\nWYNIK: OK (0 błędów)");
process.exit(errors.length ? 1 : 0);
