'use strict'
// The app owns the title and close control. Normal browsers keep the full header.
const nabiMode=typeof window==='undefined'?'':new URLSearchParams(window.location.search).get('embed')
const nativeNabi=nabiMode==='whistle'
const storagePlace=nativeNabi?'이 기기의 휘슬 앱':'이 브라우저'
if(nativeNabi||nabiMode==='demo')document.documentElement.classList.add('embedded')
function sendToCalendar(day,title,place=''){
 const params=new URLSearchParams({day,title,place})
 window.location.href='whistle-nabi://calendar?'+params.toString()
}
const $=id=>document.getElementById(id)
// Shared 24px paw control. The negative mark and heart stay distinct without color.
function pawGlyph(mode){
 const keep=mode==='love',reverse=mode==='restore'
 const symbol=keep?'<path class="beanHeart" d="M12 19.96 8.66 16.94C5.9 14.15 9.82 11.42 12 14.03 14.18 11.42 18.1 14.15 15.34 16.94Z"/>':
  `<path d="M8.8 16.25h6.4${reverse?'M12 13.05v6.4':''}" stroke="white" stroke-width="2.1" stroke-linecap="round"/>`
 return `<g class="paw ${mode}" stroke="none" fill="currentColor" transform="rotate(${keep?8:-8} 12 12)">
 <ellipse cx="3.6" cy="9.1" rx="2.28" ry="3.18" transform="rotate(-25 3.6 9.1)"/>
 <ellipse cx="8.72" cy="5.02" rx="2.48" ry="3.48" transform="rotate(-10 8.72 5.02)"/>
 <ellipse cx="15.28" cy="5.02" rx="2.48" ry="3.48" transform="rotate(10 15.28 5.02)"/>
 <ellipse cx="20.4" cy="9.1" rx="2.28" ry="3.18" transform="rotate(25 20.4 9.1)"/>
 <path class="beanPad" stroke="currentColor" stroke-width="1.4" d="M4.1 17.95c0-1.69 1.02-3.07 2.15-4.17C8.17 11.92 8.91 10 12 10c3.09 0 3.83 1.92 5.75 3.78 1.13 1.10 2.15 2.48 2.15 4.17 0 2.39-1.87 4.08-4.25 4.08-1.36 0-2.55-.7-3.65-.7s-2.29.7-3.65.7c-2.38 0-4.25-1.69-4.25-4.08Z"/>
 ${symbol}</g>`
}
const pic={
home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-7h-5v7H4a1 1 0 0 1-1-1Z"/>',
discover:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
bookmark:pawGlyph('love'),
book:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 3v18m4-12h4m-4 4h3"/>',
arrow:'<path d="m9 5 7 7-7 7"/>',
left:'<path d="m15 5-7 7 7 7"/>',
down:'<path d="m6 9 6 6 6-6"/>',
alert:'<path d="M5.5 10a6.5 6.5 0 0 1 13 0c0 5 2.5 5.5 2.5 7H3c0-1.5 2.5-2 2.5-7ZM10 20a2.3 2.3 0 0 0 4 0M12 2v1.5"/>',
settings:'<path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
close:'<path d="M5 5l14 14M19 5 5 19"/>',
check:'<path d="m4 12 5 5L20 6"/>',
out:'<path d="M13 4h7v7m-9 2 9-9M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
trash:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
주차:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M10 17V7.5h3.3a3 3 0 1 1 0 6H10"/>',
통행:'<path d="M8 3 3 21m13-18 5 18M12 3v3m0 4v4m0 4v3"/>',
지원:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 10h18m-14 5h4M9 2h6"/>',
긴급:'<path d="M12 3 3 7v5c0 5 5 8 9 10 4-2 9-5 9-10V7Z"/><path d="M9 12h6m-3-3v6"/>',
add:'<path d="M4 12h16m-8-8v16"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
w:'<path stroke-width="3.1" d="m2.5 7 4 10 5-9 4.8 9 5.2-12"/>'
}
const ico=(n,c='')=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="${c}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">${pic[n]}</svg>`
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
const money=n=>n.toLocaleString('ko-KR')+'원'
const pad=n=>String(n).padStart(2,'0')
Object.assign(pic,{
  coin:'<circle cx="12" cy="12" r="9.5"/><path d="m6.8 9 2.7 7 2.5-7 2.6 7 2.6-7M6 12h12"/>',
  tax:'<path d="M5 2.8h14v18l-3.5-2-3.5 2-3.5-2-3.5 2Z"/><path d="M9 7h6m-6 4h6m-6 4h3"/>',
  tools:'<path d="m6 16-2.5 2.5a1.8 1.8 0 0 0 2.6 2.6l7.2-7.2a6 6 0 0 0 7.5-7.5l-4.1 4.1-3.3-3.3L17.5 3a6 6 0 0 0-7.7 7.3L6 14"/>',
  pump:'<path d="M3 21h11m-9 0V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v17M5 10h8m0 3h2a1 1 0 0 1 1 1v3a2 2 0 0 0 4 0V9l-4-5M18 7v3h2"/>',
  power:'<path d="m14 2-10 12h7l-1 8 10-12h-7Z"/>'
})
const shortcuts=[
 ['coin','자동차보험','과납금 확인','더 낸 보험료가 있을까?','보험 가입 당시 운전 경력이 제대로 반영됐는지 확인해 보세요. 손해보험협회 안내에서 ‘자동차보험 갱신시’ 아래의 과납보험료 환급신청을 선택하면 돼요.','보험료를 돌려받을 수 있는지는 보험사 확인이 필요해요.',[['손해보험협회 자동차보험 종합포털','https://carinfo.knia.or.kr/lmxsrv/mobile/adscSvc/adscSvcList.do']]],
 ['tax','자동차세','연납 신청 안내','자동차세를 미리 낼 때','차량 등록지에 맞는 납부 사이트에서 자동차세 연납 신청 기간과 공제액을 확인하세요. 이미 낸 내역이 있으면 먼저 납부 결과를 확인해 주세요.','서울 등록 차량은 서울시 ETAX, 그 밖의 지역은 위택스에서 확인하세요. 등록지는 자주 가는 지역과 다를 수 있어요.',[['서울시 ETAX · 자동차세 연납','https://etax.seoul.go.kr/jsp/AtmblRegiTaxYrInptAction.tran?gl_gubun=g&gnb_id=020501&lnb_id=020501'],['위택스 · 연세액납부 메뉴 이용','https://www.wetax.go.kr/']]],
 ['tools','리콜·무상수리','대상 조회','내 차도 대상일까?','자동차리콜센터에서 차량번호 또는 차대번호로 리콜 대상과 조치 여부를 조회할 수 있어요. 번호는 해당 사이트에 직접 입력해 주세요.','무상점검·수리 안내는 제조사가 통지를 요청한 내역에 한해 제공돼요. 최근 조치 내역은 시차가 있을 수 있어요.',[['자동차리콜센터에서 조회','https://www.car.go.kr/ri/recall/list.do']]]
]

Object.assign(pic,{
grid:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.75"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.75"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.75"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.75"/>',
train:'<rect x="5" y="2.5" width="14" height="16" rx="4"/><path d="M5 12h14M6 6h12M8 15h.3m7.4 0h.3M8 19l-2 2m10-2 2 2"/>',
suitcase:'<rect x="2.5" y="7" width="19" height="13" rx="3"/><path d="M8 7V4h8v3m-9 0v13m10-13v13"/>',
school:'<path d="m2 9 10-5 10 5-10 5L2 9Zm4 3v5q6 5 12 0v-5m3-2v7"/>',
heart:'<path d="M20 5c-3-3-6-1-8 1.5C10 4 7 2 4 5S2 12 4 14l8 7 8-7q4-4 0-9Z"/><path d="M4 12h5l2-3 2 6 2-3h4"/>',
show:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',
water:'<path d="M12 2c-3 5-7 8-7 12a7 7 0 0 0 14 0c0-4-4-7-7-12Zm-3 12q0 3 3 3"/>',
clock:'<circle cx="12" cy="12" r="9.3"/><path d="M12 6v6l4 2"/>',
gift:'<rect x="3" y="8.5" width="18" height="4" rx="1.5"/><path d="M5 12.5V21h14v-8.5m-7-4V21M12 8.5c0-8-10-7-6-2q1.6 2 6 2Zm0 0c0-8 10-7 6-2q-1.6 2-6 2Z"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h.2m3.8 0h.2m3.8 0h.2M8 17h.2m3.8 0h.2"/>',
pencil:'<path d="M4 16 17 3l4 4L8 20l-5 1 1-5ZM14 6l4 4"/>',
car:'<path d="M4 10l2-5h12l2 5M3 10h18v8H3zM5 18v2m14-2v2M6 14h1m10 0h1"/>',
ticket:'<path d="M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6ZM15 5v2m0 4v2m0 4v2"/>',
mus:'<path d="M9 17V6l11-3v11M9 10l11-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/>',
sparkle:'<path d="m10 3 2.6 7.3L20 13l-7.4 2.6L10 23l-2.5-7.4L.5 13l7-2.7L10 3Zm9-2v6m-3-3h6"/>',
calc:'<rect x="4" y="2.5" width="16" height="19" rx="3"/><rect x="7.5" y="6" width="9" height="3" rx=".75"/><path d="M8 13h.1M12 13h.1M16 13h.1M8 17h.1M12 17h.1M16 17h.1"/>',
map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15m6-12v15"/>',
copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
})
// The calendar follows Korea. Source timestamps never advance just because the app was opened.
const isoDay=ms=>new Date(ms).toISOString().slice(0,10)
const shiftDay=(d,n)=>isoDay(Date.parse(d+'T00:00:00Z')+n*86400000)
const SNAP=isoDay(Date.now()+9*3600000)
const SAT=shiftDay(SNAP,6-((new Date(SNAP).getUTCDay()||7))),SUN=shiftDay(SAT,1)
const govDate=NABI_DATA.asOf.gov,latestData=Object.values(NABI_DATA.asOf).sort().at(-1)
const eventStamp=x=>x.checked||'2026-12-30'
const pendingReview=new Set(NABI_DATA.review)
const VEH={regular:'일반 승용차',compact:'경차',ev:'전기·수소차',clean:'저공해차',diesel:'노후 경유차',all:'모든 차종'}
const groups={all:'전체',auto:'자동차',life:'생활 혜택',cult:'무료 문화'}
const byDay=x=>new Date(x+'T00:00:00Z')
const weekDay=x=>'일월화수목금토'[byDay(x).getUTCDay()]
const fmt=(x,y=false)=>x?(y?x.slice(0,4)+'.':'')+Number(x.slice(5,7))+'.'+Number(x.slice(8)):''
const longDate=x=>fmt(x,true)+' ('+weekDay(x)+')'
const span=(e,full=false)=>e.start===e.end?(full?longDate(e.start):fmt(e.start)+' ('+weekDay(e.start)+')'):fmt(e.start,full)+' ~ '+fmt(e.end,full)
const overlap=(e,s,t)=>e.start<=t&&e.end>=s
const nfmt=n=>Number(n).toLocaleString('ko-KR')
const tabList=[['home','home','혜택 홈'],['discover','grid','전체 탐색'],['saved','bookmark','저장함'],['profile','user','내 정보']]
const cars=CATALOG.car.map(x=>({...x,id:'a'+x.id,tab:'auto',icon:x.category,sub:x.label,rank:x.priority,ended:x.status==='ended'}))
const details=[
 ['train','매달 대중교통비 환급','참여 지자체에 거주하며 대중교통을 이용하는 회원','K-패스 카드 발급 후 회원 가입과 카드 등록을 마쳐야 해요. 이용 횟수와 환급 방식은 모두의 카드 안내를 확인해 주세요.'],
 ['power','전기 사용을 줄이면 요금 차감','주택용 전기를 사용하는 가구','이전 사용량과 비교해 절감 실적을 산정해요. 이사를 했거나 사용량 자료가 부족하면 신청 가능 여부를 확인하세요.'],
 ['suitcase','전국 휴양콘도 회원가 이용','근로자와 가족','희망일과 지역을 선택해 신청하세요. 객실 수와 선정 기준에 따라 배정 여부가 달라져요.'],
 ['school','직무 교육비 지원','직업 훈련을 원하는 재직자와 구직자','대기업 근로자는 연령과 임금에 따라 발급이 제한될 수 있어요. 고용24에서 발급 요건과 과정별 본인 부담금을 확인하세요.'],
 ['coin','관악구 가맹점 결제 할인','관악구 가맹점을 이용하는 소비자','거주지와 관계없이 구매할 수 있어요. 발행 회차별 판매 시각과 할인율, 남은 물량을 확인하세요.'],
 ['heart','체력 측정과 운동 상담','체력 측정과 운동 상담을 원하는 분','가까운 체력인증센터에서 연령별 체력 측정과 운동 상담을 제공해요. 센터별 예약 가능 시간을 확인하세요.'],
 ['show','영상 제작과 방송 체험','영상 제작과 미디어를 배우고 싶은 분','지역 시청자미디어센터의 체험 프로그램과 온라인 강좌를 확인하세요. 수강 인원과 회원 요건이 과정마다 달라요.'],
 ['water','가정 방문 수질 검사','수돗물을 사용하는 가구','관할 수도사업소에 방문 가능한 일정과 검사 항목을 확인하면 돼요.'],
 ['긴급','생활 속 법률 문제 상담','법률 상담이 필요한 국민','방문, 전화 등 상담 방식에 따라 예약이 필요할 수 있어요. 소송 비용 지원은 별도 심사를 거쳐요.'],
 ['book','재무 설계와 금융사기 예방 교육','생활 금융을 배우고 싶은 분','신용 관리, 재무 설계 등 주제별 교육의 신청 방법과 수강 일정을 확인하세요.'],
 ['coin','노후 준비 상태 점검','은퇴 후 생활을 설계하려는 국민','준비 상태를 진단하고 필요한 상담이나 교육으로 연결해 드리는 서비스예요.'],
 ['school','학위 취득을 위한 학습 상담','학점은행제 이용자와 이용 희망자','직장과 학업을 병행할 수 있도록 학점 이수 계획을 상담해요. 수강료 지원은 포함되지 않아요.'],
 ['heart','직장 스트레스 상담','상시근로자 300인 미만 중소기업 소속 근로자 등','소속 사업장 기준과 상담 가능 횟수, 신청 자격을 근로복지공단에서 확인하세요.'],
 ['suitcase','이직과 다음 경력 준비','40세 이상 재직자 등','중장년내일센터에서 경력 설계와 전직 준비를 돕는 프로그램을 찾아보세요.'],
 ['긴급','일상 속 사고 보장 확인','관악구에 주민등록을 둔 구민 등','사고가 발생한 날의 보험 기간과 보장 항목을 확인하세요. 가입 상태와 실제 지급 여부는 달라요.'],
 ['긴급','자전거 사고 보험 확인','관악구에 주민등록을 둔 구민 등','사고일의 보험 기간과 상해 기준, 청구 방법을 구청에 확인하세요.']
]
const living=CATALOG.life.map((x,i)=>({...x,id:'l'+x.id,tab:'life',area:x.who==='지역'?'서울':'전국',icon:details[i][0],sub:details[i][1],rule:details[i][2],action:details[i][3],category:x.kind,rank:i})).concat(CATALOG.more,CATALOG.nabi)
const picks=['e1095732','e3073454','e2048902','e2641128','e3576410','e3434800','e3035607','e2640874','e674004','e141375','ePF309757','e4144229','e2702333','e2531702']
const events=CATALOG.events.map(e=>({...e,tab:'cult',category:e.kind,icon:({공연:'mus',전시:'show',축제:'ticket'})[e.kind],ended:e.end<SNAP,rank:picks.includes(e.id)?picks.indexOf(e.id):e.kind==='축제'?30:e.kind==='공연'?40:e.photo?50:70})).sort((a,b)=>a.rank-b.rank||a.end.localeCompare(b.end))
const active=events.filter(e=>!e.ended),old=events.filter(e=>e.ended).sort((a,b)=>b.end.localeCompare(a.end))
const all=[...cars,...living,...events],idx=new Map(all.map(e=>[e.id,e]))
const matched=([a,b])=>a.localeCompare(b,'ko-KR')
const escapeAttr=esc
const iconButton=(a,n,label,v='',cls='')=>`<button class="iconBtn ${cls}" data-act="${a}" data-v="${esc(v)}" title="${esc(label)}" aria-label="${esc(label)}">${ico(n)}</button>`
const button=(act,title,v='',cls='btn')=>`<button class="${cls}" data-act="${act}" data-v="${esc(v)}">${title}</button>`
const tag=(text,cls='')=>`<span class="tag ${cls}">${esc(text)}</span>`
const link=(url,title,cls='btn white',name='out')=>/^https?:\/\//.test(url||'')?`<a class="${cls}" target="${nativeNabi?'_self':'_blank'}" rel="noopener noreferrer" href="${esc(url)}">${esc(title)}${ico(name,'s')}</a>`:''
const avatar=(icon)=>`<span class="avatar ${icon}">${ico(icon)}</span>`
const chip=(act,v,text,yes)=>`<button class="chip ${yes?'selected':''}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!yes}">${text}</button>`
const norm=v=>String(v??'').toLowerCase().replace(/[\s\-._·,\[\]()]/g,'')
const saveKey=id=>idx.has(id)?programKey(idx.get(id)):id
const saved=id=>prefs.saved.some(k=>saveKey(k)===saveKey(id))
const bookmark=(e,mode='')=>`<button type="button" title="${saved(e.id)?'저장 해제':'저장'}" class="iconBtn mark ${mode} ${saved(e.id)?'marked':''}" data-act="save" data-v="${e.id}" aria-label="${esc(e.title)} ${saved(e.id)?'저장 해제':'저장'}" aria-pressed="${saved(e.id)}">${ico('bookmark')}</button>`
const selectOpts=(arr,v)=>arr.map(([id,s])=>`<option value="${esc(id)}" ${id===v?'selected':''}>${esc(s)}</option>`).join('')
const combo=(id,opts,value,label)=>`<label class="select">${label?'<span>'+label+'</span>':''}<select id="${id}" aria-label="${label||'선택'}">${selectOpts(opts,value)}</select>${ico('down','s')}</label>`
const empty=(title,sub,more='',icon='bookmark')=>`<div class="empty">${kitten(icon==="book"?6:icon==="bookmark"?5:4,"bigKit")}<h3>${esc(title)}</h3><p>${esc(sub)}</p>${more}</div>`

