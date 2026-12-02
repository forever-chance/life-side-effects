import re,sys,os
ROOT='/home/user/life-side-effects'
files=re.findall(r'<script src="([^"?]+)',open(ROOT+'/index.html').read())
name=sys.argv[1];lim=int(sys.argv[2]) if len(sys.argv)>2 else 8;w=int(sys.argv[3]) if len(sys.argv)>3 else 130
n=0
for f in files:
    t=open(os.path.join(ROOT,f),encoding='utf8').read()
    for m in re.finditer(r'(?<![\w$])'+re.escape(name)+r'(?![\w$])',t):
        n+=1
        if n>lim: continue
        s=t[max(0,m.start()-w//2):m.end()+w].replace('\n',' ')
        print(f'{f}:{t.count(chr(10),0,m.start())+1}: ...{s}')
print('total',n)
