#!/usr/bin/env python3
"""Резервная копия вне репозитория: все ветки, незакоммиченное всех копий, материалы, переписка OpenCode.

  python3 docs/handoff/tools/backup.py            — сделать копию и проверить восстановление
  python3 docs/handoff/tools/backup.py verify DIR — только проверить
  --no-sessions — без переписки (когда OpenCode уже недоступен)
Ничего не удаляет и ничего не меняет в рабочих копиях.
"""
import glob, gzip, hashlib, json, os, re, shutil, subprocess, sys, tarfile, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
HOME = os.path.expanduser('~')
DEST = os.path.join(HOME, 'life-side-effects-backups')
# материалы вне Git (только добавляются, повторно не копируются)
MATERIALS = ['Desktop/Demography-audit', 'Desktop/Portraits-review', 'Desktop/portraits-2',
             'Desktop/portraits34', 'Desktop/Игра']
SKIP = re.compile(r'(^|/)(node_modules|__pycache__|\.DS_Store)(/|$)|(^|/)\.env|\.(pem|key|p12)$|auth\.json$')
SECRETS = re.compile(
    r'sk-ant-[\w-]{10,}|sk-[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}'
    r'|AIza[\w-]{30,}|xox[baprs]-[\w-]{10,}|eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}'
    r'|(?<=Bearer )[\w.~+/=-]{20,}|(?<=://)[^/\s:@"]+:[^/\s@"]+(?=@)'
    r'|(?<=API_KEY=)[^\s"\\]+|(?<=TOKEN=)[^\s"\\]+|(?<=PASSWORD=)[^\s"\\]+')


def run(*cmd, cwd=None, env=None, check=True, binary=False):
    r = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=not binary)
    if check and r.returncode:
        raise SystemExit('ошибка: %s\n%s' % (' '.join(cmd), r.stderr))
    return r.stdout


def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def repo():
    return run('git', '-C', HERE, 'rev-parse', '--show-toplevel').strip()


def worktrees():
    out = run('git', '-C', repo(), 'worktree', 'list', '--porcelain')
    return [l[9:] for l in out.split('\n') if l.startswith('worktree ')]


def names(d, *args):
    return [p for p in run('git', '-C', d, *args, '-z').split('\0') if p and not SKIP.search(p)]


def backup_worktree(d, out):
    os.makedirs(out)
    head = run('git', '-C', d, 'rev-parse', 'HEAD').strip()
    for name, args in (('working.patch', ['HEAD']), ('staged.patch', ['--cached', 'HEAD'])):
        with open(os.path.join(out, name), 'wb') as f:
            f.write(run('git', '-C', d, 'diff', '--binary', '--full-index', *args, binary=True))
    changed = names(d, 'diff', '--name-only', '--no-renames', 'HEAD')
    untracked = names(d, 'ls-files', '-o', '--exclude-standard')
    files, deleted = {}, []
    with tarfile.open(os.path.join(out, 'files.tar.gz'), 'w:gz') as tar:
        for p in sorted(set(changed + untracked)):
            full = os.path.join(d, p)
            if os.path.isfile(full):
                tar.add(full, arcname=p)
                files[p] = sha(full)
            else:
                deleted.append(p)
    info = {'path': d, 'branch': run('git', '-C', d, 'branch', '--show-current').strip(), 'head': head,
            'files': files, 'untracked': untracked, 'deleted': deleted,
            'merging': os.path.exists(os.path.join(d, run('git', '-C', d, 'rev-parse', '--git-path', 'MERGE_HEAD').strip()))}
    json.dump(info, open(os.path.join(out, 'info.json'), 'w'), ensure_ascii=False, indent=1)
    return len(files)


