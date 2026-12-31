'use strict'
const STORAGE='whistle.three.benefits.v3'
let prefs={area:['서울'],car:'regular',kitty:8,cycle:true,catStart:catDay(),saved:[],logs:[]},persisted=true
readExtra({})
try{
 const p=JSON.parse(localStorage.getItem(STORAGE)||'{}')
 if(Array.isArray(p.area)&&p.area.length<3&&p.area.every(x=>CATALOG.regions.includes(x)))prefs.area=p.area
 readExtra(p)
 if(VEH[p.car])prefs.car=p.car
 if(Number.isInteger(p.kitty)&&friends[p.kitty])prefs.kitty=p.kitty
 if(Number.isInteger(p.catStart)&&p.catStart>0&&p.catStart<=catDay())prefs.catStart=p.catStart
 if(typeof p.cycle==='boolean')prefs.cycle=p.cycle
 if(Array.isArray(p.saved))prefs.saved=[...new Map(p.saved.filter(k=>idx.has(k)).map(k=>[saveKey(k),k])).values()]
 if(Array.isArray(p.logs))prefs.logs=p.logs.filter(x=>x.date&&Number.isSafeInteger(x.amount))
}catch{persisted=false}
const previously=prefs.seen,startVisit=previously||shiftDay(SNAP,-1)
prefs.seen=latestData
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify(prefs))}catch{persisted=false}}
persist()
let timer,undoDismissed=null
function toast(text,undo=null){
 clearTimeout(timer)
 const n=$('toast')
 if($('modal').open&&n.parentNode!==$('modal'))$('modal').append(n)
 n.textContent=text;n.classList.add('visible')
 undoDismissed=undo
 n.classList.toggle('undoable',!!undo)
 if(undo)n.insertAdjacentHTML('beforeend',button('undoIgnore','되돌리기','','undoIgnore'))
 timer=setTimeout(()=>{
  n.classList.remove('visible')
  n.querySelector('.undoIgnore')?.remove()
  undoDismissed=null
 },undo?5600:2150)
}
const locationName=()=>prefs.area.length?prefs.area.join(' · '):'전국'
const inRegion=e=>regionOK(e)
const carFit=e=>prefs.car==='all'||e.types.includes(prefs.car)
const sponsored=(data,region=true,car=true)=>data.filter(e=>!e.unverified&&(!region||inRegion(e))&&(e.tab!=='auto'||!car||carFit(e)))
const byRank=(a,b)=>a.rank-b.rank
function defaults(tab='home'){return {tab,hero:0,scope:'all',group:'전체',when:'모든 일정',day:SAT,district:'시·군·구',q:'',everywhere:false,allCars:false,limit:18,order:'추천순',saved:'all',govKind:'전체',govQuery:'',govN:20,govTag:'all',govFree:false,topic:'전체',dialog:null}}
let view=defaults(),draft,modal=$('modal')
const oldMode=()=>view.when==='지난 행사'
const snapState=()=>({page:{...view},scroll:Math.floor(window.scrollY),whistle:true})
history.scrollRestoration='manual'
const replace=()=>history.replaceState(snapState(),'')
replace()
function navigate(next,focus=false){
 replace();view={...defaults(),...next};history.pushState({page:{...view},scroll:0,whistle:true},'')
 render();scrollTo(0,0);if(focus)$('search')?.focus()
}
function explore(scope='all',extra={}){navigate({tab:'discover',scope,...extra})}
function show(type,value='',more={}){
 if(!view.dialog){view.rail=document.querySelector('.rail')?.scrollLeft||0;replace();history.pushState({},'')}
 view.dialog={type,value,...more};replace();renderModal()
}
function hide(){if(view.dialog)history.back()}
function stripModal(){if(modal.contains($('toast')))document.body.append($('toast'));modal.close();document.body.classList.remove('locked')}
window.addEventListener('popstate',ev=>{
 stripModal();view=ev.state?.whistle?ev.state.page:defaults();if(view.tab==='book')view=defaults('profile');if(view.tab!=='nabi')selection.fill(null);render()
 const offset=ev.state?.scroll||0
 scrollTo(0,offset)
 if(view.rail&&document.querySelector('.rail'))document.querySelector('.rail').scrollLeft=view.rail
 if(view.dialog){
  if((['settings','prefs','edit'].includes(view.dialog.type))&&!draft)draft=newDraft()
  renderModal()
 }
})
function nav(){
 $('top').innerHTML=`<button data-act="tab" data-v="home" class="brand" aria-label="휘슬 나비 홈"><span>${ico('w')}</span>휘슬 나비</button>
 <nav aria-label="메인 메뉴">${tabList.map(([id,icoName,label])=>`<button class="navlink ${id===view.tab||(id==='profile'&&view.tab==='ignored')||(id==='discover'&&['gov','nabi','news','atlas','due','alerts','outing','matches'].includes(view.tab))?'active':''}" data-act="tab" data-v="${id}" ${id===view.tab||(id==='profile'&&view.tab==='ignored')?'aria-current="page"':''}>${ico(icoName)}<span>${label}</span></button>`).join('')}</nav>
 <div class="tools">${button('settings',ico('pin')+locationName()+ico('down','s'),'','location')}${iconButton('search','discover','혜택 검색')}${iconButton('tab','settings','내 정보 설정','profile','settings')}</div>`
}
const artwork=(i)=>`<i class="art s${i}" aria-hidden="true"></i>`
const jumps=[['auto','자동차 혜택','통행료와 주차 할인'],['life','생활 혜택','생활비 지원과 환급'],['cult','무료 문화','공연과 전시, 축제'],['fuel','비용 계산기','주유·충전 비용 비교']]
function hero(){
 const town=locationName(),combo=prefs.area.length>1
 const hold=active.filter(e=>!ignored(e)&&localOK(e)&&overlap(e,SAT,SUN)).length
 const where=combo?'두 지역':town
 const freeCount=sponsored(CATALOG.more).filter(e=>!ignored(e)).length
 const themes=[
 ['nabi','나만의 생활 비서','길은 내비가,<br><strong>혜택은 나비가</strong>','주제별 보기','nabi'],
 ['friends','무료 생활 혜택 '+freeCount+'개','빌리고 배우고<br><strong>무료로 누려요</strong>','무료 혜택 보기','free'],
 ['winter','이번 주말 · '+fmt(SAT)+' – '+fmt(SUN),`${hold?where:'전국'}에서 즐기는<br><strong>무료 문화 나들이</strong>`,'주말 행사 보기','weekend'],
 ['mint','알뜰한 우리 집',`알아두면 든든한<br><strong>생활비 절약 혜택</strong>`,'생활 혜택 보기','life'],
 ['drive','주유 · 충전 계산기',`더 싼 ${prefs.car==='ev'?'충전소':'주유소'},<br><strong>돌아가도 이득일까?</strong>`,'비용 비교하기','fuel']
 ]
 const [cls,eye,title,cta,act]=themes[view.hero]
 return `<div class="hero ${cls}" id="hero" role="region" aria-label="추천 소식" aria-roledescription="슬라이드">
 <div class="backdrop"></div><button class="whole" data-act="heroCta" data-v="${act}"><span class="heroCopy"><span class="eyebrow">${ico(['sparkle','gift','calendar','coin','pump'][view.hero],'s')}${eye}</span>
 <span class="headline">${title}</span><span class="go">${cta}</span></span></button>
 <div class="dots">${themes.map((t,i)=>`<button class="${i===view.hero?'on':''}" data-act="slide" data-v="${i}" aria-label="${t[3]}" aria-pressed="${i===view.hero}"><i></i></button>`).join('')}</div></div>`
}
function benefit(x){
 return `<article class="benefit"><button class="openItem" data-act="detail" data-v="${x.id}">${kitten(catOf(x),'miniGuide')}
 <span class="word"><b>${esc(x.title)}</b><span>${(x.free||x.nabi)&&x.area!=='전국'?esc(x.area)+' · ':''}${x.ended?'모집 종료':esc(x.sub)}</span></span></button>${cardTools(x)}</article>`
}
const stateText=e=>e.ended?'종료':e.end===SNAP?'오늘까지':e.start>SNAP?'예정':'진행 중'
function image(e,detail=false){
 return e.photo?`<img src="${e.photo}" alt="" loading="${detail?'eager':'lazy'}" decoding="async">`:`<span class="noPhoto ${e.icon}">${ico(e.icon)}<b>${esc(e.kind)}</b></span>`
}
function eventCard(e,small=false){
 const sub=small?e.area+' '+e.district:e.area+' '+e.district+' · '+e.place
 return `<article class="eventCard"><button class="poster" data-act="detail" data-v="${e.id}">
 <span class="photo ${e.ended?'past':''}">${image(e)}<span class="onPhoto">${e.ended?'종료':esc(e.kind)}</span></span>
 <span class="eventTitle">${esc(e.title)}</span><span class="infoLine">${ico('pin','tiny')}${esc(sub)}</span>
 <span class="infoLine dateLine">${span(e)}${!small&&e.end===SNAP?' · 오늘까지':''}</span></button>${bookmark(e,'overlayMark')}${ignoreControl(e,'overlayMark')}</article>`
}
function quickbar(){
 return `<div class="quickbar">${jumps.map(([id,t,a],i)=>`<button data-act="jump" data-v="${id}">${artwork(i)}<span><b>${t}</b><small>${a}</small></span></button>`).join('')}</div>`
}
function toolsRow(){
 return `<section class="quickLinks"><h2>자동차 조회 서비스</h2><div>${shortcuts.map(([i,t,a],k)=>`<button data-act="shortcut" data-v="${k}">${avatar(i)}<span><b>${t}</b><small>${a}</small></span></button>`).join('')}</div></section>`
}
function home(){
 const nearby=active.filter(e=>!ignored(e)&&localOK(e)&&overlap(e,SAT,SUN))
 const weekly=(nearby.length?nearby:active.filter(e=>!ignored(e)&&overlap(e,SAT,SUN))).slice(0,6)
 if(prefs.area.length===2&&nearby.length){
  const other=nearby.find(e=>e.area!==weekly[0]?.area)
  if(other)weekly.splice(1,0,...(weekly.includes(other)?weekly.splice(weekly.indexOf(other),1):[other]))
 }
 return `${hero()}${quickbar()}${friendSpot()}${launchers()}<div class="homeSplit">
 <section class="picks"><div class="sectionHead"><h2>나의 맞춤 혜택</h2>${button('matches','추천 더 보기','','moreLink')}</div>
 ${pawKey()}<div class="favlist">${personalized().slice(0,4).map(x=>miniCard(x,curatedWhy(x))).join('')||button('matches','다른 맞춤 혜택 확인하기','','btn white stretch')}</div></section>
 <section class="outing"><div class="sectionHead"><h2>${!nearby.length?'전국 ':''}주말 무료 행사</h2>${button('weekend','전체 보기','','moreLink')}</div>
 <div class="rail">${weekly.map(e=>eventCard(e,true)).join('')}</div>
 ${!weekly.length?'<p class="annotation">이번 주말에 확인된 무료 행사가 없어요.</p>':nearby.length?'':'<p class="annotation">선택한 지역에 일정이 없어 전국 행사를 보여드려요.</p>'}</section>
 </div>
 <section class="summary"><button data-act="tab" data-v="saved">${ico('bookmark')}<span>저장한 혜택</span><b>${prefs.saved.length}개</b></button>
 <button data-act="tab" data-v="profile">${ico('user')}<span>내 정보</span><b>맞춤 설정</b></button></section>${toolsRow()}${govBanner()}`
}
function tabs(keys,cur,act='category'){
 return `<div class="tabs">${Object.entries(keys).map(([k,v])=>button(act,v,k,cur===k?'sel':'')).join('')}</div>`
}
const fooFields={auto:['전체','통행','주차','지원','긴급'],life:['전체','무료 이용','반려동물','주거','친환경','비용 절감','생활 서비스','사고 보장'],cult:['전체','공연','전시','축제']}
function queryBox(q,gov=false){
 return `<div class="query">${ico('discover')}<input id="${gov?'govSearch':'search'}" type="search" autocomplete="off" enterkeyhint="search" placeholder="${gov?'지역, 기관, 지원 사업명 검색':'혜택, 행사, 지역을 검색해 보세요'}" aria-label="${gov?'정부24 사업 검색':'혜택과 행사 검색'}" value="${esc(q)}">${iconButton(gov?'govClear':'clear','close','검색어 지우기','','clear'+(q?'':' hidden'))}</div>`
}
function filters(){
 const scope=view.scope;let f=''
 if(scope!=='all')f+=`<div class="chips">${fooFields[scope].map(a=>chip('group',a,a==='통행'?'통행료':a,view.group===a)).join('')}</div>`
 if(scope==='life'&&view.group==='무료 이용'){
  f+=`<div class="chips timeChips freeTopics">${['전체','우리 집','배움·일','상담·지원','나들이'].map(k=>chip('topic',k,k==='전체'?'모든 주제':k,k===view.topic)).join('')}</div>`
 }
 if(scope==='cult'){
  const opts=['모든 일정','오늘','이번 주말','날짜 선택','지난 행사']
  f+=`<div class="chips timeChips">${opts.map(a=>chip('when',a,a==='날짜 선택'&&view.when===a?fmt(view.day)+' ('+weekDay(view.day)+')':a,view.when===a)).join('')}</div>`
  if(view.when==='날짜 선택')f+=`<div class="datePick"><label for="day">행사 기간에 포함되는 날</label><input id="day" type="date" value="${view.day}" min="${firstEvent}" max="${lastEvent}"></div>`
 }
 return f
}
const firstEvent=events.map(e=>e.start).sort()[0]||SNAP,lastEvent=events.map(e=>e.end).sort().at(-1)||SNAP
function description(t){return t==='cult'?'무료 입장 기준이에요. 휴관일과 사전 예약은 행사 안내를 확인하세요.':t==='auto'?'차량 조건과 이용 장소에 따라 감면 여부가 달라질 수 있어요.':'신청 전 소득·연령 등 기관별 요건을 확인하세요.'}
function optionsRow(){
 const loc=!prefs.area.length||view.everywhere,auto=view.scope==='auto'||view.scope==='all'
 const districts=[...new Set(sponsored(oldMode()?old:view.when==='날짜 선택'?[...old,...active]:active,!loc).map(x=>x.district))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'ko-KR'))
 return `<div class="optionRow">${button('settings',ico('pin','s')+locationName()+ico('down','tiny'),'','cond')}
 ${auto?button('prefs',ico('car','s')+VEH[prefs.car]+ico('down','tiny'),'','cond'):''}
 ${view.scope==='cult'&&!loc&&prefs.area.length===1&&districts.length?combo('district',['시·군·구',...districts].map(v=>[v,v]),view.district,''):''}
 ${prefs.area.length?chip('wide','',ico('check','tiny')+'전국 보기',view.everywhere):''}
 ${auto&&prefs.car!=='all'?chip('allCars','',ico('check','tiny')+'모든 차종',view.allCars):''}</div>`
}
function lookup(x,q){
 if(!q)return true
 const terms=[friends[catOf(x)][0],x.title,x.area,x.district,x.place,x.sub,x.category,x.org,x.rule,x.address,x.free?'무료 이용 '+x.topic+' '+x.action:'',x.nabi?[friends[catOf(x)][0],x.action,x.nabi==='pet'?'반려견 반려묘 강아지 고양이':''].join(' '):'',x.tab==='cult'?'무료 문화행사':x.tab==='auto'?'자동차':'생활 혜택',x.id.slice(1)]
 return norm(q).length===0||q.trim().split(/\s+/).every(term=>norm(terms.join(' ')).includes(norm(term)))
}
function results(){
 const {scope,when,group,district,q,order}=view
 const match=x=>(q.trim()||!ignored(x))&&lookup(x,q)&&(group==='전체'||group===x.category)&&(view.topic==='전체'||x.topic===view.topic)
 const valid=list=>sponsored(list,!view.everywhere,!view.allCars).filter(match)
 const autos=valid(cars).sort((a,b)=>Number(a.ended)-Number(b.ended)||byRank(a,b)),services=valid(living).filter(x=>!x.ended)
 if(scope==='life'&&group==='무료 이용'&&order==='추천순'&&!view.everywhere&&prefs.area.length){
   const first=services.findIndex(x=>x.area!=='전국')
   if(first>=0)services.unshift(services.splice(first,1)[0])
 }
 if(group==='전체'&&order==='추천순'&&!q&&services.length>5){
   const featured=['lvet','lgreen','lelec','lmooc'].map(id=>services.find(x=>x.id===id)).filter(Boolean)
   featured.forEach((x,i)=>{services.splice(services.indexOf(x),1);services.splice(1+i*2,0,x)})
 }
 const ev=valid(oldMode()?old:when==='날짜 선택'?[...active,...old]:active).filter(x=>(district==='시·군·구'||x.district===district)&&(when==='오늘'?overlap(x,SNAP,SNAP):when==='이번 주말'?overlap(x,SAT,SUN):when==='날짜 선택'?overlap(x,view.day,view.day):true))
 if(order==='종료 임박순')ev.sort((a,b)=>a.end.localeCompare(b.end))
 if(order==='시작일순')ev.sort((a,b)=>a.start.localeCompare(b.start))
 if(order==='이름순')for(const a of [autos,services,ev])a.sort((x,y)=>x.title.localeCompare(y.title,'ko-KR'))
 return {auto:autos,life:services,cult:ev}
}
const govBanner=()=>`<button data-act="gov" class="govLink">${avatar('discover')}<span><b>정부24 혜택 더 찾아보기</b><small>전국 ${nfmt(GOV.length)}건 · 세부 주제 ${nfmt(coverage.topics)}개</small></span></button>`
function resultArea(){
 const items=results(),sc=view.scope,allMode=sc==='all',cat=allMode?['auto','life','cult']:[sc]
 const count=cat.reduce((n,t)=>n+items[t].length,0)
 const orders=sc==='cult'?['추천순','종료 임박순','시작일순','이름순']:['추천순','이름순']
 let text=`<div class="resultHead"><b aria-live="polite">${oldMode()?'종료된 행사 ':''}총 ${nfmt(count)}건</b>${combo('sort',orders.map(t=>[t,t]),view.order,'')}</div>`
 if(!count)text+=empty('조건에 맞는 결과가 없어요','지역을 넓히거나 필터를 바꿔 보세요.',button('reset','전국 · 전체 조건으로 보기'),'discover')
 else for(const t of cat){
  if(!items[t].length)continue
  const list=items[t].slice(0,allMode?4:view.limit)
  text+=`<section class="results">${allMode?`<div class="sectionHead"><h2>${groups[t]} ${items[t].length}</h2>${items[t].length>list.length?button('subset','모두 보기',t,'moreLink'):''}</div>`:''}
  <div class="${t==='cult'?'eventGrid':'benGrid'}">${list.map(x=>t==='cult'?eventCard(x):benefit(x)).join('')}</div></section>`
 }
 if(!allMode&&count>view.limit)text+=button('more','더 보기 · '+view.limit+' / '+nfmt(count),'','btn white stretch addMore')
 if(['all','life'].includes(sc))text+=govBanner()
 if(sc==='auto'){
   text+=`<button data-act="govAuto" class="govLink">${avatar('discover')}<span><b>정부24 자동차 관련 공고 더 보기</b><small>전국 ${nfmt(autoGovIds.size)}건 · 지원 대상은 공고에서 확인해요</small></span>${ico('arrow','s')}</button>`
   if(!view.q)text+=toolsRow()
 }
 return text
}
function discover(){
 return `<section class="explore"><div class="subHead"><h1>${kitten(({auto:0,life:1,cult:2,all:4})[view.scope],'headKit')}전체 탐색</h1>${button('resetLocal','조건 초기화','','moreLink')}</div>${queryBox(view.q)}${view.scope==='all'?launchers():''}${tabs(groups,view.scope)}${filters()}${optionsRow()}
 <p class="annotation">${view.group==='무료 이용'?'무료로 이용할 수 있는 서비스를 골랐어요. 대상 조건과 추가 비용은 상세에서 확인하세요.':view.scope==='cult'?(view.when==='이번 주말'?fmt(SAT)+'(토) ~ '+fmt(SUN)+'(일) · ':oldMode()?'종료된 일정 · ':'')+description('cult'):description(view.scope)}</p>
 <div id="results">${resultArea()}</div></section>`
}


