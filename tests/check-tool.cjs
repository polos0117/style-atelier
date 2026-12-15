/* 검사 고르개(shared/tools/check.cjs → 공방 tools/check.cjs, 2026-12-15 사용자 「검사 비율 줄여줘」) — 임시 저장소에서:
   바꾼 파일에 걸린 검사만 · 주석에 적힌 이름은 안 따라감 · 무거운 검사는 짝 파일이 바뀔 때만(읽는 무거운 검사 둘 이하 · pair · 같은 이름) · 환경 변수 없으면 건너뜀 ·
   같은 입력으로 통과한 것은 건너뜀 · 실패는 1로 끝나고 기억 안 함 ·
   기록 파일(docs/PATCH.md)은 직접 적은 검사만 · 폴더 통째(more) · 도우미(skip) · 커밋한 뒤에도 origin/main 과 견줌 · 손으로 준 파일 · --why · --all
   Run: node tests/check-tool.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process'), assert = require('node:assert/strict');
const TOOL = path.join(__dirname, '..', 'shared', 'tools', 'check.cjs');
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'check-tool-'));
const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(D, f)), { recursive: true }); fs.writeFileSync(path.join(D, f), t); };
const git = (...a) => cp.execFileSync('git', a, { cwd: D, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const ENV = { ...process.env }; delete ENV.CHECK_ROOT; delete ENV.CHECK_TOOL_ENV_X;
const run = (...a) => { const r = cp.spawnSync(process.execPath, [path.join(D, 'tools/check.cjs'), ...a], { cwd: os.tmpdir(), encoding: 'utf8', env: ENV }); return { code: r.status, out: r.stdout + r.stderr }; };
const picked = o => (o.match(/^(?:  |PASS |FAIL )tests\/\S+/gm) || []).map(x => x.trim().replace(/^(?:PASS|FAIL) /, '')).sort().join(' ');
try {
  put('tools/check.cjs', fs.readFileSync(TOOL));
  put('lib/a.js', 'var A = 1; /* tools/t.cjs 는 주석일 뿐 */\n');
  put('lib/log.js', "var PATH = 'docs/PATCH.md';\n");
  for (const k of ['a', 'b', 'c']) put('data/' + k + '.json', '{"ok":true}\n');
  put('docs/PATCH.md', '# 기록\n');
  put('tools/t.cjs', "// data/a.json 은 주석\nconst fs = require('node:fs'), path = require('node:path');\nJSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'b.json'), 'utf8'));\nconst re = /['\"]/, glob = 'tests/*.cjs';   /* data/c.json 도 주석 */\n");
  const body = files => "const fs = require('node:fs'), path = require('node:path'), R = path.join(__dirname, '..');\n" + files.map(f => "if (/bad/.test(fs.readFileSync(path.join(R, '" + f + "'), 'utf8'))) { console.error('깨짐 " + f + "'); process.exit(1); }\n").join('');
  put('tests/a.cjs', body(['data/a.json', 'lib/a.js']));
  put('tests/b.cjs', "require('node:child_process').execFileSync(process.execPath, [require('node:path').join(__dirname, '..', 'tools', 't.cjs')]);\n");
  put('tests/h.cjs', body(['data/c.json', 'lib/a.js']));
  put('tests/p.cjs', body(['docs/PATCH.md']));
  put('tests/s.cjs', body(['lib/log.js']));
  put('tests/split.cjs', "const fs = require('node:fs');\nfor (const n of ['c']) JSON.parse(fs.readFileSync(__dirname + '/../' + 'data/' + n + '.json', 'utf8'));\n");
  put('tests/dir.cjs', "const fs = require('node:fs'), path = require('node:path');\nfs.readdirSync(path.join(__dirname, '..', 'data'));\n");
  put('tests/helper.cjs', 'process.exit(3);\n');
  put('tests/py.py', "import pathlib\nassert 'bad' not in (pathlib.Path(__file__).parent.parent / 'data' / 'b.json').read_text()\n");
  put('lib/shared.js', 'var S = 1;\n'); put('lib/h3.js', 'var H = 1;\n');
  for (const k of ['h2', 'h3', 'h4']) put('tests/' + k + '.cjs', body(['lib/shared.js', 'lib/h3.js']));
  put('tests/env.cjs', body(['data/b.json']));
  put('tests/check.json', JSON.stringify({ heavy: { 'h.cjs': 99, 'h2.cjs': 20, 'h3.cjs': 20, 'h4.cjs': 20 }, pair: { 'lib/sha*.js': ['h2*'] }, needs: { 'env.cjs': ['CHECK_TOOL_ENV_X'] }, skip: ['helper.cjs'], more: { 'dir.cjs': ['data/**'] } }));
  git('init', '-q', '-b', 'work'); git('add', '-A');
  git('-c', 'user.name=t', '-c', 'user.email=t@example.com', 'commit', '-q', '-m', 'first');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');

  let r = run();
  assert(r.code === 0 && /바뀐 파일 0/.test(r.out) && /돌릴 검사 없음/.test(r.out), '바뀐 것이 없으면 안 돌린다: ' + r.out);

  /* 자료 하나 — 그 자료를 읽는 검사만. 주석에만 적힌 도구(b)는 아니다 */
  put('data/a.json', '{"ok":true,"n":1}\n');
  r = run('--list');
  assert.equal(picked(r.out), 'tests/a.cjs tests/dir.cjs', '자료 a → a · dir(폴더 통째): ' + r.out);
  r = run();
  assert(r.code === 0 && /PASS tests\/a\.cjs/.test(r.out) && /결과: 통과 2 · 실패 0/.test(r.out), '돌려서 통과: ' + r.out);
  r = run();
  assert(r.code === 0 && /돌린다 0 · 이미 통과 2/.test(r.out) && !/PASS/.test(r.out), '같은 입력이면 다시 안 돌린다: ' + r.out);
  r = run('--again');
  assert(/결과: 통과 2/.test(r.out), '--again 은 다시: ' + r.out);

  /* 커밋해도 origin/main 과 견주니 그대로 걸리고, 통과 기억도 그대로 */
  git('add', '-A'); git('-c', 'user.name=t', '-c', 'user.email=t@example.com', 'commit', '-q', '-m', 'second');
  r = run('--list');
  assert(/바뀐 파일 1/.test(r.out) && /이미 통과 2/.test(r.out), '커밋한 뒤에도 갈라진 곳과 견준다: ' + r.out);

  /* 도구가 읽는 자료 — 도구를 부르는 검사 · 파이썬 검사 */
  put('data/b.json', '{"ok":true,"n":2}\n');
  r = run('--list');
  assert.equal(picked(r.out), 'tests/b.cjs tests/dir.cjs tests/py.py', '자료 b → b(도구를 따라감) · dir · py: ' + r.out);
  assert(/건너뜀\(환경 변수 없음\): tests\/env\.cjs\(CHECK_TOOL_ENV_X\)/.test(r.out), '환경 변수가 없으면 건너뛴다: ' + r.out);
  ENV.CHECK_TOOL_ENV_X = '1'; r = run('--list'); delete ENV.CHECK_TOOL_ENV_X;
  assert(/  tests\/env\.cjs/.test(r.out) && !/건너뜀/.test(r.out), '환경 변수가 있으면 돌린다: ' + r.out);
  r = run(); assert(r.code === 0 && /결과: 통과 3 · 실패 0/.test(r.out), 'b 통과: ' + r.out);

  /* 무거운 검사 — 자료만 바뀌면 미루고, --heavy 나 코드가 바뀌면 돌린다 */
  put('data/c.json', '{"ok":true,"n":3}\n');
  r = run('--list');
  assert(/미룸 1/.test(r.out) && /미룸\(무거운 검사[^\n]*tests\/h\.cjs\(약 99초\)/.test(r.out) && picked(r.out) === 'tests/dir.cjs tests/split.cjs', '무거운 검사는 미룬다 · 이름을 쪼개 적은 검사(split)도 걸린다: ' + r.out);
  r = run('--list', '--heavy'); assert(/  tests\/h\.cjs/.test(r.out), '--heavy 면 돌린다: ' + r.out);
  put('lib/a.js', 'var A = 2;\n');
  r = run('--list'); assert(/  tests\/h\.cjs/.test(r.out) && /  tests\/a\.cjs/.test(r.out), '코드가 바뀌면 무거운 것도: ' + r.out);
  r = run(); assert(r.code === 0 && /PASS tests\/h\.cjs/.test(r.out), '무거운 것 통과: ' + r.out);

  /* 무거운 검사 셋이 읽는 코드 — 짝만: pair 꼴(shared → h2) · 이름이 같은 것(h3.js → h3) */
  put('lib/shared.js', 'var S = 2;\n');
  r = run('--list');
  assert(picked(r.out) === 'tests/h2.cjs' && /미룸 2/.test(r.out) && /tests\/h3\.cjs\(약 20초\)/.test(r.out), '여럿이 읽는 코드는 pair 만: ' + r.out);
  r = run(); assert(r.code === 0 && /PASS tests\/h2\.cjs/.test(r.out), 'h2 통과: ' + r.out);
  put('lib/h3.js', 'var H = 2;\n');
  r = run('--list', 'lib/h3.js');
  assert.equal(picked(r.out), 'tests/h3.cjs', '이름이 같은 검사만: ' + r.out);
  r = run('--heavy'); assert(r.code === 0 && /결과: 통과 3 · 실패 0/.test(r.out), '--heavy 로 미룬 것까지: ' + r.out);

  /* 실패 — 1로 끝나고 출력 끝을 보여 주고 기억하지 않는다. 고치면 다시 돈다 */
  put('data/a.json', '{"bad":1}\n');
  r = run();
  assert(r.code === 1 && /FAIL tests\/a\.cjs/.test(r.out) && /깨짐 data\/a\.json/.test(r.out) && /실패 1 — tests\/a\.cjs/.test(r.out), '실패: ' + r.out);
  r = run('--list'); assert(/  tests\/a\.cjs/.test(r.out), '실패한 검사는 다시 걸린다: ' + r.out);
  put('data/a.json', '{"ok":true,"n":4}\n');
  r = run(); assert(r.code === 0 && /PASS tests\/a\.cjs/.test(r.out), '고친 뒤 통과: ' + r.out);

  /* 기록 파일 — 직접 적은 검사(p)만, 그 파일을 읽는 코드를 거친 검사(s)는 아니다 */
  put('docs/PATCH.md', '# 기록\n## 새 칸\n');
  r = run('--list', 'docs/PATCH.md');
  assert.equal(picked(r.out), 'tests/p.cjs', '기록 파일은 직접 적은 검사만: ' + r.out);

  /* 새 검사(아직 git 에 없음) · 걸린 검사 없는 파일 알림 · 도우미는 안 돈다 */
  put('tests/new.cjs', '\n'); put('lib/lonely.js', '\n');
  r = run('--list');
  assert(/  tests\/new\.cjs/.test(r.out) && /걸린 검사 없는 파일: lib\/lonely\.js/.test(r.out) && !/helper\.cjs/.test(r.out), '새 검사 · 걸린 검사 없는 파일: ' + r.out);

  /* --why · --all · --since */
  r = run('--why', 'b.cjs');
  assert(/tools\/t\.cjs/.test(r.out) && /data\/b\.json/.test(r.out) && !/data\/a\.json/.test(r.out) && !/data\/c\.json/.test(r.out), '--why 는 주석 속 이름을 안 센다: ' + r.out);
  r = run('--all', '--list');
  assert(/전체 13/.test(r.out) && !/helper/.test(r.out), '--all 은 도우미 빼고 전부: ' + r.out);
  git('add', '-A'); git('-c', 'user.name=t', '-c', 'user.email=t@example.com', 'commit', '-q', '-m', 'third');
  r = run('--since', 'HEAD');
  assert(/바뀐 파일 0/.test(r.out), '--since HEAD — 커밋한 뒤로 바뀐 것 없음: ' + r.out);
  console.log('PASS 검사 고르개: 바꾼 것만 · 주석 안 따라감 · 도구 따라감 · 쪼개 적은 이름 · 무거운 검사 미룸(짝만) · 환경 변수 · 이미 통과 건너뜀 · 실패 기억 안 함 · 기록 파일 · 폴더 통째 · 도우미 · 새 검사 · --why · --all');
} finally { fs.rmSync(D, { recursive: true, force: true }); }
