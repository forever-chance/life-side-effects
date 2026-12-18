#!/usr/bin/env python3
# Сборка 295 «Профессии, шаг 2 — допуск»: собирает prof295-data.js (руками не править) из docs/prof295/rules.json.
#   python3 tools/prof295_build.py          — собрать
#   python3 tools/prof295_build.py --check  — проверить, что prof295-data.js совпадает с источником
# Источник — правила допуска поверх словаря 290: путь входа → диплом / курс / допуск, курсы, экзамены на допуск по
# профессии и стране (числа по памяти, уверенность В/С/Н). Словарь специальностей и пути по странам — prof290-data.js.
import json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(ROOT, 'docs', 'prof295', 'rules.json')
OUT = os.path.join(ROOT, 'prof295-data.js')
__import__('sys').path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', 'tools', 'lib')); import countries as _C357  # 357: реестр стран
CC = list(_C357.KNOWN)  # 357: страны реестра; 358: и те, что заводятся (kz, ready:false) — их данные собираются заранее (Д1)
CONF = {'В', 'С', 'Н'}


def build():
    with open(SRC, encoding='utf-8') as f:
        d = json.load(f)
    errors = []
    if not isinstance(d.get('homeDiplomaLicense295'), bool):
        errors.append('homeDiplomaLicense295: нужно true или false')
    for k, e in d['entry'].items():
        if e.get('dip') not in (None, 'vocational', 'bachelor', 'master'):
            errors.append('entry ' + k + ': ступень ' + str(e.get('dip')))
    lic = d['license']
    for pid, row in [('default', lic['default'])] + list(lic['profs'].items()):
        if row.get('conf', 'Н') not in CONF:
            errors.append('license ' + pid + ': уверенность ' + str(row.get('conf')))
    for pid, by in lic['countries'].items():
        for cc, row in by.items():
            if cc not in CC:
                errors.append('license ' + pid + ': страна ' + cc)
            if not (0 < row.get('chance', 0.5) <= 1):
                errors.append('license ' + pid + '/' + cc + ': шанс')
            if row.get('conf', 'Н') not in CONF:
                errors.append('license ' + pid + '/' + cc + ': уверенность')
    if errors:
        raise SystemExit('ошибки источника:\n' + '\n'.join(errors))
    data = {k: d[k] for k in ['version', 'homeDiplomaLicense295', 'entry', 'masterSteps', 'anyField', 'skip', 'levelLetters', 'course', 'license']}
    body = json.dumps(data, ensure_ascii=False, separators=(',', ':'), sort_keys=False)
    return ("'use strict';\n"
            "// Сборка 295 «Профессии, шаг 2 — допуск»: данные. Собирает tools/prof295_build.py из docs/prof295/rules.json — руками не править.\n"
            "const prof295Data=" + body + ";\n")


def main():
    text = build()
    if '--check' in sys.argv:
        old = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
        print('совпадает' if old == text else 'НЕ совпадает: пересоберите prof295-data.js')
        sys.exit(0 if old == text else 1)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(text)
    print('prof295-data.js: ' + str(len(text)) + ' байт')


if __name__ == '__main__':
    main()
