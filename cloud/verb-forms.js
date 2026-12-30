// Verb conjugations for every verb in the AMERGO banks: present, past
// simple, past participle. Irregular verbs are listed explicitly;
// regular verbs follow the standard -ed spelling rules. Meanings come
// from the vocabulary banks themselves.
const IRREGULAR = {
  be: ['was', 'been'], become: ['became', 'become'], begin: ['began', 'begun'],
  bend: ['bent', 'bent'], bite: ['bit', 'bitten'], blow: ['blew', 'blown'],
  break: ['broke', 'broken'], bring: ['brought', 'brought'], build: ['built', 'built'],
  buy: ['bought', 'bought'], catch: ['caught', 'caught'], choose: ['chose', 'chosen'],
  come: ['came', 'come'], cost: ['cost', 'cost'], cut: ['cut', 'cut'],
  dig: ['dug', 'dug'], do: ['did', 'done'], draw: ['drew', 'drawn'],
  drink: ['drank', 'drunk'], drive: ['drove', 'driven'], eat: ['ate', 'eaten'],
  fall: ['fell', 'fallen'], feed: ['fed', 'fed'], feel: ['felt', 'felt'],
  fight: ['fought', 'fought'], find: ['found', 'found'], fly: ['flew', 'flown'],
  forget: ['forgot', 'forgotten'], forgive: ['forgave', 'forgiven'],
  get: ['got', 'got'], give: ['gave', 'given'], go: ['went', 'gone'],
  grow: ['grew', 'grown'], have: ['had', 'had'], hear: ['heard', 'heard'],
  hide: ['hid', 'hidden'], hold: ['held', 'held'], hurt: ['hurt', 'hurt'],
  keep: ['kept', 'kept'], know: ['knew', 'known'], lay: ['laid', 'laid'],
  lead: ['led', 'led'], leap: ['leapt', 'leapt'], learn: ['learnt', 'learnt'],
  leave: ['left', 'left'], lend: ['lent', 'lent'], let: ['let', 'let'],
  lose: ['lost', 'lost'], make: ['made', 'made'], mean: ['meant', 'meant'],
  meet: ['met', 'met'], misunderstand: ['misunderstood', 'misunderstood'],
  overcome: ['overcame', 'overcome'], pay: ['paid', 'paid'], put: ['put', 'put'],
  read: ['read', 'read'], ride: ['rode', 'ridden'], ring: ['rang', 'rung'],
  rise: ['rose', 'risen'], run: ['ran', 'run'], say: ['said', 'said'],
  see: ['saw', 'seen'], sell: ['sold', 'sold'], send: ['sent', 'sent'],
  shake: ['shook', 'shaken'], shine: ['shone', 'shone'], shoot: ['shot', 'shot'],
  shut: ['shut', 'shut'], sing: ['sang', 'sung'], sit: ['sat', 'sat'],
  sleep: ['slept', 'slept'], smell: ['smelt', 'smelt'], speak: ['spoke', 'spoken'],
  spend: ['spent', 'spent'], stand: ['stood', 'stood'], steal: ['stole', 'stolen'],
  swim: ['swam', 'swum'], take: ['took', 'taken'], teach: ['taught', 'taught'],
  tear: ['tore', 'torn'], tell: ['told', 'told'], think: ['thought', 'thought'],
  throw: ['threw', 'thrown'], understand: ['understood', 'understood'],
  wake: ['woke', 'woken'], wear: ['wore', 'worn'], win: ['won', 'won'],
  write: ['wrote', 'written'],
  beat: ['beat', 'beaten'], broadcast: ['broadcast', 'broadcast'],
  creep: ['crept', 'crept'], dream: ['dreamt', 'dreamt'],
  forbid: ['forbade', 'forbidden'], freeze: ['froze', 'frozen'],
  hang: ['hung', 'hung'], kneel: ['knelt', 'knelt'],
  prove: ['proved', 'proven'], seek: ['sought', 'sought'],
  sew: ['sewed', 'sewn'], sink: ['sank', 'sunk'], slide: ['slid', 'slid'],
  sow: ['sowed', 'sown'], spell: ['spelt', 'spelt'], spill: ['spilt', 'spilt'],
  spin: ['spun', 'spun'], split: ['split', 'split'], spread: ['spread', 'spread'],
  stick: ['stuck', 'stuck'], strike: ['struck', 'struck'],
  sweep: ['swept', 'swept'], swing: ['swung', 'swung'],
};

const REGULAR_EXCEPTIONS = {
  travel: 'travelled', cancel: 'cancelled', prefer: 'preferred',
  practise: 'practised', practice: 'practised',
};

function regularPast(word) {
  if (REGULAR_EXCEPTIONS[word]) return REGULAR_EXCEPTIONS[word];
  if (/e$/.test(word)) return word + 'd';
  if (/[^aeiou]y$/.test(word)) return word.slice(0, -1) + 'ied';
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(word) && word.length <= 5) return word + word.slice(-1) + 'ed';
  return word + 'ed';
}

export function verbForms(verb) {
  const clean = String(verb || '').trim().toLowerCase();
  const [head, ...rest] = clean.split(' ');
  const tail = rest.length ? ' ' + rest.join(' ') : '';
  const irregular = IRREGULAR[head];
  const past = irregular ? irregular[0] : regularPast(head);
  const participle = irregular ? irregular[1] : past;
  return { present: clean, past: past + tail, participle: participle + tail };
}
