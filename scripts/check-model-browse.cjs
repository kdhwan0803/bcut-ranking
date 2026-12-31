const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const api = require('../model-page-data.js');
const browse = require('../model-browse-pilot.js');
const root = path.resolve(__dirname, '..');
const dateArg = process.argv.indexOf('--date');
const date = dateArg < 0 ? api.today() : process.argv[dateArg + 1];
const fixture = { works: {
  1: { models: ['테스트'], pub: '2026-10-01', title: '사진', vid: 0 },
  2: { models: ['테스트'], pub: '2026-10-10', title: '영상', vid: 1 },
  3: { models: ['테스트'], pub: '2026-10-10', title: '사진 + 영상', vid: true },
  4: { models: ['테스트'], pub: '2026-10-11', title: '예정작', vid: 0 },
  5: { models: ['테스트'], pub: '2026-10-10', title: '비공개', status: 'hidden', vid: 1 }
}, weeks: [
  { date: '2026-10-01', ranking: ['4', '1', '2'] },
  { date: '2026-10-05', ranking: ['1', '2'] },
  { date: '2026-10-12', ranking: ['3'] },
  { date: 'invalid', ranking: ['3'] }
] };
const state = api.summary(fixture, '테스트', '2026-10-10');
const info = browse.seed(state, fixture), before = JSON.stringify(info);
const ids = items => items.map(item => item.id);
assert.deepEqual(ids(info.items), ['3', '2', '1']);
assert.deepEqual(ids(browse.ordered(info.items, 'photo', 'latest')), ['1']);
assert.deepEqual(ids(browse.ordered(info.items, 'video', 'latest')), ['3', '2']);
assert.deepEqual(ids(browse.ordered(info.items, 'all', 'popular')), ['1', '2', '3']);
assert.equal(info.items.find(item => item.id === '1').rank, 1);
assert.equal(info.items.find(item => item.id === '3').rank, null, 'future/invalid weekly records do not rank released works');
assert.deepEqual(ids(browse.ordered(info.items.map(item => ({ ...item, rank: 2 })), 'all', 'popular')), ['3', '2', '1']);
assert.equal(JSON.stringify(info), before, 'filtering and sorting do not change the catalogue or seed');
assert.equal(browse.video({ vid: '1' }), true);
assert.equal(browse.video({ vid: '0', title: 'VIDEO' }), false, 'use the same explicit video flag as gallery badges');
assert.deepEqual(browse.ordered([], 'video', 'popular'), []);
assert.deepEqual(browse.fromURL('https://bcutrank.com/models/seuli.html?format=video&sort=popular'), {filter:'video',sort:'popular'});
assert.deepEqual(browse.fromURL('https://bcutrank.com/models/seuli.html?format=bad&sort=bad'), {filter:'all',sort:'latest'});
const shared = new URL(browse.listURL('https://bcutrank.com/models/seuli.html?utm_source=test&preview=1#grid','photo','popular'));
assert.equal(shared.searchParams.get('utm_source'),'test'); assert.equal(shared.searchParams.get('preview'),'1');
assert.equal(shared.hash,'#model-browse'); assert.equal(shared.searchParams.get('format'),'photo');
assert.equal(shared.searchParams.get('sort'),'popular');
const defaults = new URL(browse.listURL(shared.href,'all','latest'));
assert(!defaults.searchParams.has('format')); assert(!defaults.searchParams.has('sort'));
const destination = new URL(browse.workURL('https://bcutrank.com/?w=2274','seuli','video','popular',new URLSearchParams('preview=1')));
assert.equal(destination.searchParams.get('mb_model'),'seuli'); assert.equal(destination.searchParams.get('mb_format'),'video');
assert.equal(destination.searchParams.get('mb_sort'),'popular'); assert.equal(destination.searchParams.get('w'),'2274');
assert.equal(destination.searchParams.get('preview'),'1');
assert.equal(browse.workURL('https://example.com/?w=2274','seuli','video','popular',new URLSearchParams()),'https://example.com/?w=2274');
assert.equal(browse.workURL('https://bcutrank.com/?w=2274','other','video','popular',new URLSearchParams()),'https://bcutrank.com/?w=2274');
// Static work pages keep their address: no list context is added, only the inspection flags.
assert.equal(browse.workURL('https://bcutrank.com/works/2274.html','seuli','video','popular',new URLSearchParams()),'https://bcutrank.com/works/2274.html');
assert.equal(browse.workURL('https://bcutrank.com/works/2274.html','seuli','video','popular',new URLSearchParams('measure=1')),'https://bcutrank.com/works/2274.html?measure=1');
assert.equal(browse.workURL('https://bcutrank.com/works/2274.html','other','video','popular',new URLSearchParams('measure=1')),'https://bcutrank.com/works/2274.html');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data.json'), 'utf8'));
const pilots = {"donggeuran":"동그란","seuli":"슬이","bakseoi":"박서이","jyu":"쥬","iyeonu":"이연우","gangingyeong":"강인경","jangeunbi":"장은비","gyeoudi":"겨우디","yudi":"유디","bakminjeong":"박민정","chelseola":"첼설아","sekming":"섹밍","yeha":"예하","sonyeeun":"손예은","babiang":"바비앙","choesehui":"최세희","simyui":"심유이","chaesol":"채솔","eunji":"은지","momorina":"모모리나","igyuyeong":"이규영","myua":"뮤아","hanjina":"한지나","yeonabi":"여나비","suji":"수지","aesuni":"애순이","bichberi":"빛베리","goara":"고아라","choyeon":"초연","yuna":"유나","elra":"엘라","yunyeongseo":"윤영서","gimgapju":"김갑주","baksumin":"박수민","ari":"아리","jjudi":"쭈디","choi":"초이","yelrang":"옐랑","huiya":"희야","bora":"보라","geurin":"그린","bakjiyeon":"박지연","oeundam":"오은담","hari":"하리","yeonsu":"연수","bakgeunna":"박근나","gangseonhye":"강선혜","egeoni":"E거니","ina":"이나","syu":"슈","juju":"주주","gimeunji":"김은지","hyerin":"혜린","saeha":"새하","gimseolhwa":"김설화","janghyeseon":"장혜선","ryeoni":"려니","tori":"토리","chaea":"채아","hina":"히나","yunjiyun":"윤지윤","jirin":"지린","gimyeonji":"김연지","momorinaofficial":"모모리나official","eilri":"에일리","joa":"조아","hassomang":"핫소망","soeun":"소은","yeonyuneko":"연유네코","gimseoa":"김서아","jeonjieun":"전지은","edayeon":"E다연","joion":"조이온","riri":"리리","kkuppu":"꾸뿌","hayuna":"하윤아","sunsu":"순수","eunyuhwa":"은유화","yujin":"유진","eomsangmi":"엄상미","gimjiyeon":"김지연","sinsaerom":"신새롬","gimsohui":"김소희","belbet":"벨벳","isihyeon":"이시현","yeri":"예리","eunsu":"은수","iyerin":"이예린","bakbyeol":"박별","yujuda":"유주다","choyeongi":"초영이","bakboreum":"박보름","seoyeojin":"서여진","hanseoa":"한서아","tasya":"타샤","chayuni":"차유니","jubin":"주빈","soi":"소이","myojeong":"묘정","ichaeha":"이채하","gimjina":"김진아","jini":"지니","nojihye":"노지혜","ihaein":"이해인","ringgolyn":"링고lyn","anjihyeon":"안지현","iyujin":"이유진","choehyeyeon":"최혜연","ihani":"이하니","iayun":"이아윤","yanghyewon":"양혜원","cheonga":"청아","yunseolhwa":"윤설화","jia":"지아","tapcheri":"탑체리","pyuding":"퓨딩","kira":"키라","yenabi":"예나비","yerisu":"예리수","ssobeulri":"쏘블리","jea":"제아","pyuri":"퓨리","gimnajeong":"김나정","bakcheonga":"박청아","chaeryeong":"채령","doyuri":"도유리","gimjiye":"김지예","gimsehwa":"김세화","ian":"이안","iayeong":"이아영","isoyun":"이소윤","jueun":"주은","jyoyakki":"죠야끼","miru":"미루","ria":"리아","seohyeonsuk":"서현숙","seojia":"서지아","sian":"시안"};
const counts = {};
for (const file of fs.readdirSync(path.join(root, 'models')).filter(file => file.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(root, 'models', file), 'utf8');
  const slug = file.slice(0, -5);
  if (Object.hasOwn(pilots, slug)) {
    const real = browse.seed(api.summary(data, pilots[slug], date), data);
    counts[slug] = { total: real.items.length, photos: real.items.filter(item => !item.video).length, videoIncluding: real.items.filter(item => item.video).length };
    const seed = JSON.parse(html.match(/<script id="model-browse-state" type="application\/json">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(seed, real);
    assert.equal((html.match(/id="model-browse"/g) || []).length, 1);
    assert.equal((html.match(/id="model-browse-css"/g) || []).length, 1);
    assert.equal((html.match(/src="\.\.\/model-browse-pilot\.js"/g) || []).length, 1);
    assert.equal((html.match(/data-work-id="/g) || []).length, real.items.length);
    assert(html.includes('aria-label="화보 필터와 정렬" hidden'), 'without JS the full static gallery remains available');
    assert.equal((html.match(/id="model-browse-share"/g)||[]).length,1);
    assert(html.indexOf('src="../model-browse-pilot.js"') < html.indexOf('src="../model-page.js"'), 'bind controls before the existing refresh');
    assert(html.includes('href="#grid"'), 'the static gallery shortcut works without JavaScript');
    assert(html.includes('data-model-pilot="' + slug + '"'), 'existing latest-work pilot remains enabled');
    assert(html.includes('src="../thumbnail-fallback.js"'), 'thumbnail failure handling remains enabled');
    if (slug === 'bakseoi') assert(html.includes('data-model-speed="1"'), 'mobile speed pilot remains enabled');
  } else assert(!html.includes('model-browse-pilot.js') && !html.includes('id="model-browse"'), file + ': pilot scope');
}
assert.deepEqual(Object.keys(counts).sort(), Object.keys(pilots).sort(), 'all three representative model pages are generated');
console.log(JSON.stringify({ result: 'PASS', modelBrowsePilots: counts, scenarios: ['photo/video flags', 'published only', 'future and invalid rankings', 'best weekly rank', 'rank/date ties', 'immutable sorting', 'empty results', 'URL restore and invalid values', 'share URL preserves other parameters', 'work context and preview propagation', 'no-JS gallery', 'three-model scope and existing features'] }));
