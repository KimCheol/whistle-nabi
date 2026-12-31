'use strict'
const friends=[
 ['공구','차량 관리'],['구름','생활비 절약'],['치즈','공연'],['잉크','배움과 일'],
 ['호두','우리 집'],['솜이','휴식과 여행'],['모카','상담과 지원'],['후추','운동과 여가'],
 ['꼬미','반려동물'],['보리','가족 운전'],['열무','주거'],['새싹','친환경'],
 ['물감','전시'],['별이','축제'],['부릉','도로·주차'],['우비','안전·보호']
]
const catDay=()=>Math.floor((Date.now()+9*3600*1000)/86400000)
function currentCat(){
 const elapsed=prefs.cycle?Math.max(0,catDay()-prefs.catStart):0
 return (prefs.kitty+elapsed)%friends.length
}
function kitten(i,extra=''){return `<span class="kitten cat${i} ${extra}" aria-hidden="true"></span>`}
function catOf(x){
 if(Number.isInteger(x.guide))return x.guide
 if(x.tab==='auto')return x.category==='긴급'?15:['주차','통행'].includes(x.category)?14:0
 if(x.tab==='cult')return ({'전시':12,'축제':13,'공연':2})[x.kind]??2
 if(x.title.includes('자전거')&&!x.title.includes('보험')||x.title.includes('체력'))return 7
 if(/보험|피해구제/.test(x.title))return 15
 if(/휴양|관광|왕릉|생태체험/.test(x.title))return 5
 if(/상담|노후준비|프로그램/.test(x.title))return 6
 if(/공구|누수|라돈|수돗물/.test(x.title))return 4
 if(x.id==='lelec')return 11
 if(x.free)return ({'우리 집':4,'배움·일':3,'상담·지원':6,'나들이':5})[x.topic]??1
 return /내일배움|미디어|금융교육|생애경력/.test(x.title)?3:1
}
const bridge=[null,null,null,null,null,null,null,null,'pet','family','home','eco']
const guideOrder=[8,9,10,11,12,13,14,15,0,1,2,3,4,5,6,7]
function pickCat(i){
 const local=sponsored(living).filter(e=>!ignored(e)&&!apartFor(e)),auto=sponsored(cars).filter(e=>!e.ended&&!ignored(e)&&!apartFor(e)).sort(byRank)
 const near=local.filter(e=>e.area!=='전국'&&catOf(e)===i)
 const kind=({2:'공연',12:'전시',13:'축제'})[i]
 if(kind){
  const options=active.filter(e=>e.kind===kind&&!ignored(e))
  const here=sponsored(options)
  return here.find(e=>overlap(e,SAT,SUN))||here[0]||options.find(e=>overlap(e,SAT,SUN))||options[0]
 }
 const special=auto.find(e=>e.category==='통행'&&e.types.length<5)
 const choices={
  0:auto.find(e=>catOf(e)===0)||auto.find(e=>e.category==='긴급'),
  1:living[1],3:near[0]||idx.get('lmooc'),4:near[0]||living[7],
  5:near[0]||living[2],6:near[0]||idx.get('ltaxhelp'),7:near[0]||living[5],
  8:idx.get('lvet'),9:auto.find(e=>e.family==='road'),10:local.find(e=>e.nabi==='home'),
  11:idx.get('lgreen'),14:special||auto.find(e=>e.category==='통행'&&!e.nabi),
  15:near[0]||auto.find(e=>e.category==='긴급')
 }
 const pick=choices[i]
 if(pick&&!ignored(pick)&&!apartFor(pick))return pick
 return [...local,...auto].find(e=>catOf(e)===i)
}
function friendSpot(){
 const k=currentCat(),[n,theme]=friends[k],e=pickCat(k)
 if(!e)return `<section class="daily" aria-label="고양이 추천"><button class="choose" data-act="pick" aria-label="${n}의 친구들 보기">${kitten(k)}</button><button class="rec" data-act="matches"><small>${n} · ${theme}</small><b>다른 맞춤 혜택 둘러보기</b></button>${button('pick','고양이 변경','','changeCat')}</section>`
 return `<section class="daily" aria-label="고양이 추천">
 <button class="choose" data-act="pick" aria-label="${n}의 친구들 보기">${kitten(k)}</button>
 <button class="rec" data-act="detail" data-v="${e.id}"><small>${n}의 추천 · ${theme}${inRegion(e)?'':' · 전국'}</small><b>${esc(e.title)}</b></button>
 ${button('pick','고양이 변경','','changeCat')}</section>`
}
function catsSheet(){
 return `<div class="inside catPicker"><h2>오늘은 누구랑 볼까요?</h2><p class="intro">한 마리를 고르면 그 친구의 추천이 홈에 고정돼요.</p>
 <button type="button" role="switch" aria-checked="${prefs.cycle}" data-act="cycle" class="cycle">
 <span>매일 다른 고양이 만나기<small>한국 시간 기준으로 추천 주제도 바뀌어요.</small></span><i aria-hidden="true"></i></button>
 <div class="catChoice">${guideOrder.map(i=>`<button data-act="cat" data-v="${i}" aria-pressed="${currentCat()===i}" class="${currentCat()===i?'chosenCat':''}">${kitten(i)}<b>${friends[i][0]}</b><small>${friends[i][1]}</small>${currentCat()===i?ico('check','tiny'):''}</button>`).join('')}</div>
 </div>`
}
function guideLine(x){
 const i=catOf(x)
 const msg=({
  0:'내 차의 연식과 등록 조건을 먼저 확인해 보세요.',
  1:'참여 지역과 이용 조건을 먼저 살펴보세요.',
  2:'무료 공연도 사전 예약이나 티켓 수령이 필요할 수 있어요.',
  3:'모집 기간과 교재비 등 추가 비용을 확인해 보세요.',
  4:'방문 전 준비물과 이용 가능한 날짜를 확인해 보세요.',
  5:'방문할 날짜의 운영 시간과 예약 방법을 확인해 보세요.',
  6:'상담을 받기 전에 필요한 자료를 모아두면 좋아요.',
  7:'운영 시간과 접수 방법을 먼저 확인해 보세요.',
  8:({lvet:'지역 통계를 비교할 수 있어요. 실제 비용은 병원에서 확인해 주세요.',ladopt:'아래 자료 출처에서 반려견과 반려묘 과정을 각각 열 수 있어요.',lpettrip:'동반 가능 표시가 있어도 방문 전에 한 번 더 확인해요.'})[x.id]||'어떤 동물이 대상인지, 등록과 본인부담 조건이 있는지 살펴보세요.',
  9:x.family==='tax'?'취득세 감면은 만 18세 미만인 자녀를 세어요.':'통행료 할인은 같은 등본에 있는 만 19세 미만 자녀를 세어요.',
  10:'무주택 여부와 소득을 누구 기준으로 보는지 확인해요.',
  11:x.id==='lelec'?'제품에 따라 수거 가능한 최소 수량이 달라요.':'먼저 참여 신청을 하고 실적이 잡히는지 확인하세요.',
  12:'전시 기간 중에도 쉬는 날이 있어요. 관람 시간도 확인해요.',
  13:'야외 축제라면 날씨와 당일 교통 안내도 살펴보세요.',
  14:x.category==='주차'?'방문할 주차장의 감면 조건과 증빙을 확인하세요.':'이용할 도로와 적용 시간에 따라 요금이 달라져요.',
  15:x.category==='긴급'?'안전한 곳에서 지원 범위와 연락처를 확인하세요.':'필요한 증빙과 신청 기한을 미리 확인해 보세요.'
 })[i]
 return `<div class="guideLine">${kitten(i,'guideAvatar')}<span><b>${friends[i][0]} · ${friends[i][1]}</b><small>${x.ended?'지난 소식이에요. 다음 일정을 기관에서 확인해 주세요.':msg}</small></span></div>`
}
const groupIds=['pet','family','home','eco']
const selection=[null,null]
function ageCheck(){
 const totals=selection.every(n=>n!==null)
 const options=['0명','1명','2명','3명 이상']
 return `<section class="ageBox"><div class="ageHead"><h3>자녀 나이별로 비교해요</h3>${button('clearAge','초기화','','moreLink')}</div>
 <p>선택 사항이에요. 인원은 이 화면에서만 사용해요.</p>
 ${['만 18세 미만','만 18세'].map((label,i)=>`<div class="ageChoices"><b>${label}</b><div role="group" aria-label="${label}">${options.map((n,k)=>chip('people',i+'-'+k,n,selection[i]===k)).join('')}</div></div>`).join('')}
 <div class="ageRows" aria-live="polite">${totals?[[18,selection[0],'자동차 취득세'],[19,selection[1]+selection[0],'고속도로 통행료']].map(([limit,count,name])=>`<div><span>${name} <small>만 ${limit}세 미만</small></span><b class="${count>=2?'fits':''}">${count>=2?'인원 충족':'2명 미만'}</b></div>`).join(''):button('sampleAge','예시로 보기 · 만 10세와 18세','','tryAge')}</div>
 ${totals?'<p>자녀 수와 나이만 비교했어요. 등본과 차량 등 다른 조건은 아래에서 확인해 주세요.</p>':''}</section>`
}
function nabiView(){
 const k=groupIds.includes(view.nabi)?view.nabi:'pet',id=groupIds.indexOf(k)+8
 const base=[...cars,...living].filter(e=>e.nabi===k&&!ignored(e))
 const list=sponsored(base,!view.everywhere)
 const intro=({pet:'병원에 가기 전 진료비를 살펴보거나 돌봄·입양 지원을 확인해요.',family:'자녀가 둘 이상이라면 두 가지 자동차 혜택의 기준을 비교해 보세요.',home:'전세보증금과 대출 이자 부담을 덜 수 있는 제도를 찾아보세요.',eco:'전자영수증을 받거나 에너지를 아끼고 포인트를 모아 보세요.'})[k]
 return `<section class="nabiPage"><div class="subHead"><h1>${iconButton('back','left','뒤로 가기')}주제별 혜택</h1>${button('pick','고양이 변경','','moreLink')}</div>
 <div class="themePicks">${groupIds.map((v,i)=>`<button data-act="theme" data-v="${v}" aria-pressed="${k===v}">${kitten(i+8,'themeKit')}<b>${friends[i+8][1]}</b></button>`).join('')}</div>
 <p class="themedBy"><b>${friends[id][0]}</b>${intro}</p>
 ${k==='family'?'<div id="ageRoot">'+ageCheck()+'</div>':''}
 ${['pet','home'].includes(k)?optionsRow():''}
 <div class="resultHead"><b aria-live="polite">${friends[id][1]} ${list.length}건</b>${k==='pet'?'<small>생활 정보 · 비용 지원 포함</small>':''}</div>
 <div class="benGrid">${list.map(benefit).join('')||(!base.length?button('ignoredList','관심 없어요 목록 보기','','moreLink'):'')}</div>
 ${list.length<base.length?button('wide','전국 '+base.length+'건 모두 보기','','btn stretch white addMore'):''}
 ${k==='pet'?'<p class="annotation">지역 사업은 거주지, 지정 보호센터, 예산 등 조건이 있어요. 진료비 비교와 교육은 정보 서비스예요.</p>':''}
 </section>`
}