def copy_materials():
    added = 0
    for rel in MATERIALS:
        src = os.path.join(HOME, rel)
        for root, _, fs in os.walk(src):
            for f in fs:
                s = os.path.join(root, f)
                if SKIP.search(s) or not os.path.isfile(s):
                    continue
                t = os.path.join(DEST, 'materials', os.path.relpath(s, HOME))
                if os.path.exists(t) and os.path.getsize(t) == os.path.getsize(s) and os.path.getmtime(t) >= os.path.getmtime(s):
                    continue
                if os.path.exists(t):  # прежнюю версию не затираем
                    os.rename(t, t + '.prev-%d' % os.path.getmtime(t))
                os.makedirs(os.path.dirname(t), exist_ok=True)
                shutil.copy2(s, t)
                added += 1
    # мелкие вспомогательные скрипты исполнителей из временной папки
    tmp = '/private/var/folders/4y/qh2c64k17cvd3m3fm3sp1rcr0000gn/T/opencode'
    for s in glob.glob(tmp + '/*.sh') + glob.glob(tmp + '/*.py') + glob.glob(tmp + '/*.js'):
        if os.path.getsize(s) < 1 << 20:
            t = os.path.join(DEST, 'materials', 'agent-scripts', os.path.basename(s))
            os.makedirs(os.path.dirname(t), exist_ok=True)
            text = open(s, errors='replace').read()
            open(t, 'w').write(SECRETS.sub('[СКРЫТО]', text))
    return added


def cli():
    found = shutil.which('opencode') or shutil.which('opencode-cli')
    if found:
        return found
    paths = glob.glob(HOME + '/Library/Application Support/rune-opencode.stable/cli/*/opencode-cli')
    return max(paths, key=os.path.getmtime) if paths else None


def api(path):
    return json.loads(run(cli(), 'api', 'get', path))


def all_sessions():
    seen, todo = {}, ['/api/session?limit=100&order=desc']
    while todo:
        page = api(todo.pop())
        for s in page.get('data', []):
            if s['id'] in seen or 'life-side-effects' not in s.get('location', {}).get('directory', ''):
                continue
            seen[s['id']] = s
            todo.append('/api/session?limit=100&parentID=' + s['id'])
        nxt = page.get('cursor', {}).get('next')
        if nxt and page.get('data'):
            todo.append('/api/session?limit=100&cursor=' + nxt)
    return list(seen.values())


def digest(export):
    """Выжимка: что писал человек, его ответы на вопросы и последний ответ агента на каждый запрос."""
    data = export.get('data', export)
    out, last = [], ''
    for m in data.get('messages', []):
        kind = m.get('type')
        if kind == 'user':
            if last:
                out.append('АГЕНТ: ' + last[-3000:])
                last = ''
            out.append('ЧЕЛОВЕК: ' + m.get('text', ''))
        elif kind == 'assistant':
            for c in m.get('content', []):
                if c.get('type') == 'text' and c.get('text', '').strip():
                    last = c['text'].strip()
                elif c.get('type') == 'tool' and c.get('name') == 'question':
                    res = ' '.join(x.get('text', '') for x in c.get('state', {}).get('content', []) or [])
                    out.append('ВОПРОС И ОТВЕТ: ' + res[:4000])
    if last:
        out.append('АГЕНТ: ' + last[-3000:])
    return '\n\n'.join(out)


def export_sessions():
    base = os.path.join(DEST, 'sessions')
    os.makedirs(base + '/full', exist_ok=True)
    os.makedirs(base + '/digest', exist_ok=True)
    index, failed = [], []
    for s in all_sessions():
        sid = s['id']
        try:
            raw = run(cli(), 'session', 'export', sid)
            clean = SECRETS.sub('[СКРЫТО]', raw)
            parsed = json.loads(clean)
        except (SystemExit, ValueError):
            failed.append(sid)
            continue
        with gzip.open('%s/full/%s.json.gz' % (base, sid), 'wt') as f:
            f.write(clean)
        head = '# %s\n%s | %s\n\n' % (s.get('title'), sid, s.get('location', {}).get('directory'))
        open('%s/digest/%s.md' % (base, sid), 'w').write(head + digest(parsed))
        index.append('%s | %s | %s | %s | parent %s' % (
            sid, time.strftime('%d.%m %H:%M', time.localtime(s['time']['updated'] / 1000)),
            os.path.basename(s['location']['directory']), s.get('title'), s.get('parentID')))
    open(base + '/INDEX.txt', 'w').write('\n'.join(index) + '\n')
    print('переписка: %d сессий, не выгружено: %s' % (len(index), failed or 'нет'))


