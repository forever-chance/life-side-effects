import re,os
ROOT='/home/user/life-side-effects'
CC='nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl'.split()
files=re.findall(r'<script src="([^"?]+)',open(ROOT+'/index.html').read())
alt='|'.join(CC)
p1=re.compile(r"\[(?:\s*['\"](?:%s)['\"]\s*,?){3,}\s*\]"%alt)
p2=re.compile(r"\((?:%s)(?:\|(?:%s)){3,}\)"%(alt,alt))
p3=re.compile(r"(?:[\w.]*country\w*|\bcc\b|\bc\b)\s*===?\s*['\"](?:%s)['\"]"%alt)
cnt={}
for f in files:
    t=open(os.path.join(ROOT,f),encoding='utf8').read()
    for m in p1.finditer(t):
        codes=re.findall(r"['\"](\w+)['\"]",m.group(0))
        if len(codes)>=3:
            print('LIST',f,t.count('\n',0,m.start())+1,','.join(codes),'|',re.sub(r'\s+',' ',t[max(0,m.start()-70):m.start()])[-70:])
    for m in p2.finditer(t):
        print('REGEX',f,t.count('\n',0,m.start())+1,m.group(0),'|',re.sub(r'\s+',' ',t[max(0,m.start()-50):m.start()])[-50:])
