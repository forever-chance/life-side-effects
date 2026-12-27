#!/usr/bin/env python3
"""Состояние разработки без расхода на модель: копии, ветки, сессии, браузеры.

Только читает. --last ID — последний ответ сессии.
"""
import glob, json, os, shutil, subprocess, sys, time

ROOT = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True,
                      cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()


def run(*cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()


def cli():
    found = shutil.which('opencode') or shutil.which('opencode-cli')
    if found:
        return found
    pattern = '~/Library/Application Support/rune-opencode.stable/cli/*/opencode-cli'
    paths = sorted(glob.glob(os.path.expanduser(pattern)), key=os.path.getmtime)
    return paths[-1] if paths else None


def api(path):
    try:
        return json.loads(run(cli(), 'api', 'get', path))
    except (TypeError, ValueError):
        return {}


def worktrees():
    out = []
    for line in run('git', '-C', ROOT, 'worktree', 'list', '--porcelain').split('\n'):
        if line.startswith('worktree '):
            out.append(line[9:])
    return out


def last(sid):
    for m in api('/api/session/%s/message?limit=20&order=desc' % sid).get('data', []):
        if m.get('type') != 'assistant':
            continue
        text = ' '.join(c.get('text', '') for c in m.get('content', []) if c.get('type') == 'text').strip()
        if text:
            print(text[-2500:])
            return


def main():
    if '--last' in sys.argv:
        return last(sys.argv[sys.argv.index('--last') + 1])
    print('== Копии (отставание/опережение main, незакоммиченных файлов)')
    trees = worktrees()
    for d in trees:
        ab = run('git', '-C', d, 'rev-list', '--left-right', '--count', 'main...HEAD').split()
        dirty = len(run('git', '-C', d, 'status', '--porcelain').splitlines())
        print('%-40s %-28s %s -%s +%s, изм. %d' % (
            os.path.basename(d), run('git', '-C', d, 'branch', '--show-current'),
            run('git', '-C', d, 'rev-parse', '--short', 'HEAD'), ab[0], ab[1], dirty))
    print('main %s, origin/main (по последнему fetch) %s' % (
        run('git', '-C', ROOT, 'rev-parse', '--short', 'main'),
        run('git', '-C', ROOT, 'rev-parse', '--short', 'origin/main')))
    print('\n== Сессии')
    active = api('/api/session/active').get('data', {})
    for s in api('/api/session?limit=100&order=desc').get('data', []):
        d = s.get('location', {}).get('directory', '')
        if d not in trees or s.get('parentID'):
            continue
        print('%s %s %-8s %s | %s' % (
            s['id'], time.strftime('%d.%m %H:%M', time.localtime(s['time']['updated'] / 1000)),
            'РАБОТАЕТ' if s['id'] in active else 'ждёт', os.path.basename(d), s.get('title')))
    heads = [l for l in run('ps', '-axo', 'command').splitlines()
             if '--disable-field-trial-config' in l and '--type=' not in l]
    print('\n== Браузерных прогонов сейчас: %d (предел 2)' % len(heads))


main()
