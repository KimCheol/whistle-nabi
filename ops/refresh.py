"""Pull enabled providers. Each provider is atomic, missing keys never advance a timestamp."""
import os
import sys
import datetime as dt
from catalog import ROOT,STATE,date_now,read,write,gov_update,get_gov,dump,require
from events import fetch_events
from build import validate

SOURCES={'gov':('GOV24_SERVICE_KEY','정부24'), 'tour':('TOUR_SERVICE_KEY','관광공사'), 'culture':('CULTURE_SERVICE_KEY','문화포털')}
def apply_result(old,source,today,towns,key):
    if source=='gov':
        gov,personal,delta=gov_update(old,towns,today,lambda api,page:get_gov(key,api,page))
        before={v[0] for v in old['gov']}; after={v[0] for v in gov}
        reviewed=read(ROOT/'data/curated.json')
        marked={x['id'] for x in reviewed['car']+reviewed['life']}
        marked.update(x['id'][1:] for x in reviewed['more']+reviewed['nabi'])
        marked.update(s['id'] for x in reviewed['car'] for s in x['sources'] if s.get('id'))
        removed=(before-after)&marked
        review=sorted((set(old['review'])-after)|removed)
        fresh={**old,'gov':gov,'personal':personal,'review':review}
        info=f'목록 {len(gov):,}개, 맞춤 {len(personal):,}개, 원문 대조 필요 {len(review)}개'
    else:
        events,managed,delta,n,total=fetch_events(old,towns,source,today,key)
        fresh={**old,'events':events,'managed':managed}
        info=f'조회 구간 내 {total:,}개 중 상세 요금 {n}개 확인'
    cutoff=(dt.date.fromisoformat(today)-dt.timedelta(days=90)).isoformat()
    history={(d,k):[d,k,f,v] for d,k,f,v in old['changes'] if d>=cutoff}
    for record in delta:
        pair=tuple(record[:2])
        if pair not in history or history[pair][2]!='신규':
            history[pair]=record
    fresh.update(changes=[history[k] for k in sorted(history)],
                 asOf={**old['asOf'],source:today},syncs={**old['syncs'],source:True})
    validate(fresh)
    return fresh,info+f', 신규·변경 {len(delta)}개'

def run(env, path=STATE, refresh=apply_result, today=None):
    today=today or date_now().isoformat()
    state=read(path)
    validate(state)
    towns=read(ROOT/'data/geography.json')['towns']
    good=[];failed=[];log=['## 휘슬 나비 '+today+' (한국 기준)','']
    for src,(secret,name) in SOURCES.items():
        key=env.get(secret,'').strip()
        if not key:
            log.append(f'- {name} 키 미등록. 이전 자료 유지 ({state["asOf"][src]})')
            continue
        try:
            require(today>=state['asOf'][src],'데이터 미래 날짜')
            next_state,info=refresh(state,src,today,towns,key)
            validate(next_state)
        except Exception as e:
            # Never expose response bodies or request URLs containing credentials.
            failed.append(src)
            reason=type(e).__name__
            if type(e) is RuntimeError and str(e).startswith('공공 API HTTP ') and str(e).split()[-1].isdigit():
                reason='HTTP '+str(e).split()[-1]
            log.append(f'- {name} 갱신 실패 ({reason}). 직전 자료 유지 ({state["asOf"][src]})')
            continue
        state=next_state
        good.append(src)
        log.append(f'- {name} 수집 완료. {info}')
    if good:write(state,path)
    detail='\n'.join(log)+'\n'
    print(detail)
    if env.get('GITHUB_STEP_SUMMARY'):
        with open(env['GITHUB_STEP_SUMMARY'],'a',encoding='utf-8') as f:f.write(detail)
    if env.get('GITHUB_OUTPUT'):
        with open(env['GITHUB_OUTPUT'],'a') as f:
            f.write('enabled='+str(bool(good or failed)).lower()+'\n')
            f.write('partial='+str(bool(failed)).lower()+'\n')
    return 2 if failed and not good else 0

if __name__=='__main__':sys.exit(run(os.environ))

