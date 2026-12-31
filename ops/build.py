"""Validate one snapshot and make the static Pages artifact. Python standard library only."""
import shutil
import sys
import re
import datetime as dt
from pathlib import Path
from catalog import ROOT,STATE,read,dump,require,CODE
from urllib.parse import urlsplit

def validate(d):
    require(d['schema']==1 and len(d['gov'])>=7000,'사업 목록 부족')
    for name in ('gov','tour','culture','kopis'):dt.date.fromisoformat(d['asOf'][name])
    keys=set()
    for record in d['gov']:
        require(len(record)==10 and CODE.fullmatch(record[0]) and record[0] not in keys,'사업 식별자 오류')
        keys.add(record[0])
        u=urlsplit(record[8])
        require(u.scheme=='https' and u.hostname in ('www.gov.kr','gov.kr','plus.gov.kr','www.plus.gov.kr'),'정부24 원문 주소 오류')
    require(len(d['personal'])>=5500 and set(d['personal'])<=keys,'맞춤 혜택 매핑 오류')
    for row in d['personal'].values():
        require(len(row)==10 and 0<=row[2]<=row[3]<=120,'연령 조건 오류')
        if row[5]:dt.date.fromisoformat(row[5])
    event_ids=set()
    for event in d['events']:
        k=event['id']
        require(re.fullmatch('e(?:PF)?[0-9]+',k) and k not in event_ids,'행사 ID 오류')
        event_ids.add(k)
        require(dt.date.fromisoformat(event['start'])<=dt.date.fromisoformat(event['end']),'행사 날짜 오류')
        if event.get('photo'):
            photo=event['photo']
            require(re.fullmatch(r'events/[a-zA-Z0-9_-]+\.webp',photo) and (ROOT/'web'/photo).is_file(),'행사 이미지 누락')
    for date,k,field,old in d['changes']:
        dt.date.fromisoformat(date)
        require(field in {'신규','사업명','신청 기간','담당 기관','지원 안내','지원 대상','행사 기간'},'알 수 없는 변경 항목')
    return True

def js(name,v):
    return 'const '+name+'='+dump(v).replace('<',r'\u003c').replace('>',r'\u003e').replace('\u2028',r'\u2028').replace('\u2029',r'\u2029')+';\n'

def build(dest):
    snap=read(STATE)
    validate(snap)
    curated=read(ROOT/'data/curated.json')
    geo=read(ROOT/'data/geography.json')
    # Keep reviewed summaries separate from API facts. Update the official destinations.
    lookup={v[0]:v for v in snap['gov']}
    for x in curated['car']:
        for src in x['sources']:
            if src.get('id') in lookup:
                row=lookup[src['id']]
                src.update(name=row[1],url=row[8])
    for x in curated['life']+curated['more']+curated['nabi']:
        row=lookup.get(x['id']) or lookup.get(x['id'][1:])
        if row:x.update(name=row[1],url=row[8])
    curated['events']=snap['events']
    geo.update(personal=snap['personal'],changes=snap['changes'])
    if dest.exists():
        require(dest.resolve()==(ROOT/'dist').resolve() and not dest.is_symlink(),'dist 경로를 확인하세요.')
        shutil.rmtree(dest)
    shutil.copytree(ROOT/'web',dest)
    meta={k:snap[k] for k in ['schema','asOf','syncs','review']}
    (dest/'GOV.js').write_text(js('GOV',snap['gov'])+js('NABI_DATA',meta),encoding='utf-8')
    (dest/'CATALOG.js').write_text(js('CATALOG',curated),encoding='utf-8')
    (dest/'LOCAL.js').write_text(js('NDATA',geo),encoding='utf-8')
    (dest/'data').mkdir()
    (dest/'data/version.json').write_text(dump({'schema':1,'asOf':snap['asOf'],'benefits':len(lookup),'events':len(snap['events'])})+'\n')
    shutil.copyfile(STATE,dest/'data'/'benefits.json')
    print('정적 웹 생성 완료',len(lookup),'사업,',len(geo['personal']),'맞춤,',len(curated['events']),'행사')

if __name__=='__main__':build(ROOT/'dist')

