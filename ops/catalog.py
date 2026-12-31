"""Fetch only official sources. All strings from the network are untrusted data."""
from __future__ import annotations
import datetime as dt
import html
import json
import os
import re
import time
from pathlib import Path
from urllib.parse import urlsplit, urlencode, unquote
from urllib.request import build_opener, HTTPRedirectHandler, Request
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parents[1]
STATE = ROOT / 'data' / 'benefits.json'
KST = dt.timezone(dt.timedelta(hours=9))
PORTAL = 'https://api.odcloud.kr/api/gov24/v3/'
REGIONS = {'서울':'서울', '경기':'경기','인천':'인천','강원':'강원','대전':'대전','세종':'세종','충북':'충북','충청북':'충북','충남':'충남','충청남':'충남','광주':'광주','전북':'전북','전라북':'전북','전남':'전남','전라남':'전남','대구':'대구','경북':'경북','경상북':'경북','부산':'부산','울산':'울산','경남':'경남','경상남':'경남','제주':'제주'}
CODE = re.compile(r'^[A-Za-z0-9_-]{1,48}$')
def require(ok, why):
    if not ok:
        raise ValueError(why)

def date_now():
    return dt.datetime.now(KST).date()

def clean(value, size=200):
    value = html.unescape(str(value or ''))
    value = re.sub(r'<[^>]*>|[\x00-\x1f\x7f\u2028\u2029]', ' ', value)
    value = ' '.join(value.split()).strip('○●• \t')
    return value if len(value)<=size else value[:size-1].rstrip()+'…'

def read(p):
    return json.loads(p.read_text(encoding='utf-8'))

def dump(d):
    return json.dumps(d,ensure_ascii=False,separators=(',',':'),allow_nan=False)

def serialize(state):
    # One record per line keeps daily repository changes small and reviewable.
    out=[]
    for key,val in state.items():
        if key in ('gov','events','changes'):
            body='[\n'+',\n'.join(map(dump,val))+'\n]'
        elif key in ('personal','managed'):
            body='{\n'+',\n'.join(dump(k)+':'+dump(v) for k,v in sorted(val.items()))+'\n}'
        else:
            body=dump(val)
        out.append(dump(key)+':'+body)
    return '{\n'+',\n'.join(out)+'\n}\n'

def write(state, dest=STATE):
    temp=dest.with_suffix('.tmp')
    temp.write_text(serialize(state),encoding='utf-8')
    os.replace(temp,dest)

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None

def request(url,params,key,use_header=False):
    # Never print URL, data, key or network exception. Do not forward API credentials on redirects.
    secret=unquote(key.strip())
    require(secret and not re.search(r'[\r\n]',secret),'인증키 형식 오류')
    headers={'Accept':'application/json, application/xml, text/xml','User-Agent':'WhistleNabi/3'}
    if use_header:
        headers['Authorization']='Infuser '+secret
    else:
        params={**params,'serviceKey':secret}
    req=Request(url+'?'+urlencode(params),headers=headers)
    client=build_opener(NoRedirect())
    for i in range(3):
        try:
            with client.open(req,timeout=25) as r:
                raw=r.read(16_000_001)
                require(r.status==200 and 0<len(raw)<=16_000_000,'비어 있거나 과도하게 큰 응답')
                return raw.decode('utf-8-sig')
        except HTTPError as ex:
            if ex.code not in (408,429,500,502,503,504) or i==2:
                raise RuntimeError('공공 API HTTP '+str(ex.code)) from None
        except (URLError,TimeoutError,ConnectionError):
            if i==2:raise RuntimeError('공공 API 연결 실패') from None
        time.sleep(2**(i+1))
    raise RuntimeError('수집 재시도 초과')

def get_gov(key,api,page,size=100):
    return json.loads(request(PORTAL+api,{'page':page,'perPage':size,'returnType':'JSON'},key,True))