def verify(snap):
    info = json.load(open(os.path.join(snap, 'manifest.json')))
    bundle = os.path.join(snap, 'repo.bundle')
    assert sha(bundle) == info['bundle_sha256'], 'bundle повреждён'
    tmp = tempfile.mkdtemp(prefix='restore-')
    try:
        mirror = tmp + '/mirror.git'
        run('git', 'clone', '-q', '--mirror', bundle, mirror)
        run('git', '--git-dir', mirror, 'fsck', '--connectivity-only')
        refs = dict(l.split()[::-1] for l in run('git', '--git-dir', mirror, 'show-ref').splitlines())
        lost = [r for r, h in info['refs'].items() if refs.get(r) != h]
        assert not lost, 'не восстановились ветки: %s' % lost[:5]
        count = 0
        for wt in sorted(glob.glob(snap + '/worktrees/*')):
            w = json.load(open(wt + '/info.json'))
            run('git', '--git-dir', mirror, 'cat-file', '-e', w['head'] + '^{commit}')
            out = tmp + '/' + os.path.basename(wt)
            os.makedirs(out)
            with tarfile.open(wt + '/files.tar.gz') as tar:
                tar.extractall(out, filter='data') if hasattr(tarfile, 'data_filter') else tar.extractall(out)
            for p, h in w['files'].items():
                assert sha(os.path.join(out, p)) == h, 'файл не совпал: %s %s' % (wt, p)
                count += 1
            patch = wt + '/working.patch'
            if os.path.getsize(patch):
                env = dict(os.environ, GIT_INDEX_FILE=out + '.index')
                run('git', '--git-dir', mirror, 'read-tree', w['head'], env=env)
                run('git', '--git-dir', mirror, 'apply', '--cached', '--whitespace=nowarn', patch, env=env)
        full = tmp + '/main'
        run('git', 'clone', '-q', '--no-hardlinks', '-b', 'main', mirror, full)
        assert os.path.exists(full + '/index.html')
        print('восстановление проверено: веток %d, копий %d, незакоммиченных файлов %d, main разворачивается'
              % (len(info['refs']), len(info['worktrees']), count))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def make():
    os.makedirs(DEST, mode=0o700, exist_ok=True)
    snap = os.path.join(DEST, time.strftime('%Y%m%d-%H%M%S'))
    os.makedirs(snap)
    root = repo()
    refs = dict(l.split()[::-1] for l in run('git', '-C', root, 'show-ref').splitlines())
    bundle = snap + '/repo.bundle'
    previous = sorted(glob.glob(DEST + '/2*/manifest.json'))
    if previous and json.load(open(previous[-1]))['refs'] == refs:
        os.link(os.path.dirname(previous[-1]) + '/repo.bundle', bundle)  # ветки не менялись
    else:
        run('git', '-C', root, 'bundle', 'create', bundle, '--all')
    trees = {}
    for d in worktrees():
        trees[os.path.basename(d)] = backup_worktree(d, snap + '/worktrees/' + os.path.basename(d))
    json.dump({'refs': refs, 'worktrees': trees, 'bundle_sha256': sha(bundle)},
              open(snap + '/manifest.json', 'w'), indent=1)
    print('копия:', snap, '| незакоммиченных файлов по копиям:', {k: v for k, v in trees.items() if v})
    print('материалы вне Git, новых файлов:', copy_materials())
    if '--no-sessions' not in sys.argv:
        export_sessions()
    verify(snap)


if 'verify' in sys.argv:
    verify(sys.argv[sys.argv.index('verify') + 1])
else:
    make()
