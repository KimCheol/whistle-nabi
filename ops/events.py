"""Optional cultural listings. Only explicit free admission can add a new event."""
import datetime as dt
import json
import re
import xml.etree.ElementTree as ET
from catalog import request,clean,require,where

CULTURE='https://apis.data.go.kr/B553457/cultureinfo/'
TOUR='https://apis.data.go.kr/B551011/KorService2/'
PAGE_SIZE=50
DETAIL_MAX=160

def free_price(s):
    s=re.sub(r'[\s:：·,./⋅()\-]','',clean(s)).lower()
    return bool(re.fullmatch(r'(?:일반|전석|입장료?|참가비|관람료?|티켓|전시|공연|이용료|전체|모두|전연령|사전예약|예약제)*(?:무료|0원|free)(?:입장|관람|사전예약필수|사전예약|예약필수|예약제|선착순)?',s))

def from_date(raw):
    val=re.sub(r'\D','',str(raw or ''))[:8]
    if len(val)!=8:return ''
    try:return dt.datetime.strptime(val,'%Y%m%d').date().isoformat()
    except ValueError:return ''

def xml_response(raw):
    require('<!DOCTYPE' not in raw.upper() and '<!ENTITY' not in raw.upper(),'허용되지 않은 XML')
    root=ET.fromstring(raw)
    for el in root.iter():
        el.tag=el.tag.split('}')[-1].lower()
    code=root.findtext('.//resultcode') or root.findtext('.//returnreasoncode')
    if code is not None:require(code.strip() in ('0','00','0000','NORMAL_SERVICE'),'문화포털 API 응답 오류')
    def number(k):
        text=root.findtext('.//'+k)
        return int(text) if text else None
    items=[]
    for el in root.iter():
        if el.tag not in ('item','perforlist','perforinfo','perfordetail','list','detail'):continue
        row={child.tag:child.text or '' for child in el}
        if 'seq' in row or 'price' in row:items.append(row)
    return items,number('totalcount'),number('pageno')

def tour_response(raw):
    response=json.loads(raw)['response']
    require(str(response['header']['resultCode']) in ('0','00','0000'),'관광공사 응답 오류')
    body=response['body']
    listing=body.get('items') or {}
    rows=listing.get('item',[])
    if isinstance(rows,dict):rows=[rows]
    return rows,int(body['totalCount']),int(body['pageNo'])

def source_page(src,key,start,end,p):
    first,last=(d.strftime('%Y%m%d') for d in [start,end])
    if src=='tour':
        raw=request(TOUR+'searchFestival2',{'numOfRows':PAGE_SIZE,'pageNo':p,'MobileOS':'ETC','MobileApp':'WhistleNabi','_type':'json','eventStartDate':first,'eventEndDate':last,'arrange':'A'},key)
        return tour_response(raw)
    raw=request(CULTURE+'period2',{'PageNo':p,'numOfrows':PAGE_SIZE,'from':first,'to':last},key)
    return xml_response(raw)

def source_detail(src,key,code):
    if src=='tour':
        raw=request(TOUR+'detailIntro2',{'numOfRows':1,'pageNo':1,'MobileOS':'ETC','MobileApp':'WhistleNabi','_type':'json','contentId':code,'contentTypeId':15},key)
        rows=tour_response(raw)[0]
    else:
        raw=request(CULTURE+'detail2',{'seq':code},key)
        rows=xml_response(raw)[0]
    require(len(rows)==1,'행사 상세정보 누락')
    item=rows[0]
    require(str(item.get('seq') or item.get('contentid') or code)==code,'상세 행사 번호 불일치')
    require(('usetimefestival' if src=='tour' else 'price') in item,'요금 필드 누락')
    return item

def event_code(src,row):
    s=str(row.get('contentid' if src=='tour' else 'seq',''))
    require(re.fullmatch(r'[0-9]{1,15}',s),'행사 ID 오류')
    return s