def collect(fetch):
    rows={}
    total=None
    for page in range(1,601):
        block=fetch(page)
        if total is None: total=int(block['totalCount'])
        require(0<total<=60000 and int(block['totalCount'])==total and int(block['page'])==page,'목록 건수 또는 페이지 변동')
        data=block['data']
        require(isinstance(data,list) and data and int(block.get('currentCount',len(data)))==len(data),'빈 페이지 또는 페이지 누락')
        for r in data:
            k=r['서비스ID']
            require(isinstance(k,str) and CODE.fullmatch(k) and k not in rows,'정부24 ID 이상 또는 중복')
            rows[k]=r
        if len(rows)>=total:break
    require(len(rows)==total,'전체 페이지 수집 불완전')
    return rows

def where(org,towns):
    s=clean(org)
    token=s.split(' ')[0] if s else ''
    area=next((label for key,label in REGIONS.items() if token.startswith(key)),'')
    if token.startswith('전남광주통합'):
        area='광주·전남' if s==token else ('광주' if re.search(r'광산구|[동서남북]구',s) else '전남')
    rest=s[len(token):].strip()
    district=next((t for t in sorted(towns.get(area,[]),key=len,reverse=True) if re.search(r'(^| )'+re.escape(t)+r'( |$)',rest)),'')
    return area,district

def official_link(s,k):
    try:
        u=urlsplit(s)
        if (u.scheme=='https' and u.hostname in {'www.gov.kr','gov.kr','plus.gov.kr','www.plus.gov.kr'}
          and u.netloc==u.hostname and not re.search(r'[\s\\<>"\x00-\x1f]',s) and len(s)<1200):
            return s
    except ValueError:pass
    return 'https://www.gov.kr/portal/rcvfvrSvc/dtlEx/'+k

def deadline(s):
    if re.search(r'상시|수시|예산|소진|공고별|선착순',s):return ''
    dates=re.findall(r'(?<!\d)(20\d\d)[./년-]\s*(\d{1,2})[./월-]\s*(\d{1,2})(?!\d)',s)
    if not dates or len(dates)>2:return ''
    if len(dates)==1 and (re.search(r'[~∼～]',s) and not re.search(r'[~∼～]\s*20\d\d',s) or '부터' in s and '까지' not in s):return ''
    try:
        values=[dt.date(*map(int,t)) for t in dates]
        return values[-1].isoformat() if values==sorted(values) else ''
    except ValueError:return ''

def flag(c,key):
    return str(c.get(key,'')).strip().upper() in ('Y','1','TRUE','O','예','해당')
def age(c,key,default):
    x=str(c.get(key,'')).strip()
    return min(120,int(x)) if x.isdecimal() else default

WORDS=['구직|실업|취업','근로자|직장인','자영업|소상공인','혼인|결혼|신혼','1인 가구|일인가구','양육|임신|육아|보육|출산|아동','다자녀','임차|월세|전세|세입자','반려[견묘]|반려동물|동물등록','청년','중장년','노인|어르신|고령','여성|부녀','남성','자동차|차량|주차|통행료|하이패스|경유차|전기차|저공해차','학자금|학생|장학|등록금','주택 소유','관광|문화|체육|예술','에너지|전기요금|가스비','농업인|어업인|축산업|임업인']
CONDITIONS={0:['0327'],1:['0326'],2:['1102'],4:['0404'],5:['0301','0302','0303'],6:['0411'],7:['0412'],15:['0317','0318','0319','0320'],19:['0313','0314','0315','0316']}
def keywords(text):
    return sum(1<<i for i,pat in enumerate(WORDS) if re.search(pat,text))