function savedView(){
 const list=prefs.saved.map(id=>idx.get(id)).filter(x=>x&&(view.saved==='all'||x.tab===view.saved))
 return `<div class="subHead"><h1>저장함 <em>${prefs.saved.length}</em></h1></div>
 ${tabs(groups,view.saved,'savedTab')}
 ${!list.length?empty('아직 저장한 '+(view.saved==='cult'?'행사가':'혜택이')+' 없어요','분홍색 하트 발바닥을 눌러 혜택을 모아 보세요.',button('jump','혜택 둘러보기',view.saved)) :`<div class="savedList">${list.map(x=>x.tab==='cult'?`<article class="benefit"><button class="openItem" data-act="detail" data-v="${x.id}"><span class="thumb">${image(x)}</span><span class="word"><b>${esc(x.title)}</b><span>${stateText(x)} · ${esc(x.area)} · ${span(x)}</span></span></button>${cardTools(x)}</article>`:benefit(x)).join('')}</div>`}
 <p class="annotation">저장한 항목은 지역과 차종을 바꿔도 ${storagePlace}에 남아요.</p>`
}
function render(){
 nav()
 const body={home,discover,saved:savedView,profile:profileView,ignored:ignoredView,matches:matchView,gov:directory,nabi:nabiView,news:newsView,due:dueView,alerts:dueView,outing:outingView,atlas:atlasView}[view.tab]()
 $('main').innerHTML=body+`<footer>${button('about',ico('info','s')+'정부24 '+fmt(govDate,true)+' · 자료 출처와 안내','','about')}
 ${!persisted?'<small>이 환경에서는 저장한 정보가 현재 화면에서만 유지돼요.</small>':''}</footer>`
 geoRender()
}
function detailUrl(e){
 const key=encodeURIComponent(e.id.slice(1))
 if(e.id.startsWith('ePF'))return ['KOPIS 공연 정보','https://kopis.or.kr/mob/db/pblprfrView.do?mt20Id='+key]
 if(e.kind==='축제'||e.source==='tour')return ['한국관광공사 행사 안내','https://korean.visitkorea.or.kr/kfes/detail/fstvlDetail.do?Flag=Y&cmsCntntsId='+key]
 return ['문화포털 상세 안내','https://www.culture.go.kr/portal/cltInfo/oneCltInfo/oneCltInfoView.do?menuNo=200010&pblprfrSn='+key]
}
const meta=(label,text)=>text?`<div class="meta"><dt>${esc(label)}</dt><dd>${esc(text)}</dd></div>`:''
function eventDetail(x){
 const [org,src]=detailUrl(x)
 const map=q=>'https://map.naver.com/p/search/'+encodeURIComponent(q)
 const spot=({'e1095732':'청계광장','e3073454':'광화문광장','e3035607':'광화문광장','e2048902':'해운대해수욕장','e3576410':'광복로','e3434800':'동래역','e674023':'주문진 도깨비 방파제'})[x.id]||x.place.split(/[(,]/)[0].replace(/ (일원|일대)$/,'').trim()
 const place=x.area+' '+x.district+' '+spot
 const near=place
 const code=x.id.slice(1)
 return [`${x.photo?`<button class="fullimage ${x.kind==='축제'&&code!=='3035607'?'land':'portrait'}" data-act="zoom" aria-label="행사 이미지 크게 보기">${image(x,true)}<span>${ico('discover','s')}</span></button>`:''}
 <div class="inside"><div class="badges">${tag('무료 '+x.kind,'v')}${tag(stateText(x),x.ended?'':'g')}${tag(x.area+' '+x.district)}</div>
 <h2>${esc(x.title)}</h2>${guideLine(x)}${watchBlock(x)}${x.note?`<p class="detailNote">${esc(x.note)}</p>`:''}
 <dl>${meta('기간',span(x,true))}${meta('관람 시간',x.time)}${meta('장소',x.place)}${meta('주소',x.address)}${meta('요금',x.fee)}${meta('관람 연령',x.age)}</dl>
 ${x.ended?'':`<div class="actionPair">${link(map(place),'위치 보기','btn white','map')}${link(map(near+' 주차장'),'주변 주차장','btn white','주차')}</div><p class="annotation">네이버 지도에서 검색해요. 주차요금과 이용 가능 여부는 주차장별로 달라요.</p>`}
 <div class="explain">${x.ended?'조사 당시 수집된 지난 행사예요. 다음 회차 일정은 주최 기관에서 확인하세요.':'무료 입장 행사도 사전 예약이 필요하거나 별도 체험비가 있을 수 있어요. 실제 운영일과 휴관일, 남은 좌석은 방문 전에 확인하세요.'}</div>
 <div class="sourceArea"><h3>일정과 요금 출처</h3>${link(src,org,'textlink')}${x.host&&x.host!==src?link(x.host,'주최 측·예매처 안내','textlink'):''}<small>자료 기준 ${fmt(eventStamp(x),true)} · ${esc(code)}${x.photo?' · 이미지 출처 동일':''}</small></div></div>`,
 `${bookmark(x,'bigMark')}${x.ended?link(src,'출처 보기','btn'):button('calendar',ico('calendar','s')+'일정 담기',x.id,'btn white')}${!x.ended?link(x.host||src,'행사 안내','btn'):''}`]
}
function benefitDetail(x){
 const auto=x.tab==='auto',ended=x.ended
 const primary=auto?x.sources[0].url:(x.link||x.url)
 const sources=auto?x.sources.map(s=>link(s.url,s.name,'textlink')).join(''):link(x.url,'정부24 · '+x.name,'textlink')+link(x.link,x.url?'관련 기관 안내':x.id==='ladopt'?'동물사랑배움터 · 반려묘 과정':x.org+' · 공식 안내','textlink')
 const note=auto?(x.extra||x.notice):''
 const refs=x.sourceRecords||[]
 const recent=refs.filter(r=>!r.directoryOnly).map(r=>`<h3>정부24 공고 · ${fmt(govDate,true)}</h3><p class="detailNote">${esc(r.title)}</p><dl>${meta('신청 기간',r.raw||'공고 확인')}${meta('지원 대상',r.rule)}${meta('지원 내용',r.desc)}</dl>`).join('')
 return [`<div class="inside"><div class="billboard">${guideLine(x)}<div>${tag(groups[x.tab],'v')} ${x.free?tag(x.topic+' · 무료','g'):''} ${tag(x.area)} ${x.serviceKind?tag(x.serviceKind,'g'):''} ${ended?tag('모집 종료'):''}</div><h2>${esc(x.title)}</h2><strong>${esc(x.sub)}</strong></div>
 ${curatedWhy(x)?'<div class="why">'+ico('sparkle','s')+' 내 정보와 연결된 조건 · '+esc(curatedWhy(x))+'</div>':''}${incomeDetail(x)}${watchBlock(x)}
 <dl>${meta('대상',x.rule)}${auto?meta('차량',x.types.length===5?'전체 차종 · 세부 조건 확인':x.types.map(k=>VEH[k]).join(', ')):meta('확인 시점',x.when)}${meta('담당 기관',x.org)}</dl>
 ${x.unverified?'<p class="explain">현재 정부24 목록에서 원문을 확인할 수 없는 카드예요. 담당 기관에 확인하세요.</p>':''}${recent}
 <h3>${ended?'다음 모집 확인하기':'이렇게 이용해요'}</h3><p class="detailNote">${esc(x.action)}</p>${note?`<p class="detailNote">${esc(note)}</p>`:''}
 <div class="explain">${ended?'이전 모집이 끝난 사업이에요. 새 공고가 나온 뒤 일정을 확인하세요.':'실제 대상과 이용 기간, 비용은 담당 기관에서 다시 확인해 주세요.'}</div>
 <div class="sourceArea"><h3>자료 출처</h3>${sources}${(x.also||[]).map(([title,url])=>link(url,title,'textlink')).join('')}<small>카드 작성 ${auto&&!x.asOf?'2026.12.12':'2026.12.30'}</small></div></div>`,
 `${bookmark(x,'bigMark')}${link(primary,auto||!x.link?'정부24 안내':x.cta||'기관 안내','btn')}`]
}
const energy={gas:['주유','L','연비',[1650,1600,40,3,12]],ev:['전기 충전','kWh','전비',[350,300,40,3,5]],hydro:['수소 충전','kg','연비',[10000,9500,4,3,90]]}
let costInputs={},energyMode='gas'
function calc(){
 const [t,unit,rate,arr]=energy[energyMode]
 const values=costInputs[energyMode]||arr
 return `<div class="inside"><div class="calcCat">${kitten(0,'headKit')}<h2>더 저렴한 곳까지 갈까요?</h2></div><p class="intro">가격 차이와 왕복으로 더 드는 비용을 비교해요.</p>
 <div class="chips">${Object.keys(energy).map(k=>chip('energy',k,energy[k][0],energyMode===k)).join('')}</div>
 <div id="comparison" aria-live="polite"></div>
 <div class="numbers">${['가까운 곳 단가','먼 곳 단가',t+'량','추가 왕복 거리',rate].map((label,i)=>`<label>${label}<span><input data-number="${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(values[i])}"><small>${['원/'+unit,'원/'+unit,unit,'km','km/'+unit][i]}</small></span></label>`).join('')}</div>
 ${button('example','예시 값 복원','','moreLink')}<p class="annotation">처음 표시한 단가와 수량은 계산 예시예요. 실시간 가격, 시간 비용, 추가 통행료는 반영하지 않아요. 추가 이동비는 먼 곳 단가로 계산해요.</p></div>`
}
function compute(){
 const ary=[...modal.querySelectorAll('[data-number]')].map(el=>el.value);costInputs[energyMode]=ary
 const r=$('comparison')
 if(ary.some((v,i)=>!v||!Number.isFinite(+v)||+v>1000000||+v<(i===3?0:0.001))){r.innerHTML='단가, 수량, 효율은 양수로 입력해 주세요. 추가 거리는 0부터 입력할 수 있어요.';return}
 const [a,b,q,d,k]=ary.map(Number),gap=(a-b)*q,travel=b*d/k,net=Math.round(gap-travel)
 r.innerHTML=`<strong>${net===0?'두 곳의 비용이 같아요':(net>0?'먼 곳이 ':'가까운 곳이 ')+money(Math.abs(net))+' 더 저렴해요'}</strong><small>단가 차이로 ${money(Math.round(Math.abs(gap)))} ${gap>=0?'절약':'추가'} · 이동비 ${money(Math.round(travel))}</small>`
}
function info(){
 return `<div class="inside sourceArea"><h2>휘슬 나비 · 3.x</h2><p class="detailNote">오늘은 ${longDate(SNAP)}이에요. 한국 시간 기준으로 주말과 남은 신청 기간을 계산해요. 신청 전 기관의 최신 공고를 확인하세요.</p>
 <h3>자료별 마지막 확인일</h3>
 <dl>${meta('정부24',fmt(govDate,true))}${meta('한국관광공사',fmt(NABI_DATA.asOf.tour,true))}${meta('문화포털',fmt(NABI_DATA.asOf.culture,true))}${meta('KOPIS',fmt(NABI_DATA.asOf.kopis,true))}</dl>
 <p>정부24는 공공서비스 목록과 지원 조건을 비교해요. 행사별 확인일은 각 상세 화면에서 확인할 수 있어요. 직접 정리한 카드와 지도에는 별도의 자료 기준일을 표시해요.</p>
 <h3>자동차와 생활</h3><p>자동차 카드 ${cars.length}개와 생활 카드 ${living.length}개는 2026년 12월에 정리했어요. 카드에 연결된 정부24 사업의 신청 기간과 대상은 상세 화면에서 비교할 수 있어요. 정부24에 새로 올라온 사업은 전체 검색과 새 소식에서 찾아보세요.</p>
 ${link('https://www.gov.kr/','정부24','textlink')}
 <h3>무료 문화행사</h3><p>공개 수집 자료와 문화포털에서 날짜·장소·무료 요금을 확인한 진행 및 예정 행사 ${active.length}건, 조사 기간 중 종료 행사 ${nfmt(old.length)}건이에요. 같은 행사 ID는 한 번만 보여줘요. 지역별 수집 차이와 갱신 지연이 있어요.</p>
 ${link('https://kopis.or.kr/','공연예술통합전산망','textlink')}${link('https://www.culture.go.kr/portal/cltInfo/oneCltInfo/list.do?menuNo=200010','문화포털','textlink')}${link('https://korean.visitkorea.or.kr/kfes/','한국관광공사 대한민국 구석구석','textlink')}
 <p class="annotation">사진과 포스터는 행사별 표시 기관의 자료예요. 선택 정보와 관심 지역, 고양이 설정, 저장함, 알림과 관심 없어요 목록은 ${storagePlace}에서만 관리해요. ${nativeNabi?'휘슬 계정을 바꾸거나 로그아웃해도 이 기기에 남아요. ':''} 다른 기기로 동기화되지 않아요.</p>
 <h3>주제 자동 분류</h3><p>정부24 ${nfmt(coverage.total)}건 중 ${nfmt(coverage.specific)}건은 사업명과 지원 내용 등을 바탕으로 ${nfmt(coverage.topics)}개 세부 주제로 분류했어요. 주제가 불분명한 ${nfmt(coverage.basic)}건은 공식 분야로만 찾을 수 있고 개별로 제외할 수 있어요. 자료를 갱신하면 새 사업도 같은 방식으로 분류해요. 실제 대상이나 내용과 다를 수 있어요.</p>
 <h3>관심 없어요</h3><p>한 혜택만 제외하면 같은 사업 번호를 가진 추천도 함께 빠져요. 사업 번호와 주제 분류, 사업명으로 묶을 수 있는 경우 비슷한 혜택도 선택할 수 있어요. 일부 혜택만 분류되며 주제별 건수는 개인 조건 적용 전 전국 기준이에요. 주제가 같은 새 혜택도 제외해요. 저장함과 직접 설정한 마감 알림, 직접 검색한 결과는 유지돼요. 내 정보에서 한 건씩 또는 주제별로 해제할 수 있어요.</p>
 <h3>연봉과 복지 혜택</h3><p>선택한 세전 연봉 구간 전체가 자료에 표시된 개인 연소득 상한을 넘을 때만 따로 표시해요. 현재 자료 중 상한을 따로 확인한 ${Object.keys(incomeCaps).length}개 사업을 비교하며 월급, 가구 합산액, 중위소득은 개인 연봉으로 환산하지 않아요. 다른 소득이나 산정 연도에 따라 실제 결과는 달라질 수 있어요.</p><p>저소득층, 기초생활수급자, 차상위계층은 직접 고른 항목만 추천에서 숨겨요. 사업명과 지원 대상 요약을 이용하므로 일부 분류에 오류나 누락이 있을 수 있어요. 숨긴 사업은 정부24 맞춤 후보에서 따로 볼 수 있고 저장함, 직접 설정한 마감 알림과 전체 검색은 유지돼요.</p>
 <h3>내 정보와 새 소식</h3><p>정부24 개인·가구 사업 중 중앙행정기관, 공공기관과 광역·기초 지자체 ${nfmt(govItems.length)}건을 비교해요. 지역은 담당 기관, 나이와 성별은 공공서비스 분류를 활용해요. 중앙·공공기관은 전국 공통 후보로 넣었으며 실제 대상 지역이 다를 수 있어요. 주거와 가족은 관련 주제를 우선해요. 근로 지원은 사업별 지원 대상과 선택한 근무 조건을 비교해요. 외국인 근로자나 광업·폐광 등은 추가로 찾는 지원에서 선택했을 때만 추천해요. 조건을 입력하지 않아 놓친 사업은 정부24 전체 검색에서 찾을 수 있어요. 연령이 일부 겹쳐도 표시해요.</p><p>지난 방문은 ${storagePlace}에 남은 자료 기준일을 사용해요. 신규·변경은 최대 90일 동안 수집한 자료 중 이름, 지원 안내와 신청 기간 등 확인 가능한 차이를 보여줘요. 기한은 종료일을 확인할 수 있는 일부 사업과 행사에만 표시해요. 신청 기간이 불명확한 사업은 원문을 확인하세요.</p>
 <h3>지도와 반려동물 나들이</h3><p>무료 행사와 좌표가 확인된 무료 표기 공영주차장, 공공·어린이도서관을 담았어요. 도서관의 대출과 일부 강좌는 이용 조건이 있을 수 있어요. 핀은 수집 좌표로 표시하며 행정 경계는 2023년 자료를 단순화한 참고용이에요. 개편된 지역은 경계와 명칭이 다를 수 있어요. 기관별 기준일과 동반 안내는 상세에서 확인할 수 있어요.</p>
 ${link('https://www.data.go.kr/data/15012896/standard.do','공공데이터포털 · 전국주차장정보표준데이터','textlink')}${link('https://www.data.go.kr/data/15013109/standard.do','공공데이터포털 · 전국도서관표준데이터','textlink')}
 ${link('https://github.com/KnellBalm/kr-admin-geojson','국가공간정보포털·공공데이터포털 경계 자료 · KnellBalm 가공','textlink')}
 <p class="annotation">공개 수집 자료</p>${link('https://github.com/2blissmh/kculture','kculture','textlink')}${link('https://github.com/Physxium/fundays','fundays','textlink')}${link('https://github.com/shoo99/benefit-alarm','benefit-alarm','textlink')}${link('https://github.com/orioncactus/pretendard','Pretendard · SIL OFL 1.1','textlink')}</div>`
}


function renderModal(preserve=false){
 const {type,value,existing}=view.dialog,x=idx.get(value)
 let title='',body='',action='',back=false
 if(type==='pick'){title='나비의 친구들 · 16마리';body=catsSheet()}else if(type==='detail'){
  title=x.tab==='cult'?'행사 상세':'혜택 상세'
  ;[body,action]=x.gov||x.walk||x.venue?moreDetail(x):x.tab==='cult'?eventDetail(x):benefitDetail(x)
 }else if(type==='edit'){
  title=value==='income'?'연봉 · 복지 혜택':value==='work'?'일과 학업 · 근무 조건':value==='base'?'나이대 · 성별':'주거 · 가족 · 반려동물';body=editExtras(value);action=button('apply','저장하고 추천에 반영')
 }else if(type==='topicPicker'){
  title=view.dialog.browse?'정부24 주제별 보기':'관심 없는 주제 추가';body=topicPicker(value,view.dialog.browse,view.dialog.find||'')
 }else if(type==='chooseScope'||type==='topicPreview'){
  const pick=type==='chooseScope',t=pick?themeOf(x):themeIndex.get(value)
  title=pick?'관심 없어요':'주제 미리보기'
  back=pick&&view.dialog.fromDetail
  if(!t||activeTopic(t.key)||pick&&ignored(x)||!themeCandidates(t).length){
   body='<div class="inside"><p>이미 반영한 설정이에요. 내 정보에서 확인해 주세요.</p></div>';action=button('close','확인')
  }else [body,action]=scopeSheet(t,pick?x:null)
 }else if(type==='askRestoreAll'){
  title='관심 없어요 전체 해제'
  body=`<div class="inside"><h2>${nfmt(mutedKeys.size)}건을 모두 해제할까요?</h2><p class="detailNote">개별 제외와 주제 제외를 모두 해제해요. 지역이나 연봉 등 내 정보에 설정한 조건은 유지돼요.</p></div>`
  action=button('close','취소','','btn white')+button('restoreAll','전체 해제')
 }else if(type==='clearProfile'){
  title='내 정보 초기화';body='<div class="inside"><p>지역은 전국, 차종은 모든 차종으로 바뀌고 선택 정보가 지워져요. 고양이, 저장한 혜택, 마감 알림, 관심 없어요 목록은 유지돼요.</p></div>';action=button('close','취소','','btn white')+button('reallyClear','초기화','','btn danger')
 }else if(type==='settings'||type==='prefs'){
  title=type==='prefs'?'지역과 차종':'관심 지역 설정';body=regionEditor(type==='prefs');action=button('apply','선택 완료')
 }else if(type==='fuel'){
  title='비용 계산기';body=calc();action=button('close','확인')
 }else if(type==='shortcut'){
  const [,,subtitle,t,desc,note,links]=shortcuts[+value];title=subtitle
  body=`<div class="inside"><h2>${t}</h2><p class="detailNote">${desc}</p><p class="explain">${note}</p><div class="sourceArea">${links.map(([l,u])=>link(u,l,'textlink')).join('')}</div></div>`;action=button('close','확인')
 }else if(type==='calendar'){
  title='일정 담기';back=true
  let min=x.start>SNAP?x.start:SNAP
  let date=view.when==='날짜 선택'&&view.day>=min&&overlap(x,view.day,view.day)?view.day:((view.tab==='home'||view.tab==='outing'||view.when==='이번 주말')&&overlap(x,SAT,SUN)?(x.start>SAT?x.start:SAT):min)
  if(view.tab==="outing"&&view.dayPick==="sun"&&overlap(x,SUN,SUN))date=SUN
  body=`<div class="inside"><h2>${esc(x.title)}</h2><p class="detailNote">${span(x,true)}</p><div class="form"><label>방문하고 싶은 날<input id="visit" required type="date" min="${min}" max="${x.end}" value="${date}"></label></div><p class="explain">${nativeNabi?'캘린더에서 선택한 날을 확인하고 저장하세요.':'선택한 날 하루만 캘린더 파일에 담아요. 저장한 파일을 캘린더 앱에서 열어 추가하세요.'} 방문 전 휴관일과 예약 여부를 확인해 주세요.</p></div>`
  action=button('ics',nativeNabi?'캘린더에 추가':'캘린더 파일 저장',value)
 }else if(type==='zoom'){
  title='행사 이미지';back=true
  body=`<img class="zoomImage" src="${x.photo}" alt="${esc(x.title)}">`
 }else if(type==='about'){
  title='서비스 안내';body=info();action=button('close','확인')
 }
 const scroll=preserve?(modal.querySelector('.sheetBody')?.scrollTop||0):0
 if(modal.contains($('toast')))document.body.append($('toast'))
 modal.innerHTML=`<div class="sheet"><div class="sheetTop">${type==='topicPreview'?iconButton('topicPicker','left','주제 목록으로 돌아가기',themeIndex.get(value)?.section||'work'):back?iconButton('detail','left','상세로 돌아가기',value):''}<strong id="sheetTitle">${title}</strong>${type==='detail'?ignoreControl(x,'detail'):''}${iconButton('close','close','닫기')}</div><div class="sheetBody">${body}</div>${action?`<div class="sheetAction">${action}</div>`:''}</div>`
 if(!modal.open){modal.showModal();document.body.classList.add('locked')}
 modal.querySelector('.sheetBody').scrollTop=scroll
 if(type==='fuel')compute()
}
function downloadCalendar(x){
 const input=$('visit')
 if(!input.reportValidity())return
 const when=input.value
 if(nativeNabi){sendToCalendar(when,x.title,x.place||'');return}
 const end=new Date(byDay(when).getTime()+86400000).toISOString().slice(0,10)
 const clean=t=>String(t).replace(/\\/g,'\\\\').replace(/[,;]/g,'\\$&').replace(/\r?\n/g,'\\n')
 const period=t=>t.replaceAll('-','')
 const dt=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const fold=t=>{
  let l='',buf=0
  for(const ch of t){const n=new TextEncoder().encode(ch).length;if(buf+n>74){l+='\r\n ';buf=1}l+=ch;buf+=n}
  return l
 }
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Whistle//Benefits 3//KO','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${x.id}-${period(when)}@whistle-benefits.local`,'DTSTAMP:'+dt,'DTSTART;VALUE=DATE:'+period(when),'DTEND;VALUE=DATE:'+period(end),'SUMMARY:'+clean(x.title),'LOCATION:'+clean(x.address||x.area+' '+x.place),'DESCRIPTION:'+clean(x.place+' · '+x.fee+'\n방문 전 운영일과 사전 예약 여부를 확인하세요.'),'URL:'+detailUrl(x)[1],'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n')
 const url=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='whistle-'+x.id+'-'+when+'.ics';modal.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
 toast('캘린더에서 내려받은 파일을 열어 주세요.')
}
function updateMarks(id){
 document.querySelectorAll('.mark[data-v]').forEach(b=>{
  if(saveKey(b.dataset.v)!==saveKey(id))return
  const x=idx.get(b.dataset.v)
  b.title=saved(id)?'저장 해제':'저장'
  b.classList.toggle('marked',saved(id));b.setAttribute('aria-pressed',saved(id));b.setAttribute('aria-label',x.title+(saved(id)?' 저장 해제':' 저장'))
 })
 if(document.querySelector('.summary button b'))document.querySelector('.summary button b').textContent=prefs.saved.length+'개'
 if(view.tab==='saved')render()
}
function changeSlide(num){view.hero=(num+5)%5;$('hero').outerHTML=hero();replace()}
function redraw(partial=false){
 if(partial&&$('results'))$('results').innerHTML=resultArea()
 else render()
 replace()
}
let startX=null,startY=null,blockClick=false
document.addEventListener('touchstart',e=>{if(e.target.closest('#hero')){startX=e.touches[0].clientX;startY=e.touches[0].clientY}},{passive:true})
document.addEventListener('touchend',e=>{if(startX===null)return
 const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;startX=null
 if(Math.abs(dx)>40&&Math.abs(dx)>1.4*Math.abs(dy)){changeSlide(view.hero+(dx>0?-1:1));blockClick=true;setTimeout(()=>blockClick=false,350)}
},{passive:true})
modal.addEventListener('cancel',ev=>{ev.preventDefault();hide()})
document.addEventListener('click',ev=>{
 if(ev.target===modal){hide();return}
 const b=ev.target.closest('[data-act]');if(!b||blockClick)return
 ev.preventDefault()
 let {act:a,v}=b.dataset
 if(a==='heroCta')a=v==='life'?'jump':v
 switch(a){
 case 'ignoredList':navigate({tab:'ignored'});break
 case 'ignoreGroup':view.onlyTopic='';view.scope=v;view.limit=18;redraw();break
 case 'filterMuted':view.onlyTopic=view.onlyTopic===v?'':v;view.scope='all';view.limit=18;redraw();break
 case 'topicPicker':show('topicPicker',v,{find:view.dialog?.find||''});break
 case 'browseTopics':show('topicPicker','all',{browse:true});break
 case 'topicSection':show('topicPicker',v,{browse:!!view.dialog?.browse});break
 case 'chooseGovTopic':{
  // Starting a new topic search should not silently inherit old keyword constraints.
  const selected=v==='basicOnly'?'기본 분야로만 분류':themeIndex.get(v)?.name
  const q=v==='basicOnly'&&basicTitles.some(t=>t.includes(norm(view.dialog?.find)))?view.dialog.find||'':''
  if(selected)commitModal({govTheme:v,govN:20,govQuery:q,govKind:'전체',govTag:'all',govFree:false,includeGov:null},selected+' 혜택을 모았어요')
  break}
 case 'clearGovTopic':view.govTheme='';view.govN=20;redraw();break
 case 'includeGov':view.includeGov=!(view.includeGov??!!view.govQuery.trim());view.govN=20;redraw();break
 case 'topicPreview':show('topicPreview',v,{find:view.dialog?.find||''});break
 case 'onlyThis':changeIgnore(v,true,true);break
 case 'muteTopic':muteTopic(v);break
 case 'unmuteTopic':unmuteTopic(v);break
 case 'ignore':case 'restoreIgnore':changeIgnore(v,a==='ignore');break
 case 'askRestoreAll':show(a);break
 case 'restoreAll':syncIgnored([],'전체 해제했어요',[]);break
 case 'undoIgnore':if(undoDismissed)syncIgnored(undoDismissed.ids,'이전 상태로 되돌렸어요',undoDismissed.rules,false);break
 case 'tab':selection.fill(null);if(view.tab===v){view=defaults(v);render();scrollTo(0,0);replace()}else navigate({tab:v});break
 case 'back':selection.fill(null);history.back();break
 case 'jump':if(v==='fuel'){energyMode=prefs.car==='ev'?'ev':'gas';show('fuel')}else explore(v);break
 case 'allBenefits':explore('all');break
 case 'weekend':startFeature('outing');break
 case 'search':if(view.tab==='discover'){$('search').focus();$('search').scrollIntoView({block:'center'})}else navigate({tab:'discover'},true);break
 case 'category':case 'subset':view={...defaults('discover'),scope:v,q:view.q,everywhere:view.everywhere,allCars:view.allCars};redraw();scrollTo(0,0);break
 case 'nabi':selection.fill(null);navigate({tab:'nabi',scope:'life',nabi:bridge[currentCat()]||'pet'});break
 case 'theme':view.nabi=v;selection.fill(null);redraw();break
 case 'people':case 'sampleAge':case 'clearAge':{
  if(a==='people'){
   const [i,k]=v.split('-').map(Number);selection[i]=k
  }else if(a==='sampleAge'){selection[0]=selection[1]=1}else selection.fill(null)
  $('ageRoot').innerHTML=ageCheck()
  if(a==='people')$('ageRoot').querySelector('[data-v="'+v+'"]').focus({preventScroll:true})
  break
 }
 case 'free':explore('life',{group:'무료 이용'});break
 case 'pick':show('pick');break
 case 'cycle':
  prefs.kitty=currentCat();prefs.catStart=catDay();prefs.cycle=!prefs.cycle;persist();renderModal(true)
  modal.querySelector('[role=switch]').focus({preventScroll:true});break
 case 'cat':
  if(friends[+v]){prefs.kitty=+v;prefs.cycle=false;prefs.catStart=catDay();persist();commitModal(view.tab==='nabi'&&bridge[+v]?{nabi:bridge[+v]}:{},friends[+v][0]+'의 추천을 홈에 고정했어요.')}break
 case 'topic':view.topic=v;view.limit=18;redraw();break
 case 'group':view.topic='전체';view.group=v;view.limit=18;redraw();break
 case 'when':view.when=v;view.limit=18;view.district='시·군·구';redraw();if(v==='날짜 선택')$('day')?.focus({preventScroll:true});break
 case 'wide':view.everywhere=!view.everywhere;view.district='시·군·구';view.limit=18;redraw();break
 case 'allCars':view.allCars=!view.allCars;view.limit=18;redraw();break
 case 'reset':case 'resetLocal':view={...defaults('discover'),scope:view.scope,everywhere:a==='reset',allCars:a==='reset'};redraw();break
 case 'savedTab':view.saved=v;redraw();break
 case 'clear':view.q='';view.limit=18;redraw();$('search').focus();break
 case 'more':view.limit+=18;if(view.tab==='atlas'){geoRows();replace()}else redraw(true);break
 case 'govTag':view.govTag=v;view.govN=20;redraw();break
 case 'freeWord':view.govFree=!view.govFree;view.govN=20;redraw();break
 case 'govAuto':navigate({tab:'gov',govTag:'auto',govQuery:view.q});break
 case 'gov':navigate({tab:'gov',govQuery:view.q});break
 case 'moreGov':view.govN+=20;$('government').innerHTML=directoryRows();replace();break
 case 'govClear':case 'resetGov':view.govQuery='';view.govN=20;if(a==='resetGov'){view.govKind='전체';view.govTag='all';view.govFree=false;view.govTheme='';view.includeGov=null};redraw();$('govSearch').focus();break
 case 'slide':changeSlide(+v);break
 case 'close':hide();break
 case 'save':
  if(!idx.has(v))return
  prefs.saved=saved(v)?prefs.saved.filter(id=>saveKey(id)!==saveKey(v)):[v,...prefs.saved]
  persist();updateMarks(v);toast(saved(v)?(persisted?'저장함에 담았어요.':'현재 화면의 저장함에 담았어요.'):'저장함에서 뺐어요.');break
 case 'detail':case 'about':case 'shortcut':case 'calendar':case 'clearProfile':show(a,v);break
 case 'zoom':show('zoom',view.dialog.value);break
 case 'edit':draft=newDraft();show('edit',v);break
 case 'settings':case 'prefs':draft=newDraft();show(a);break
 case 'area':
  if(v==='전국')draft.area=[]
  else if(draft.area.includes(v))draft.area=draft.area.filter(x=>x!==v)
  else if(draft.area.length<2)draft.area.push(v)
  else {toast('두 곳까지 선택할 수 있어요. 한 곳을 먼저 해제해 주세요.');break}
  renderModal(true);break
 case 'vehicle':draft.car=v;renderModal(true);break
 case 'apply':{
  const change={district:'시·군·구',everywhere:false,allCars:false,limit:18}
  if(view.dialog.type==='edit'){
   prefs.profile=cleanProfile(draft.profile)
   if(view.limitGov==='aside')change.limitGov='all'
  }
  else{
   prefs.area=[...draft.area];prefs.car=draft.car
   prefs.towns=Object.fromEntries(prefs.area.filter(a=>draft.towns[a]).map(a=>[a,draft.towns[a]]))
   if(view.tab==='atlas')Object.assign(change,{geoArea:prefs.area[0]||'',geoTown:prefs.towns[prefs.area[0]]||'',geoFocus:null,geoGroup:null,camera:null,keyMap:''})
   if(['outing','due'].includes(view.tab))change.byArea=!!prefs.area.length
  }
  prefs.explicit=true;persist();commitModal(change,persisted?'내 정보에 맞춰 추천을 바꿨어요.':'이 화면에서만 추천에 적용돼요.');break}
 case 'workMore':{
  view.dialog.extra=!(view.dialog.extra??!!draft.profile.interests.length)
  renderModal(true)
  const trigger=modal.querySelector('.workToggle')
  trigger.focus({preventScroll:true})
  trigger.scrollIntoView({block:'start'})
  break}
 case 'workTopic':case 'clearTopics':{
  const set=new Set(draft.profile.interests)
  if(a==='clearTopics')set.clear()
  else if(set.has(v))set.delete(v)
  else if(Object.hasOwn(workTopics,v))set.add(v)
  draft.profile.interests=[...set]
  view.dialog.extra=true
  renderModal(true)
  const target=Array.from(modal.querySelectorAll('[data-act="workTopic"]')).find(el=>el.dataset.v===v)||modal.querySelector('.workToggle')
  target.focus({preventScroll:true});break}
 case 'hideGroup':{
  const set=new Set(draft.profile.hiddenGroups)
  if(v==='all')draft.profile.hiddenGroups=set.size===groupKeys.length?[]:[...groupKeys]
  else if(groupKeys.includes(v)){
   if(set.has(v))set.delete(v)
   else set.add(v)
   draft.profile.hiddenGroups=[...set]
  }
  renderModal(true)
  modal.querySelector('[data-act="hideGroup"][data-v="'+v+'"]')?.focus({preventScroll:true})
  break}
 case 'incomeReview':
  view.matchKind='gov';view.limitGov='aside';view.limit=18;redraw();scrollTo(0,0);break
 case 'option':{
  const [k,value]=v.split('|');draft.profile[k]=value
  if(k==='job'||k==='employer')draft.profile=cleanProfile(draft.profile)
  renderModal(true)
  const match=Array.from(modal.querySelectorAll('[data-act="option"]')).find(el=>el.dataset.v===v)
  match?.focus({preventScroll:true});break}
 case 'reallyClear':prefs.area=[];prefs.towns={};prefs.car='all';prefs.profile=cleanProfile();prefs.explicit=true;persist();commitModal({},'내 정보를 초기화했어요.');break
 case 'matchKind':view.matchKind=v;view.limit=18;view.limitGov='all';redraw();scrollTo(0,0);break
 case 'expandFit':view.expanded=!view.expanded;redraw();break
 case 'limitGov':view.limitGov=v;view.limit=18;redraw();break
 case 'matches':navigate({tab:'matches'});break
 case 'goFeature':startFeature(v);break
 case 'watch':{
  prefs.watch=prefs.watch.includes(v)?prefs.watch.filter(k=>k!==v):[v,...prefs.watch]
  persist();renderModal(true);modal.querySelector('.watchBlock button')?.focus({preventScroll:true})
  toast(prefs.watch.includes(v)?'마감 3일 전부터 홈에서 알려드려요.':'마감 알림을 껐어요.');break}
 case 'dueIcs':downloadAlarm(idx.get(v));break
 case 'period':case 'newsType':case 'dueType':case 'comp':case 'dayPick':
  view[a]=v;view.limit=18
  if(a==='period'){view.newsType='';view.dueType=''}
  redraw();break
 case 'byArea':view.byArea=!view.byArea;view.limit=18;redraw();break
 case 'showWeek':view.period='week';view.newsType='';view.dueType='';view.byArea=false;view.limit=18;redraw();break
 case 'showEverywhere':view.byArea=false;view.limit=18;redraw();break
 case 'outingMap':navigate({tab:'atlas',compFilter:view.comp,dayPick:view.dayPick,typeGeo:'event',geoArea:view.byArea?prefs.area[0]||'':'',geoTown:view.byArea?prefs.towns[prefs.area[0]]||'':''});break
 case 'clearComp':geoClear({compFilter:''});break
 case 'geoClear':geoClear({keyMap:''});$('mapQuery').focus();break
 case 'typeGeo':geoClear({typeGeo:v,compFilter:v==='event'?view.compFilter:''});break
 case 'mapHome':geoClear({geoArea:prefs.area[0]||'',geoTown:prefs.towns[prefs.area[0]]||'',keyMap:''});break
 case 'geoAll':geoClear({geoArea:'',geoTown:'',typeGeo:'all',keyMap:'',compFilter:''});break
 case 'geoExpand':case 'mapZoom':if(a==='geoExpand'||v==='0')geoClear();else shiftGeo(0,0,v==='1'?.5:2);break
 case 'node':selectNode(+v);break

 case 'fuel':energyMode=prefs.car==='ev'?'ev':'gas';show('fuel');break
 case 'energy':energyMode=v;renderModal(true);break
 case 'example':delete costInputs[energyMode];renderModal(true);break
 case 'ics':downloadCalendar(idx.get(v));break
 }
})
function commitModal(changes,msg){
 addEventListener('popstate',()=>{Object.assign(view,changes);redraw();toast(msg)},{once:true})
 hide()
}
document.addEventListener('input',ev=>{
 const el=ev.target
 if(el.id==='findTheme'&&view.dialog?.type==='topicPicker'){
  view.dialog.find=el.value
  $('topicChoices').innerHTML=topicChoices(view.dialog.value,view.dialog.browse,el.value)
  return
 }
 if(el.id==='mapQuery'){
  view.keyMap=el.value;view.limit=18;view.camera=view.geoGroup=view.geoFocus=null
  el.parentNode.querySelector('.clear').classList.toggle('hidden',!el.value)
  geoRender();replace();return
 }
 if(el.hasAttribute('data-number')){compute();return}
 if(el.id==='search'||el.id==='govSearch'){
  el.parentNode.querySelector('.clear').classList.toggle('hidden',!el.value)
  if(el.id==='search'){view.q=el.value;view.limit=18;$('results').innerHTML=resultArea()}
  else{view.govQuery=el.value;view.govN=20;$('government').innerHTML=directoryRows()}
 }
})
document.addEventListener('change',ev=>{
 const {id,value}=ev.target
 if(ev.target.dataset.town){draft.towns[ev.target.dataset.town]=value;return}
 if(id==='geoArea'||id==='geoTown'){geoClear(id==='geoArea'?{geoArea:value,geoTown:''}:{geoTown:value});return}
 if(id==='day'||id==='district'||id==='sort'){
  if(value&&ev.target.checkValidity())view[id==='sort'?'order':id]=value
  else ev.target.value=view.day
  view.limit=18;redraw()
 }else if(id==='govKind'){view.govKind=value;view.govN=20;$('government').innerHTML=directoryRows();replace()}
})
document.addEventListener('keydown',ev=>{
 if(ev.key==='Enter'&&['search','govSearch','findTheme'].includes(ev.target.id))ev.target.blur()
 if(ev.target.closest('#hero')&&['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();changeSlide(view.hero+(ev.key==='ArrowLeft'?-1:1));$('hero').querySelector('.on').focus()}
})
if(prefs.cycle&&persisted){
 try{if(!JSON.parse(localStorage.getItem(STORAGE)||'{}').catStart)persist()}catch{persisted=false}
}
function updateDailyPick(){
 if(!prefs.cycle||view.tab!=='home'||view.dialog||document.hidden)return
 const spot=document.querySelector('.daily')
 if(spot&&!spot.querySelector('.cat'+currentCat()))spot.outerHTML=friendSpot()
}
document.addEventListener('visibilitychange',updateDailyPick)
window.addEventListener('pageshow',updateDailyPick)
setInterval(updateDailyPick,60000)
bindMap()
render()
