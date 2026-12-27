# 580: сравнение ?v в docs/handoff/tools/merge_res.py (39518 = 395.18, 317.N — номер кэша).
#   python3 tools/verify580_vercmp.py          — текущий скрипт
#   python3 tools/verify580_vercmp.py 1cd477f9 — скрипт из коммита до правки: проверки должны падать
import os,subprocess,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH='docs/handoff/tools/merge_res.py'
if len(sys.argv)>1:
    src=subprocess.run(['git','show',sys.argv[1]+':'+PATH],cwd=ROOT,capture_output=True,text=True,encoding='utf8',check=True).stdout
else:
    src=open(os.path.join(ROOT,PATH),encoding='utf8').read()
g={}
argv,sys.argv=sys.argv,[PATH]
exec(compile(src,PATH,'exec'),g)
sys.argv=argv
def tag(v): return '<script src="a.js?v=%s">'%v if v else '<script src="a.js">'
fails=0
def check(label,a,b,want):
    # html(наша, их) в обе стороны; want — ожидаемый ?v или None, если нужна остановка
    global fails
    for o,t in ((a,b),(b,a)):
        try: got=g['html'](tag(o)+'</script>',tag(t)+'</script>')
        except ValueError: got=None
        ok=got==(None if want is None else tag(want)+'</script>')
        if not ok: fails+=1
        print('ok  ' if ok else 'FAIL',label,'наша',o,'их',t,'' if ok else '— получено %r'%got)
check('пятизначный старше новой сборки','39518','580','580')
check('пятизначный против подверсии','39518','395.2','39518')
check('пятизначный против следующей подверсии','39518','395.19','395.19')
check('пятизначный 275.95','27595','276','276')
check('подверсии по числам','393.9','393.10','393.10')
check('буква','277a','277b','277b')
check('кэш против кэша','317.77','317.439','317.439')
check('кэш новее сборки до 317','317.21','275.92','317.21')
check('кэш и поздняя сборка — вручную','317.439','565',None)
check('непонятная версия — вручную','abc','580',None)
check('есть ?v против без ?v','','580','580')
print(fails,'FAIL')
sys.exit(1 if fails else 0)