def normalize(k,r,c,towns,prev=None):
    title=clean(r['서비스명'],160)
    org=clean(r['소관기관명'],100)
    kind=clean(r.get('소관기관유형'),40)
    field=clean(r.get('서비스분야'),64) or '기타'
    who=re.sub(r'\s*(?:\||,|·)\s*',' · ',clean(r.get('사용자구분'),120))
    period=clean(r.get('신청기한'),220)
    target=clean(r.get('지원대상'),210)
    desc=clean(r.get('지원내용') or r.get('서비스목적요약'),260)
    require(title and org,'사업명·기관명 누락')
    eligible=bool(re.search('개인|가구',who))
    free=re.search('무\\s*료',desc+' '+title+' '+target)
    text=desc+' '+title+' '+target
    excerpt=clean(text[max(0,free.start()-25):free.end()+42],80) if free else ''
    flags=int(flag(c,'JA0326'))+2*int(eligible)+4*int(bool(free))
    row=[k,title,org,kind,field,period,flags,excerpt,official_link(str(r.get('상세조회URL') or ''),k),who]
    if not eligible or not c or kind not in {'시군구','광역시도','중앙행정기관','공공기관'}:
        return row,None
    area,district=where(org,towns)
    if not area and kind in ('시군구','광역시도'):return row,None
    if not area:area='전국'
    if prev and area=='전국' and prev[0]!='전국' and kind=='공공기관':
        area,district=prev[:2]
    man,woman=flag(c,'JA0101'),flag(c,'JA0102')
    sex='' if man==woman else '남성' if man else '여성'
    lo,hi=age(c,'JA0110',0),age(c,'JA0111',120)
    if lo>hi:return row,None
    head=keywords(title)
    mask=head|keywords(target)
    for bit,keys in CONDITIONS.items():
        if any(flag(c,'JA'+j) for j in keys):mask|=1<<bit
    return row,[area,district,lo,hi,sex,deadline(period),mask,head,target,desc]

def record_changes(previous,rows,personal,today):
    older={v[0]:v for v in previous['gov']}
    prior=previous['personal']
    delta=[]
    for row in rows:
        k=row[0];old=older.get(k)
        if old is None:
            delta.append([today,'g'+k,'신규',''])
            continue
        fields=[('사업명',row[1],old[1]),('신청 기간',row[5],old[5]),('담당 기관',row[2],old[2])]
        if k in prior and k in personal:
            fields.extend([('지원 안내',personal[k][-1],prior[k][-1]),('지원 대상',personal[k][-2],prior[k][-2])])
        for key,x,y in fields:
            a,b=(re.sub(r'[\s·○•…]+','',t) for t in [x,y])
            if a==b or ((x.endswith('…') and b.startswith(a)) or (y.endswith('…') and a.startswith(b))):continue
            # The bundled seed uses shorter, hand-edited excerpts. Avoid fake first-run text changes.
            if not previous['syncs'].get('gov') and key in ('지원 안내','지원 대상'):continue
            delta.append([today,'g'+k,key,clean(y,110)])
            break
    return delta

def gov_update(state,towns,today,get):
    rows=collect(lambda p:get('serviceList',p))
    conditions=collect(lambda p:get('supportConditions',p))
    previous={v[0]:v for v in state['gov']}
    require(len(rows)>=max(7000,len(previous)*.85) and len(rows.keys()&previous.keys())>=len(previous)*.8,'정부24 목록 급감 또는 ID 체계 변동')
    require(len(rows.keys()&conditions.keys())>=len(rows)*.8,'지원 조건 데이터 누락')
    gov=[];personal={}
    for k,r in sorted(rows.items()):
        row,info=normalize(k,r,conditions.get(k,{}),towns,state['personal'].get(k))
        gov.append(row)
        if info:personal[k]=info
    require(len(personal)>=max(5500,len(state['personal'])*.78),'개인 맞춤 데이터 급감')
    require(sum(bool(x[6]&1) for x in gov)>300 and sum(bool(x[2] or x[3]<120) for x in personal.values())>300,'근무·연령 조건 누락')
    require(sum(bool(x[-1] or x[-2]) for x in personal.values())>=len(personal)*.8,'지원 내용 누락')
    delta=record_changes(state,gov,personal,today)
    return gov,personal,delta