const autoGovIds=new Set(GOV.filter(r=>/자동차|주정차|주차장|교통약자 이동|통행료|전기차|경유차|저공해차|승용차|차량|하이패스|친환경차/.test(r[1])).map(r=>r[0]))
const govTags={'all':'전체','auto':'자동차','person':'개인·가구','job':'내 근무 조건','rawJob':'원본 직장인 분류','extra':'직장인 분류 밖'}
const govText=GOV.map(r=>norm([r[0],r[1],r[2],r[4],r[7]].join(' ')))
function directory(){
 const selected=view.govTheme==='basicOnly'?'기본 분야로만 분류':themeIndex.get(view.govTheme)?.name
 const info=view.govTag==='job'?'내 근무 조건과 관심 분야를 반영했어요.':view.govTag==='rawJob'?'정부24의 직장인 분류에는 특정 직종·상황도 포함돼요.':view.govTag==='extra'?'정부24 직장인 분류 밖의 사업도 살펴볼 수 있어요.':'검색 전용 사업은 맞춤 추천에 포함되지 않아요.'
 return `<section class="gov"><div class="subHead"><h1>${iconButton('back','left','뒤로 가기')}정부24 혜택 검색</h1>${kitten(4,'headKit')}</div>
 ${queryBox(view.govQuery,true)}
 <button class="topicExplore" data-act="browseTopics">${kitten(3,'topicCat')}<span><b>${selected?esc(selected):'주제별로 찾아보기'}</b><small>전국 ${nfmt(coverage.total)}건 · 세부 주제 ${nfmt(coverage.topics)}개</small></span>${ico('arrow','s')}</button>
 <div class="govControls">
 <div class="chips">${Object.entries(govTags).map(([k,n])=>chip('govTag',k,n,k===view.govTag)).join('')}</div>
 <div class="govOption">${chip('freeWord','',ico('check','tiny')+'무료 언급',view.govFree)}${combo('govKind',[...new Set(['전체',...GOV.map(r=>r[4])])].map(v=>[v,v==='전체'?'모든 분야':v]),view.govKind,'')}</div></div>
 ${selected?button('clearGovTopic',esc(selected)+ico('close','s'),'','clearGovTopic'):''}
 <p class="annotation">${view.govFree?'무료라는 표현이 들어간 사업이에요. 실제 부담금은 사업마다 달라요.':info}</p>
 ${view.govTag==='job'?workLink():''}
 <div id="government">${directoryRows()}</div></section>`
}
function directoryRows(){
 const terms=view.govQuery.trim().split(/\s+/).map(norm).filter(Boolean)
 const workRows=view.govTag==='job'?new Map(workList(matchedGov(workItems)).map((g,i)=>[g.id.slice(1),i])):null
 const source=GOV.filter((r,i)=>{
  const f=r[6],topic=govClassification.get('g'+r[0])
  if(view.govTheme&&(view.govTheme==='basicOnly'?topic.key:topic.key!==view.govTheme))return false
  return (view.govKind==='전체'||view.govKind===r[4])&&(!view.govFree||(f&4))&&(view.govTag==='all'||(view.govTag==='auto'&&autoGovIds.has(r[0]))||(view.govTag==='person'&&(f&2))||(workRows?.has(r[0]))||(view.govTag==='rawJob'&&(f&1))||(view.govTag==='extra'&&!(f&1)))&&terms.every(t=>govText[i].includes(t)||norm(topic.name).includes(t))
 })
 const visible=mutedKeys.size?source.filter(r=>!mutedKeys.has('g'+r[0])):source
 const hidden=source.length-visible.length,include=view.includeGov??!!terms.length,list=include?source:visible
 if(workRows)list.sort((a,b)=>workRows.get(a[0])-workRows.get(b[0]))
 return `<div class="resultHead"><b aria-live="polite">검색 결과 ${nfmt(list.length)}건</b>${button('resetGov','조건 초기화','','moreLink')}</div>
 ${hidden?`<div class="govToggle">${chip('includeGov','',ico('check','s')+'추천에서 제외한 '+nfmt(hidden)+'건 포함',include)}</div>`:''}
 ${list.length?pawKey():''}<div class="govCards">${list.slice(0,view.govN).map(directoryCard).join('')}</div>
 ${view.govN<list.length?button('moreGov','20개 더 보기','','btn white addMore stretch'):''}${!list.length?empty('일치하는 사업이 없어요',hidden?'제외한 혜택을 포함하면 결과를 볼 수 있어요.':'다른 주제나 사업명으로 검색해 보세요.',hidden?button('includeGov','제외한 혜택 포함하기'):button('resetGov','전체 검색으로 돌아가기'),'discover'):''}`
}