def collect_events(page,src):
    rows={};total=None
    for n in range(1,401):
        result,count,p=page(n)
        if total is None:total=count
        require(total is not None and 0<total<=20000 and count==total and (p is None or p==n) and result,'행사 목록 오류')
        for row in result:
            code=event_code(src,row)
            require(code not in rows,'행사 ID 중복')
            rows[code]=row
        if len(rows)>=total:break
    require(len(rows)==total,'행사 수집 중 누락')
    return rows

def as_event(src,code,data,towns):
    tour=src=='tour'
    price=clean(data.get('usetimefestival' if tour else 'price'),180)
    if not free_price(price):return None
    start,end=[from_date(data.get(k)) for k in (('eventstartdate','eventenddate') if tour else ('startdate','enddate'))]
    title=clean(data.get('title'),120)
    if not (title and start and end and start<=end):return None
    addr=clean(data.get('addr1') or data.get('placeaddr') or data.get('address'),180)
    area,town=where(addr,towns)
    if not area:area,town=where(data.get('area'),towns)
    if not area:return None
    kind='축제' if tour else ('전시' if re.search('전시|미술|박물관|사진전',clean(data.get('realmname'))+title) else '공연')
    if not tour and not re.search(r'전시|예술|공연|무용|음악|국악|연극|뮤지컬|오페라|클래식|콘서트|미술|박물관|사진전',clean(data.get('realmname'))+title):return None
    return dict(id='e'+code,title=title,area=area,district=town,kind=kind,source=src,
                start=start,end=end,fee=price,address=addr,place=clean(data.get('eventplace') or data.get('place') or addr or area,100),
                time=clean(data.get('playtime') or data.get('time'),110))

def origin(e):
    return e.get('source') or ('kopis' if e['id'].startswith('ePF') else 'tour' if e['kind']=='축제' else 'culture')

def event_update(state,towns,src,today,page,detail,cap=DETAIL_MAX):
    # A rolling window, with a bounded detail budget and oldest checks first.
    rows=collect_events(page,src)
    current={e['id']:e for e in state['events']}
    managed=state['managed'].copy()
    changes=[]
    def order(k):
        stamp=managed.get(src+':'+k,'')
        r=rows[k]
        begin=from_date(r.get('eventstartdate') or r.get('startdate'))
        return (stamp,begin or '9999',k)
    used=0
    for k in sorted(rows,key=order):
        key='e'+k
        if key in current and origin(current[key])!=src:continue
        r=rows[k]
        end=from_date(r.get('eventenddate') or r.get('enddate'))
        if end and end<today:continue
        if used>=cap:break
        info=detail(k)
        used+=1
        event=as_event(src,k,{**r,**info},towns)
        prior=current.get(key)
        managed[src+':'+k]=today
        if event is None:
            # Remove unconfirmed free admission from the active free feed.
            if prior and prior['end']>=today:current.pop(key)
            continue
        if not prior:
            changes.append([today,key,'신규',''])
        elif prior['title']!=event['title']:
            changes.append([today,key,'사업명',prior['title']])
        elif prior['start']!=event['start'] or prior['end']!=event['end']:
            changes.append([today,key,'행사 기간',prior['start']+' ~ '+prior['end']])
        event['checked']=today
        if prior and prior['title']==event['title']:
            for field in ('photo','file'):
                if prior.get(field):event[field]=prior[field]
        current[key]=event
    require(used>0,'진행 중인 행사 확인 실패')
    cutoff=(dt.date.fromisoformat(today)-dt.timedelta(days=100)).isoformat()
    return list(current.values()),{k:v for k,v in managed.items() if v>=cutoff},changes,used,len(rows)

def fetch_events(state,towns,src,today,key):
    now=dt.date.fromisoformat(today)
    start=now-dt.timedelta(days=14 if src=='tour' else 3)
    end=now+dt.timedelta(days=35 if src=='tour' else 14)
    return event_update(state,towns,src,today,lambda n:source_page(src,key,start,end,n),lambda k:source_detail(src,key,k))

