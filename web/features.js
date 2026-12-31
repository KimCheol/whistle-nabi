'use strict'
Object.assign(pic,{
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1Z"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m8 16 2.5-5.5L16 8l-2.5 5.5Z"/>',
 minus:'<path d="M5 12h14"/>',parking:'<rect x="3" y="3" width="18" height="18" rx="6"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/>'
})
const propNames={age:'나이대',sex:'성별',job:'일과 학업',house:'주거 형태',marriage:'혼인 여부',kids:'자녀 수',pet:'반려동물'}
const fields={age:['10대 이하','20대','30대','40대','50대','60대','70대 이상'],sex:['남성','여성'],job:['직장인','프리랜서','특고·노무제공자','구직 중','자영업','학생','기타'],house:['전세','월세','자가','기타'],marriage:['미혼','기혼','신혼·결혼 예정','기타'],kids:['없음','1명','2명','3명 이상'],pet:['없음','고양이','강아지','둘 다','기타']}
const sizes={'10대 이하':[0,19],'20대':[20,29],'30대':[30,39],'40대':[40,49],'50대':[50,59],'60대':[60,69],'70대 이상':[70,120]}
const workFields=['employer','form','headcount']
Object.assign(fields,{
 employer:['중소기업','중견기업','대기업','공공기관','공무원'],
 form:['정규직','계약직·기간제','시간제','일용직'],
 headcount:['10인 미만','10~49인','50~299인','300인 이상']
})
Object.assign(propNames,{employer:'근무처',form:'고용 형태',headcount:'사업장 직원 수'})
const workTopics={
 migrant:'외국인 근로자',mine:'광업·폐광',build:'건설 근로',platform:'플랫폼 노동',ship:'조선업',care:'돌봄 종사',
 accident:'산재·재활',wage:'임금 체불',suspend:'무급 휴업·휴직',parent:'출산·육아휴직',access:'장애인 근로'
}
// Units are 10,000 won. The lower endpoint is included and the upper endpoint is excluded.
const payBands=[
 ['u2','2천만 원 미만',0,2000],['2','2천~3천만 원',2000,3000],['3','3천~4천만 원',3000,4000],
 ['4','4천~5천만 원',4000,5000],['5','5천~6천만 원',5000,6000],['6','6천~7천만 원',6000,7000],
 ['7','7천~8천만 원',7000,8000],['8','8천만~1억 원',8000,10000],['10','1억 원 이상',10000,Infinity]
]
const bandsById=new Map(payBands.map(([id,text,min,max])=>[id,{text,min,max}]))
const audienceNames={low:'저소득층',basic:'기초생활수급자',next:'차상위계층'}
const groupKeys=Object.keys(audienceNames)
function readIncome(p,v){
 p.band=bandsById.has(v?.band)?v.band:''
 p.hiddenGroups=groupKeys.filter(k=>Array.isArray(v?.hiddenGroups)&&v.hiddenGroups.includes(k))
 return p
}
// Only direct individual annual ceilings reviewed in the 2026-12-30 eligibility excerpts.
// Do not convert monthly remuneration, insurance premiums or household sums into individual pay.
const incomeCaps={
 '161300000088':5000, // 청년주택드림청약통장
 '641000000151':4200, // 경기도 노동자 휴가비
 '650000001131':5000, // 제주 청년희망 대출 이차보전
 B55370100009:3500, // 햇살론유스
 B55370100029:3500, // 경남동행론
 B55370100037:4500, // 햇살론일반, higher of two conditional ceilings
 B55370100038:3500  // 햇살론특례
}
const incomeNotes={
 '161300000104':'', // K-패스 has a separate low-income rate
 '105100000001':'가구 소득·재산 확인', '149200000009':'월평균 소득 등 확인',
 'B55370100044':'총급여·가구소득 등 확인','626000000113':'본인·부부 소득 기준 확인',
 '161300000103':'연령·혼인별 소득 기준 확인','B55370000012':'소득·신용 조건 확인',
 'B55370100027':'개인소득 기준 확인','B55370100010':'가처분소득 확인',
 '999000000025':'일반형·우대형 조건 확인','149200000026':'일부 직종·기업 임금 기준 확인',
 '641000000686':'건강보험료 확인','641000000687':'건강보험료 확인',
 'lcare':'1인 가구 등 다른 대상도 확인','lcouple':'부부 소득 기준 확인'
}
const multipleRoutes=new Set(['B01000300004','172100000012','134200005006','145000000004','140000000002','140000000161','140000000163','140000000176','B55151000068','B55251800052','B55370100013','B55370100031','B55370100042','O00014500001','O00034500001','O00110800001','174100000020'])
function incomeInfo(id,title,target){
 const cap=Object.prototype.hasOwnProperty.call(incomeCaps,id)?incomeCaps[id]:null
 if(cap)return {cap,groups:[],note:''}
 if(Object.prototype.hasOwnProperty.call(incomeNotes,id)){
  const note=incomeNotes[id]
  return note?{groups:[],note}:null
 }
 const t=norm(title), r=norm(target), s=t+'|'+r
 const basic=/기초생활(?:보장)?(?:제도)?(?:수급|대상)|기초수급|기초(?:생계|주거|의료|교육)(?:급여|수급)|기초생활보장법.{0,24}수급|(?:생계|의료|교육|주거)급여(?:수급|대상|가구|세대)|기초차상위/
 const medicalOnly=/의료급여/.test(s)&&!/기초생활|생계|주거급여|교육급여/.test(s)
 const isBasic=!medicalOnly&&(basic.test(s)||/^(생계|주거|교육)급여/.test(t))
 const isNext=/차상위/.test(s)
 const isLow=/저소득/.test(s)
 const groups=[]
 if(isBasic||isNext||isLow){
  const named=/저소득|기초생활(?:보장)?수급|기초수급|차상위|^(생계|주거|교육)급여/.test(t)
  const exception=/우선|우대|가점|후순위|소득(?:과|에)?(?:무관|관계없이|상관없이|제한없)|소득기준없|누구나|모든(?:시민|주민|구민|가구|국민)|일반(?:가구|시민|주민|구민|국민|대상|형|인포함)|수급(?:자|가구|권자|세대)?.{0,6}(?:제외|아닌|미해당)|차상위.{0,6}제외|급여.{0,6}(?:제외|받지않)|비수급|추가지원|추가할인/.test(r)
  const other=/국가유공|보훈대상|다자녀|미성년자녀|장애인|장애정도|등록장애|한부모|다문화|기초연금|독립유공|독거|지역특화|소년소녀|조손|위탁가정|가정위탁|범죄피해|1인가구|유공자|탈북|북한이탈|상이군경|장애가구|장애아동|외국인|상이자|새터민|난민|임산부|맞춤돌봄|장애가|심한장애|장애등급|소득하위|고령자|전국민|건강보험가입자|이음회원|직장가입자|소외계층|보험료하위|개인신용|운동선수|근로장려금신|전형|어린이국가예방접종|장기요양등급|대체가정|중위소득[1-9]\d{2}|정부지원형|자부담비용|지원이필요한사람|복지시설|두자녀|자녀가[23]|자녀를[23]/.test(s)
  const general=multipleRoutes.has(id)
  // A priority, a fee reduction, or one of several possible audiences is not a restriction.
  const mixed=/다음중하나|중하나에|한가지기준|어느하나|그밖에|기타대상|일반시설|저소득층외|수급자외|기초수급자외|둘이상|기본지원|확대지원|비수급|예외지원|지원제외대상|대상자제외/.test(r)
  const focus=named||(!other&&!mixed&&(r.length<=55||/저소득|기초생활|차상위|의료급여/.test(r.slice(0,30))&&!r.endsWith('…')))
  if(focus&&!general&&(named||(!mixed&&!exception))){
   const excludesBasic=/(?:기초생활(?:보장)?|의료급여|생계급여|생계의료급여)수급(?:권자|자|가구)?(?:가|을|를|는|이)?(?:아닌|제외)|기초생계.{0,12}제외|교육급여.{0,14}받지않/.test(r)
   if(isBasic&&(!excludesBasic||basic.test(t)))groups.push('basic')
   if(isNext&&!/차상위(?:층|계층)?(?:은|을|를)?제외/.test(r))groups.push('next')
   if(isLow&&(!groups.length||/일반저소득|기타저소득/.test(r)))groups.push('low')
  }
  if(groups.length)return {groups,note:groups.map(k=>audienceNames[k]).join('·')+' 대상'}
 }
 let note=''
 if(/부부합산|부부소득|가구소득|세대원합산|합산연소득|부모소득|부부연소득|합산총소득/.test(r))note='가구 합산 기준 확인'
 else if(/중위소득|소득인정액|도시근로자.{0,15}월평균/.test(r))note='가구 소득 기준 확인'
 else if(/건강보험료.{0,20}(?:이하|미만|기준)|보험료본인부담금|건보료/.test(r))note='건강보험료 확인'
 else if(/월평균보수|월소득|월평균소득|월급여|월임금/.test(r))note='월 소득 기준 확인'
 else if(/연소득|총급여|연간소득|종합소득금액|소득기준/.test(r))note='소득 기준 확인'
 else if(medicalOnly)note='의료급여 등 기준 확인'
 else if(isLow||isBasic||isNext)note='대상별 조건 확인'
 return note?{groups:[],note}:null
}
function apartFor(x,p=prefs.profile){
 const a=x?.income
 if(!a)return ''
 if(a.cap&&bandsById.get(p.band)?.min>a.cap)return 'pay'
 if(a.groups.length&&a.groups.every(k=>p.hiddenGroups.includes(k)))return 'group'
 return ''
}
function incomeLabel(x,p=prefs.profile){
 const a=x?.income
 if(!a)return ''
 if(!a.cap)return a.note
 const b=bandsById.get(p.band), limit=nfmt(a.cap)+'만 원 이하'
 if(!b)return '연소득 '+limit
 if(b.min>a.cap)return '연소득 상한 '+nfmt(a.cap)+'만 원 초과 예상'
 if(b.max>a.cap)return '구간 일부 겹침 · '+limit
 return '연소득 '+limit+' 기준'
}
function incomeDetail(x){
 const a=x.income
 if(!a)return ''
 const why=apartFor(x), band=bandsById.get(prefs.profile.band)
 const desc=why==='group'?'직접 숨기기로 선택한 복지 관련 사업이에요. 전체 검색과 저장함에서는 계속 볼 수 있어요.':
 why==='pay'?'선택한 연봉 구간 전체가 이 사업의 개인 연소득 상한보다 높아 추천에서 따로 뒀어요. 소득 산정 연도와 인정 범위는 원문을 확인해 주세요.':
 a.cap?((band&&band.max>a.cap?'선택한 구간이 상한에 걸쳐 있어 추천에 남겼어요. ':'')+'세전 연봉과 기관이 인정하는 소득은 다를 수 있어요. 소득 산정 기준과 다른 요건도 확인하세요.'):
 a.groups.length?'사업 안내에 나온 지원 대상이에요. 수급 여부는 연봉으로 판단하지 않아요.':
 '개인 연봉만으로 판단하기 어려워 연봉 기준으로는 숨기지 않아요. 상세 요건은 기관 안내에서 확인하세요.'
 return `<div class="payNote"><b>${esc(incomeLabel(x))}</b><p>${desc}</p></div>`
}

function incomeSummary(p){
 return [bandsById.get(p.band)?.text,p.hiddenGroups.length?'복지 대상 '+p.hiddenGroups.length+'종 숨김':''].filter(Boolean).join(' · ')
}
function incomeEditor(){
 const p=draft.profile, hidden=p.hiddenGroups, isAll=hidden.length===groupKeys.length
 let total=0,pay=0,welfare=0
 for(const g of govItems){
  if(!baseGov(g))continue
  total++
  const why=apartFor(g,p)
  if(why==='pay')pay++
  if(why==='group')welfare++
 }
 const band=bandsById.get(p.band)
 const highlight=band&&band.min&&band.max<Infinity?nfmt(band.min)+'만 원 이상, '+nfmt(band.max)+'만 원 미만이에요.':'연봉이 없거나 입력을 원치 않으면 선택 안 함으로 두세요.'
 return `<div class="inside editPanel payEditor">
 <fieldset class="qfield payField"><legend>개인 세전 연봉 <small>선택 사항</small></legend>
 <div class="payOptions">${[['','선택 안 함'],...payBands].map(([k,t])=>chip('option','band|'+k,t,p.band===k)).join('')}</div>
 </fieldset>
 ${oneLine(highlight)}
 <section class="paySection">
 <div class="payTitle"><h3 id="audienceTitle">추천에서 숨길 혜택</h3>${button('hideGroup',isAll?'모두 해제':'모두 숨기기','all','moreLink')}</div>
 <div class="qfield audiencePills" role="group" aria-labelledby="audienceTitle">${groupKeys.map(k=>chip('hideGroup',k,(hidden.includes(k)?ico('check','tiny'):'')+audienceNames[k],hidden.includes(k))).join('')}</div>
 ${oneLine('개인 연봉으로 수급 여부를 판단하지 않아요. 여러 대상이 함께 적힌 사업은 해당 분류를 모두 선택해야 숨겨요.')}
 </section>
 <div class="payPreview" role="status" aria-live="polite">
 ${kitten(1,'guideAvatar')}<div><b>정부24 후보 ${nfmt(total)}건 중 <em>${nfmt(pay+welfare)}건 숨김</em></b>
 <span>연소득 상한 ${nfmt(pay)}건 · 복지 대상 ${nfmt(welfare)}건</span></div></div>
 ${oneLine('연봉 구간 전체가 개인 연소득 상한을 넘을 때만 숨겨요. 가구 소득과 월급은 별도로 확인해 주세요.')}
 <p class="payLocal">${storagePlace}에만 저장하며 숨긴 혜택은 다시 볼 수 있어요.</p>
 </div>`
}
function incomeTools(count,review){
 return `<div class="incomeTools">${button('edit',ico('coin','s')+'연봉·복지 설정','income','incomeOpen')}
 ${review?button('limitGov','전체 후보 보기','all','moreLink'):count?button('incomeReview','조건으로 숨긴 혜택 '+nfmt(count)+'건','','moreLink'):''}</div>`
}
function incomeEmpty(review){
 return review?empty('숨긴 혜택이 없어요','현재 연봉과 복지 설정으로 제외된 맞춤 후보가 없어요.',button('limitGov','전체 후보 보기','all'),'coin'):''
}

function cleanProfile(v){
 const p=Object.fromEntries(Object.keys(fields).map(k=>[k,fields[k].includes(v?.[k])?v[k]:'']))
 if(p.job!=='직장인')for(const k of workFields)p[k]=''
 if(p.employer==='공무원')p.form=p.headcount=''
 p.interests=Object.keys(workTopics).filter(k=>Array.isArray(v?.interests)&&v.interests.includes(k))
 return readIncome(p,v)
}
const workSummary=p=>[p.job,...workFields.map(k=>p[k]),...p.interests.map(k=>workTopics[k])].filter(Boolean)
function editField(k){
 return `<fieldset class="qfield"><legend>${propNames[k]}</legend>${['',...fields[k]].map(v=>chip('option',k+'|'+v,v||'선택 안 함',draft.profile[k]===v)).join('')}</fieldset>`
}
function workEditor(){
 const p=draft.profile,staff=p.job==='직장인', selected=p.interests
 const expanded=view.dialog.extra??!!selected.length
 return `<div class="inside editPanel workEdit">
 ${editField('job')}
 ${staff?`<p class="workTip">직장인만 선택하면 일반 근로자 혜택을 먼저 보여드려요. 아래 조건은 아는 것만 골라 주세요.</p>
 ${editField('employer')}${p.employer==='공무원'?'':editField('form')+editField('headcount')}`:oneLine('직장인을 선택하면 근무처, 고용 형태, 직원 수를 더 설정할 수 있어요.')}
 <section class="extraWork">
 <button class="workToggle" data-act="workMore" aria-controls="moreTopics" aria-expanded="${expanded}"><b>추가로 찾는 지원</b><span>${selected.length?selected.length+'개 선택':'선택 사항'} ${ico('down','s')}</span></button>
 ${oneLine(selected.length?selected.map(k=>workTopics[k]).join(' · '):'특정 직종이나 상황에 해당하는 지원은 직접 고른 분야만 추천해요.')}
 ${topicConflict(p)}
 <div id="moreTopics" ${expanded?'':'hidden'}><fieldset class="qfield"><legend>여러 개 선택할 수 있어요</legend>
 ${Object.entries(workTopics).map(([k,l])=>chip('workTopic',k,l,selected.includes(k))).join('')}</fieldset>
 ${selected.length?button('clearTopics','추가 선택 해제','','moreLink'):''}</div></section>
 ${oneLine('모든 항목은 선택 사항이에요. 선택한 정보는 ' + storagePlace + '에서만 사용해요.')}</div>`
}
// Rules are keyed by the public service ID. The broad worker flag also includes incidental mentions of employment.
const workRules={
 "B49000100208":{"rank":87,"hint":"근로자·노무제공자","roles":["직장인","특고·노무제공자"],"general":true},
 "149200000026":{"rank":83,"hint":"직업 훈련 · 제외 대상 확인","roles":["직장인","프리랜서","특고·노무제공자","구직 중","자영업","학생"],"noCivil":true,"general":true},
 "154300005043":{"rank":73,"hint":"근로자·사업주·프리랜서","roles":["직장인","프리랜서","자영업"],"general":true},
 "149200005038":{"rank":68,"hint":"긴급 가족 돌봄 시","roles":["직장인"],"noCivil":true,"general":true},
 "149200000009":{"rank":57,"hint":"근속·소득 확인","roles":["직장인"],"daily":true,"noCivil":true,"general":true},
 "149200005027":{"rank":45,"hint":"용도·근속 확인","roles":["직장인","특고·노무제공자"],"noCivil":true,"general":true},
 "105100000001":{"rank":49,"hint":"가구 소득·재산 확인","roles":["직장인","프리랜서","특고·노무제공자","자영업"],"general":true},
 "149200000041":{"rank":75,"hint":"중장년 경력 설계","roles":["직장인","구직 중"],"ageCheck":true,"general":true},
 "B55214600001":{"rank":75,"hint":"중장년 경력 설계","roles":["직장인","구직 중"],"ageCheck":true,"general":true},
 "302000000121":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "303000000343":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "304000000183":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "306000000222":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "306000000234":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "307000000142":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "307000000160":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "313000000140":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "313000000166":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "318000000415":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "319000000132":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "321000000117":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "321000000143":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "345000000112":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "348000000400":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "348000000404":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "403000000166":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "648000001113":{"rank":57,"hint":"거주지·근무지 확인","roles":["직장인"],"general":true},
 "468100000006":{"rank":58,"hint":"열차 정기승차권 확인","roles":["직장인","학생"],"general":true},
 "630000000131":{"rank":64,"hint":"재직·소득 등 확인","roles":["직장인"],"ageCheck":true},
 "630000000681":{"rank":64,"hint":"재직·소득 등 확인","roles":["직장인"],"ageCheck":true},
 "641000000192":{"rank":64,"hint":"재직·소득 등 확인","roles":["직장인"],"ageCheck":true},
 "646000000136":{"rank":64,"hint":"재직·소득 등 확인","roles":["직장인"],"ageCheck":true},
 "135200005059":{"rank":104,"hint":"보수·가입 이력 확인","roles":["직장인"],"counts":["10인 미만"]},
 "149200000012":{"rank":89,"hint":"보수 확인","roles":["직장인"],"counts":["10인 미만"]},
 "149200000043":{"rank":97,"hint":"근로자 건강 상담","roles":["직장인"],"counts":["10인 미만","10~49인"]},
 "142000000014":{"rank":97,"hint":"장기근속·무주택 확인","roles":["직장인"],"employers":["중소기업"],"notOwner":true},
 "357000000117":{"rank":100,"hint":"근로시간 확인","roles":["직장인"],"forms":["시간제"],"ageCheck":true},
 "641000000151":{"rank":97,"hint":"소득·계약 조건 확인","roles":["직장인","특고·노무제공자"],"forms":["계약직·기간제","시간제","일용직"],"specialist":true},
 "641000000687":{"rank":102,"hint":"근무지·근속 확인","roles":["직장인"],"employers":["중소기업"],"ageCheck":true},
 "641000000686":{"rank":96,"hint":"근속·소득 확인","roles":["직장인"],"employers":["중소기업","중견기업"],"ageCheck":true},
 "452000000321":{"rank":96,"hint":"근속·소득 확인","roles":["직장인"],"employers":["중소기업","중견기업"],"ageCheck":true},
 "515000000168":{"rank":87,"hint":"미혼 등 요건 확인","roles":["직장인"],"employers":["중소기업","중견기업"],"single":true,"ageCheck":true},
 "643000000111":{"rank":87,"hint":"미혼 등 요건 확인","roles":["직장인"],"employers":["중소기업","중견기업"],"single":true,"ageCheck":true},
 "647000000123":{"rank":87,"hint":"미혼 등 요건 확인","roles":["직장인"],"employers":["중소기업","중견기업"],"single":true,"ageCheck":true},
 "540000000128":{"rank":91,"hint":"지역 요건 확인","roles":["직장인"],"employers":["중소기업"],"forms":["정규직"],"ageCheck":true},
 "629000000804":{"rank":91,"hint":"지역 요건 확인","roles":["직장인"],"employers":["중소기업"],"forms":["정규직"],"ageCheck":true},
 "546000000115":{"rank":60,"hint":"대학생 자녀 등 확인","roles":["직장인"],"employers":["중소기업"],"withKids":true},
 "647000000127":{"rank":91,"hint":"지역 요건 확인","roles":["직장인"],"employers":["중소기업"],"ageCheck":true},
 "650000000231":{"rank":91,"hint":"지역 요건 확인","roles":["직장인"],"employers":["중소기업"],"ageCheck":true},
 "650000000279":{"rank":91,"hint":"지역 요건 확인","roles":["직장인"],"employers":["중소기업"],"ageCheck":true},
 "B55400900022":{"rank":63,"hint":"취업 가능 시기 확인","roles":["구직 중"],"ageCheck":true},
 "508000000705":{"rank":54,"hint":"혼인·근로 기간 확인","roles":["직장인","자영업"],"married":true,"ageCheck":true},
 "B27000100014":{"rank":94,"topic":"platform"},
 "149200005029":{"rank":77,"hint":"재취업 조건 확인","roles":["구직 중"],"ageCheck":true},
 "627000000143":{"rank":77,"hint":"재취업 조건 확인","roles":["구직 중"],"ageCheck":true},
 "B55190400005":{"rank":72,"hint":"실업급여 요건 확인","roles":["구직 중"]},
 "B55201500004":{"rank":72,"hint":"실업급여 요건 확인","roles":["구직 중"]},
 "SD0000015536":{"rank":72,"hint":"실업급여 요건 확인","roles":["구직 중"]},
 "B49000700205":{"rank":121,"topic":"migrant"},
 "SD0000006941":{"rank":115,"topic":"migrant"},
 "540000000134":{"rank":115,"topic":"migrant"},
 "145000000065":{"rank":121,"topic":"mine"},
 "149200000017":{"rank":115,"topic":"mine"},
 "149200000028":{"rank":115,"topic":"mine"},
 "149200000029":{"rank":115,"topic":"mine"},
 "B55271100001":{"rank":115,"topic":"build"},
 "B55271100002":{"rank":115,"topic":"build"},
 "B55271100003":{"rank":115,"topic":"build"},
 "B55271100004":{"rank":115,"topic":"build"},
 "B55271100005":{"rank":115,"topic":"build","withKids":true},
 "B55271100006":{"rank":121,"topic":"build"},
 "B55271100007":{"rank":115,"topic":"build","withKids":true},
 "B55271100008":{"rank":115,"topic":"build"},
 "B55271100009":{"rank":115,"topic":"build","withKids":true},
 "B55271100020":{"rank":115,"topic":"build"},
 "641000000874":{"rank":115,"topic":"platform"},
 "650000001089":{"rank":115,"topic":"platform"},
 "149200000016":{"rank":115,"topic":"accident"},
 "149200000018":{"rank":115,"topic":"accident"},
 "149200000019":{"rank":115,"topic":"accident"},
 "149200000020":{"rank":115,"topic":"accident"},
 "149200000035":{"rank":115,"topic":"accident"},
 "149200005025":{"rank":115,"topic":"accident"},
 "B27000100016":{"rank":115,"topic":"accident"},
 "B49000100043":{"rank":115,"topic":"accident"},
 "149200000027":{"rank":115,"topic":"wage"},
 "149200000030":{"rank":115,"topic":"wage"},
 "B27000100028":{"rank":115,"topic":"wage"},
 "B49000100203":{"rank":115,"topic":"wage"},
 "B49000100206":{"rank":115,"topic":"wage"},
 "B49000100212":{"rank":115,"topic":"wage"},
 "PTR000051327":{"rank":115,"topic":"wage"},
 "PTR000051328":{"rank":121,"topic":"wage"},
 "149200000008":{"rank":115,"topic":"suspend"},
 "149200000031":{"rank":115,"topic":"access"},
 "149200000056":{"rank":115,"topic":"access"},
 "149200005019":{"rank":115,"topic":"access"},
 "646000000209":{"rank":115,"topic":"ship"},
 "646000000230":{"rank":115,"topic":"ship"},
 "314000000264":{"rank":115,"topic":"care"},
 "490000000295":{"rank":115,"topic":"care"},
 "149200000153":{"rank":115,"topic":"parent"},
 "149200005017":{"rank":115,"roles":["특고·노무제공자"],"topic":"parent"},
 "149200005026":{"rank":115,"topic":"parent"},
 "303000000346":{"rank":115,"topic":"parent"},
 "312000000315":{"rank":115,"topic":"parent","father":true},
 "321000000107":{"rank":115,"topic":"parent","father":true},
 "322000000125":{"rank":115,"topic":"parent","father":true},
 "338000000108":{"rank":115,"topic":"parent","father":true},
 "349000000126":{"rank":115,"topic":"parent","father":true},
 "352000000106":{"rank":115,"topic":"parent","father":true},
 "355000000102":{"rank":115,"topic":"parent","father":true},
 "356000000106":{"rank":115,"topic":"parent","father":true},
 "362000000337":{"rank":115,"topic":"parent","father":true},
 "404000000130":{"rank":115,"topic":"parent","father":true},
 "406000000538":{"rank":115,"topic":"parent","father":true},
 "407000000522":{"rank":115,"roles":["자영업","프리랜서","특고·노무제공자"],"topic":"parent"},
 "417000000144":{"rank":115,"topic":"parent","father":true},
 "449000000140":{"rank":115,"topic":"parent","father":true},
 "452000000306":{"rank":115,"topic":"parent","father":true},
 "467100000007":{"rank":115,"topic":"parent","father":true},
 "484000000374":{"rank":115,"topic":"parent","father":true},
 "497000000124":{"rank":115,"topic":"parent","father":true},
 "537000000114":{"rank":115,"topic":"parent","father":true},
 "547000000134":{"rank":115,"topic":"parent","father":true},
 "569000000385":{"rank":115,"topic":"parent","father":true},
 "611000019649":{"rank":115,"roles":["자영업","프리랜서","특고·노무제공자"],"topic":"parent"},
 "630000000662":{"rank":115,"roles":["자영업"],"topic":"parent"},
 "654000000031":{"rank":115,"topic":"parent","father":true},
 "999000000004":{"rank":115,"topic":"parent"},
 "999000000007":{"rank":115,"topic":"parent"},
 "999000000008":{"rank":121,"topic":"parent"},
 "WII000001460":{"rank":115,"topic":"parent"},
 "149200000010":{"searchOnly":true},
 "149200000037":{"searchOnly":true},
 "313000000114":{"searchOnly":true},
 "426100000003":{"searchOnly":true},
 "431000000110":{"searchOnly":true},
 "440000000115":{"searchOnly":true},
 "451000000138":{"searchOnly":true},
 "451000000148":{"searchOnly":true},
 "452000000353":{"searchOnly":true},
 "461000000307":{"searchOnly":true},
 "508000000690":{"searchOnly":true},
 "544000000129":{"searchOnly":true},
 "545000000108":{"searchOnly":true},
 "567000000106":{"searchOnly":true},
 "611000000129":{"searchOnly":true},
 "611000000143":{"searchOnly":true},
 "628000000121":{"searchOnly":true},
 "628000000769":{"searchOnly":true},
 "629000000184":{"searchOnly":true},
 "631000000715":{"searchOnly":true},
 "641000000145":{"searchOnly":true},
 "644000000244":{"searchOnly":true},
 "B49000700210":{"searchOnly":true},
 "B55252900214":{"searchOnly":true},
 "B55252900222":{"searchOnly":true},
 "SD0000011848":{"searchOnly":true},
 "132000000001":{"searchOnly":true},
 "132000000002":{"searchOnly":true},
 "132000000003":{"searchOnly":true},
 "172100000015":{"searchOnly":true},
 "374000000120":{"searchOnly":true},
 "386000000118":{"searchOnly":true},
 "401000000110":{"searchOnly":true},
 "402000000111":{"searchOnly":true},
 "414000000428":{"searchOnly":true},
 "420000000166":{"rank":85,"topic":"mine"},
 "440000000105":{"rank":85,"topic":"mine"},
 "490000000102":{"rank":85,"topic":"mine"},
 "509000000138":{"searchOnly":true},
 "526000000105":{"searchOnly":true},
 "541000000117":{"searchOnly":true},
 "553000000110":{"searchOnly":true},
 "571000000204":{"searchOnly":true},
 "630000000122":{"searchOnly":true},
 "642000000690":{"rank":85,"topic":"mine"},
 "644000000199":{"rank":85,"topic":"mine"},
 "646000000167":{"rank":85,"topic":"mine"},
 "647000000111":{"rank":85,"topic":"mine"},
 "B27000100004":{"searchOnly":true},
 "B55029700002":{"searchOnly":true}
}
function workFit(g,p=prefs.profile){
 const r=g.work
 if(!r)return true
 if(r.searchOnly)return false
 if(r.topic&&!p.interests.includes(r.topic))return false
 if(r.roles&&!r.roles.includes(p.job)&&!(r.general&&!p.job))return false
 if(r.employers&&!r.employers.includes(p.employer))return false
 if(r.forms&&!r.forms.includes(p.form)&&!(r.specialist&&p.job==='특고·노무제공자'))return false
 if(r.counts&&!r.counts.includes(p.headcount))return false
 if(r.noCivil&&p.employer==='공무원')return false
 if(r.notOwner&&p.house==='자가')return false
 if(r.withKids&&p.kids==='없음')return false
 if(r.married&&!['기혼','신혼·결혼 예정'].includes(p.marriage))return false
 if(r.single&&p.marriage==='기혼')return false
 if(r.father&&p.sex==='여성')return false
 return true
}
function workReason(g,p=prefs.profile){
 const r=g.work
 if(!r||r.searchOnly)return ''
 if(r.topic)return workTopics[r.topic]+' 관심'
 if(r.general&&!p.job)return ''
 if(r.daily&&p.form==='일용직')return '일용직 · 근로일수 확인'
 const parts=[r.employers&&p.employer,r.forms&&(p.form||p.job),r.counts&&p.headcount,r.hint]
 return parts.filter(Boolean).join(' · ')
}
function workRank(g){
 const p=prefs.profile,r=g.work
 if(!r||r.searchOnly||(r.general&&!p.job))return 0
 let n=r.rank
 if(g.area!=='전국'&&!prefs.area.length)n-=55
 if(g.district&&prefs.towns[g.area]!==g.district)n-=34
 if(r.ageCheck&&!p.age)n-=30
 return n
}
function workList(rows=matchedGov()){
 return rows.filter(g=>g.work&&workReason(g))
}
function workLink(){
 const label=workSummary(prefs.profile).join(' · ')
 return `<button class="workLink" data-act="edit" data-v="work">${avatar('suitcase')}<span><b>${label?'근무 조건 수정':'근무 조건 설정'}</b><small>${label||'일과 학업, 근무처, 고용 형태 등을 선택해 보세요.'}</small></span>${ico('arrow','s')}</button>`
}
function serviceWorkRule(id,title){
 if(workRules[id])return workRules[id]
 // Keep punctuation boundaries for industry terms. For example, joining 화폐(광양…) produces a false 폐광 match.
 const name=norm(title)
 if(/외국인근로자|이주근로자|외국인노동자|이주노동자/.test(name))return {topic:'migrant',rank:74}
 if(/폐광|석탄광산|광업종사|광업자대책|(?:광산|광업|탄광)(?:근로자|노동자|종사자)|진폐/.test(title.replace(/화폐/g,'|').replace(/\s/g,'')))return {topic:'mine',rank:74}
 if(/건설근로자|건설노동자/.test(name))return {topic:'build',rank:74}
 if(/산재근로자|산재노동자/.test(name))return {topic:'accident',rank:74}
 return null
}
function workGuide(x){
 if(/콘도|휴양|휴가비|워케이션/.test(x.title))return 5
 if(/주거|주택|기숙사/.test(x.title))return 10
 if(/육아|돌봄|자녀|출산/.test(x.title))return 9
 if(/보험료|통장|저축|포인트|장려금/.test(x.title))return 1
 if(/건강|체성분|헬스|운동/.test(x.title))return 7
 if(/상담|의료|융자|지원센터|소송/.test(x.title))return 6
 if(/산재|보험|체불|진폐/.test(x.title))return 15
 return 3
}
const dayTo=d=>Math.round((byDay(d)-byDay(SNAP))/86400000)
const untilText=d=>dayTo(d)===0?'D-Day':'D-'+dayTo(d)
const shortArea=x=>[x.area,x.district].filter(v=>v&&v!=='세종시').join(' ')
const pickList=(list,v)=>list.map(a=>[a,a||v])
const govId=new Map(GOV.map(g=>[g[0],g]))
const govItems=[]
for(const [id,[area,district,lo,hi,sex,due,mask,headline,target,desc]]of Object.entries(NDATA.personal)){
 if(!govId.has(id))continue
 const [,title,org,,field,raw,flags,,url]=govId.get(id)
 const x={id:'g'+id,tab:'life',gov:true,area,district,lo,hi,sex,due,mask:mask&~2,headline:headline&~2,work:serviceWorkRule(id,title),title,org,field,raw,flags,url,rule:target,desc,sub:field,guide:mask&256?8:mask&96?9:mask&128?10:mask&16384?14:mask&32775?3:6}
 if(id==='B55370100029')x.area='경남'
 x.income=incomeInfo(id,title,target)
 if(x.work&&!x.work.searchOnly)x.guide=workGuide(x)
 idx.set(x.id,x);govItems.push(x)
}
// Search-only records have no individual eligibility metadata. Keep them out of govItems.
for(const [id,title,org,,field,raw,flags,excerpt,url,who] of GOV){
 const k='g'+id
 if(idx.has(k))continue
 const x={id:k,tab:'life',gov:true,directoryOnly:true,title,org,field,raw,flags,url,area:'',district:'',sub:field,guide:6,
  work:serviceWorkRule(id,title),rule:who||'',desc:excerpt||'',due:''}
 idx.set(k,x)
}
for(const x of [...cars,...living]){
 const g=idx.get('g'+x.id.slice(1))
 x.district=g?.area===x.area&&g.district||NDATA.towns[x.area]?.find(t=>[x.org,x.title].some(s=>s?.includes(t)))||''
 if(x.tab==='life')x.income=g?.income||incomeInfo(x.id,x.title,x.rule)
 const keys=(x.sources?.map(s=>s.id)||[x.id.slice(1)]).filter(Boolean)
 x.sourceRecords=keys.map(k=>idx.get('g'+k)).filter(Boolean)
 x.unverified=keys.some(k=>pendingReview.has(k))
 if(g?.due&&keys.length===1)x.due=g.due
 if(x.id==='lcare'&&!x.due)x.due='2026-12-31'
 if(x.due&&x.due<SNAP)x.ended=true
}
const walkList=[
 ['forest','서울숲','서울','성동구','서울숲 야외 산책로','목줄과 배변 봉투를 챙기세요. 실내 시설 등 구역별 출입 안내를 확인하세요.','서울의 공원','https://parks.seoul.go.kr/content.do?key=2604070012'],
 ['dream','북서울꿈의숲','서울','강북구','반려견과 걷는 공원길','반려견은 청운답원과 수경시설에 들어갈 수 없어요. 3번 출구 벽오산 방향 놀이터는 운영 여부를 확인하세요.','서울의 공원','https://parks.seoul.go.kr/story/news/detailView.do?bIdx=3751&key=2604070028'],
 ['grand','인천대공원 반려동물 놀이터','인천','남동구','제1주차장 축구장 뒤편','매주 월요일과 비 오는 날 등은 쉬어요. 반려견 등록과 체급별 이용 기준을 확인하세요.','인천광역시','https://www.incheon.go.kr/park/park010218'],
 ['park','대전반려동물공원','대전','유성구','금고길 7','월요일과 1월 1일 등은 쉬어요. 동물등록 등 이용 조건을 확인하세요. 카페와 펫샤워실은 유료예요.','대전동물보호사업소','https://www.daejeon.go.kr/ani/AniContentsHtmlView.do?menuSeq=5861'],
 ['river','태화강 국가정원','울산','중구','샛강남길 5','반려동물과 함께 산책할 수 있는 정원이에요. 목줄을 착용하고 출입 제한 구역을 확인하세요.','울산광역시','https://www.ulsan.go.kr/tour/korean/unit/attrctn/view.ulsan?mId=001001000000000000&unqId=28']
].map(([id,title,area,district,place,rule,org,url])=>({id:'walk'+id,title,area,district,place,sub:place,rule,org,url,walk:true,tab:'life',guide:8}))
const geoSpots=NDATA.places.map(([id,title,area,district,X,Y,address,asof,days,wday,sat,sun,kind,no])=>{
 const lib=id[0]==='b'
 return {id,title,area,district,xy:[X,Y],address,asof,days,wday,sat,sun,kind,no,lib,venue:true,tab:lib?'life':'auto',guide:lib?3:14,sub:address,url:'https://www.data.go.kr/data/'+(lib?'15013109':'15012896')+'/standard.do'}
})
for(const x of [...geoSpots,...walkList])idx.set(x.id,x)
for(const x of active)x.xy=NDATA.positions[x.id]
const regionOK=(x,areas=prefs.area)=>!areas.length||x.area==='전국'||areas.some(a=>x.area?.split('·').includes(a))
const localOK=x=>regionOK(x)&&(!x.district||!prefs.towns[x.area]||x.district===prefs.towns[x.area])
const districtName=(a,p=prefs)=>[a,p.towns[a]].filter(Boolean).join(' ')
const localName=()=>prefs.area.length?prefs.area.map(a=>districtName(a)).join(' · '):'전국'
// Track individual choices separately from profile-based recommendations.
Object.assign(pic,{
 plusTheme:'<path d="M5 12h14M12 5v14"/>',
 dislike:pawGlyph('skip'),
 returnItem:pawGlyph('restore')
})
// A curated card and its Government24 record can have different titles.
const programKey=x=>/^[al]/.test(x.id)&&govId.has(x.id.slice(1))?'g'+x.id.slice(1):x.id
// One reviewed theme per program number, shared by the home card and its Government24 alias.
// Work topics come from the service rules, not from incidental words in eligibility descriptions.
const themeSections={work:'일·사업',life:'생활',auto:'자동차',home:'주거',family:'가족·출산',edu:'교육',health:'건강',care:'돌봄',public:'행정·안전',cult:'문화·여가',farm:'농림어업'}
const themeIndex=new Map(),themeByProgram=new Map()
function registerTheme(key,section,name,cat){
 themeIndex.set(key,{key,section,name,cat,items:new Map()})
}
for(const key of ['mine','migrant','build','platform','ship','care','accident','wage','parent','access','suspend']){
 registerTheme(key,'work',key==='mine'?'광업·폐광·진폐':workTopics[key],({mine:15,migrant:3,build:0,parent:9,ship:14,access:6,care:4,accident:7,platform:11,wage:1})[key]??3)
}
const benefitThemes=[
 ['vacation','work','근로자 휴양·휴가비',5,/근로자휴양|근로자휴가|노동자휴가비|노동자휴양/],
 ['training','work','직업훈련·내일배움카드',3,/내일배움카드|직업훈련비|직업능력개발훈련|직업교육훈련/],
 ['interview','work','면접 정장 대여',3,/면접.*(정장|의상|복장)|정장.*면접|드림나래.*정장/],
 ['career','work','중장년 경력 설계',6,/중장년.*(경력|내일센터|일자리)|생애경력설계/],
 ['petMedical','life','반려동물 진료·의료비',8,/반려동물.*(진료|의료)|동물병원/],
 ['adoption','life','유기동물 입양',8,/(유기|유실|보호|반려)동물.*입양|강아지.*고양이입양/],
 ['petId','life','반려동물 등록',8,/반려(견|동물).*등록|내장형동물등록/],
 ['walkPet','life','반려동물 동반 나들이',8,null],
 ['green','life','탄소중립·에너지 절약 포인트',11,/탄소중립포인트|탄소포인트제|에너지캐시백|가정에너지절약포인트|에코마일리지/],
 ['transit','life','대중교통비 환급·지원',14,/k패스|대중교통(비|요금|환급)/],
 ['currency','life','지역화폐·지역사랑상품권',1,/지역화폐|사랑상품권|지역상품권/],
 ['tools','life','생활공구 대여',4,/공구.*(대여|대출|도서관)|생활공구.*공유/],
 ['bike','life','자전거 대여·정비',7,/자전거.*(대여|점검|수리|정비)/],
 ['bikeIns','life','자전거 보험',15,/자전거.*보험/],
 ['townIns','life','시민·구민 안전보험',15,/(구민|군민|시민|주민|도민)(생활)?안전보험|생활안전보험/],
 ['lease','life','전세보증금 반환보증',10,/전세보증금.*(반환보증|보증료)/],
 ['couple','life','신혼부부 주거 대출이자',10,/신혼(부부|가구).*(대출이자|이자지원|이차보전|이자비용)/],
 ['utility','life','수돗물 수질검사',4,/수돗물.*(안심|수질)|수질.*수돗물/],
 ['energyBill','life','난방비 지원',11,/난방비|난방유구입/],
 ['online','life','온라인 공개강좌',3,null],
 ['earlyCar','auto','노후차 저감장치·조기폐차',0,/조기폐차|노후경유차.*저감|운행자동차저공해조치/],
 ['tolls','auto','도로 통행료 할인',14,/통행료|고속도로.*(할인|감면)/],
 ['market','auto','전통시장 주차',14,/시장.*주차|주차.*전통시장/],
 ['parkSmall','auto','경차 주차 할인',14,/(주차.*경차|경차.*주차)/],
 ['parkEco','auto','친환경차 주차 할인',11,/주차.*(친환경|저공해|전기차|수소차)|(친환경|저공해|전기차|수소차).*주차/],
 ['parkResident','auto','거주자 우선·공유 주차',14,/거주자.*주차|주차.*공유|주거지.*주차/],
 ['parkPublic','auto','공영주차장 요금 할인',14,/(공영|구립|시영|군립).*주차/],
 ['charge','auto','전기차 충전 지원',11,/전기(자동)?차.*충전/],
 ['lights','cult','빛축제·야간 조명',13,/빛(초롱|축제|예술제|트리|정원)|서울라이트|겨울빛|청계천의빛|일루미네이션|불빛축제/],
 ['newYear','cult','해맞이·새해맞이 행사',13,/해맞이|해돋이|일출제|해넘이|새해맞이|카운트다운|제야|타종식/],
 ['ice','cult','눈·얼음 겨울축제',13,/눈꽃축제|얼음.*축제|빙어축제|산천어축제|눈축제|썰매축제/],
 ['photo','cult','사진 전시',12,/사진(전|작가|공모|기획전|특별전)|포토전/],
 ['kids','cult','어린이·가족 공연',2,/어린이|아동극|가족뮤지컬|어린이극|인형극/],
 ['orchestra','cult','클래식·오케스트라 공연',2,/클래식|오케스트라|교향악|필하모닉|실내악/]
]
for(const [key,section,name,cat] of benefitThemes)registerTheme(key,section,name,cat)
const manualThemes={l628000000752:'interview',lpettrip:'walkPet',lmooc:'online',lkocca:'online',lgseek:'online',lO00248600002:'online',lO00108700001:'online'}
function classifyTheme(x,alias){
 const topic=x.work?.topic||alias?.work?.topic
 if(themeIndex.has(topic))return topic
 if(x.walk)return 'walkPet'
 if(Object.hasOwn(manualThemes,x.id))return manualThemes[x.id]
 const isEvent=x.tab==='cult',text=norm(x.title)+(alias&&alias!==x?'|'+norm(alias.title):'')
 for(const [key,section,,,pattern] of benefitThemes){
  if(!pattern||isEvent!==(section==='cult'))continue
  if(isEvent&&x.kind!==({photo:'전시',kids:'공연',orchestra:'공연'}[key]||'축제'))continue
  if(pattern.test(text))return key
 }
}
// Automatic topic pass. Keys are durable preferences. The catalog is rebuilt from each data snapshot.
// Neither profile nor usage history is input to the classifier.
const autoRules=[
 ["mineBiz","work","광산 설비·탐광 산업",3,"광산현대화|광산안전|탐광시추|광업육성|광산개발|광산장비|굴진지원|광산시설|광산작업"],
 ["socialPremium","work","고용보험·사회보험료",3,"사회보험료|고용보험료|두루누리"],
 ["animalShot","life","반려동물 예방접종",8,"광견병|반려(견|동물|묘).*(백신|예방접종)|강아지.*백신|고양이.*(예방접종|백신)"],
 ["animalTNR","life","반려동물·길고양이 중성화",8,"길고양이.*중성화|실외사육견.*중성화|반려(동물|견|묘).*중성화|유기동물.*중성화|tnr사업"],
 ["storageGas","home","LPG 저장탱크·공급망",10,"lpg.*(저장|탱크|배관망)|소형저장탱크"],
 ["safetyCall","care","안부 확인·고독사 예방",6,"안부(확인|전화|살핌|안전|문자|배달|서비스)|고독사|고독한죽음|안부묻기"],
 ["smoking","health","금연·흡연 예방",7,"금연(?!동|계)|흡연예방"],
 ["assetBase","life","지역사회서비스 이용권",1,"지역사회서비스|지역사회투자서비스|사회서비스이용권"],
 ["liveWork","life","자활근로·자활사업",1,"자활근로|자활사업|자활참여|자활성공|자활지원|자활센터"],
 ["community","life","시설 주변지역 주민 지원",1,"수계.*주민지원|주민지원.*수계|발전소.*주변|주변지역.*주민|주민지원사업|댐주변|발전소주변|수변구역"],
 ["incentive","life","착한가격업소",1,"착한가격업소|물가안정업소"],
 ["youth","life","청년 활동·정착",1,"청년수당|청년활동|청년정착|청년지원금|청년정책|청년공간|청년센터|청년커뮤니티|청년동아리|청년프로그램|청년문화|청년기본|청년생활|청년도전지원|청년자립"],
 ["sickPay","work","유급병가·상병수당",3,"유급병가|상병수당|입원생활비"],
 ["disJob","work","장애인 취업·직업 재활",3,"장애인일자리|장애인.*취업|장애인.*직업|장애인고용|장애인근로|장애인취업|직업재활"],
 ["vocational","work","진로·직업 심리검사",3,"직업심리검사|직업적성검사|진로검사"],
 ["trainingWork","work","종사자·실무자 연수",3,"직무연수|실무교육|인력대상교육|종사자교육|역량강화교육|인력양성|전문인력|실무자교육|지도사교육"],
 ["cooperative","work","공공기관 상생협력",3,"상생협력|동반성장|협력업체|성과공유제|상생결제|협력기업|협력사"],
 ["fieldTrip","edu","시설 견학·탐방",3,"견학|체험관.*체험|진로체험|생태탐방|기념관.*교육|역사탐방"],
 ["eduMisc","edu","학생 학습활동",3,"학생교육|학생.*체험|체험교실|학습활동|교육활동|육영사업|인재육성프로그램|교육기회|교육나눔|꿈나무교실|청소년교육|교육비용"],
 ["complaint","public","민원 처리·행정 보상",15,"행정착오|민원보상|처리지연|민원.*동행|민원약자|민원지원|민원처리|사전심사청구|민원편의"],
 ["realty","public","부동산 공시·행정",15,"공시지가|공시가격|부동산.*(상담|중개|알림|계약)|지적측량|건축민원|공인중개"],
 ["heritage","public","문화유산 보존·전승",15,"문화재보|문화유산|무형유산|국가유산|전승지원|무형문화재|문화재.*지원"],
 ["animalDamage","farm","야생동물 피해 예방",11,"유해야생|야생동물|야생생물|피해예방시설|야생조수"],
 ["moving","home","이사비·중개보수",10,"이사비|이사비용|중개보수|중개수수료|이사경비|이사짐|이삿짐|이사지원"],
 ["rent","home","월세·임차료",10,"월세|임차료|임대료보조|월임대료|임대료감면"],
 ["rentLoan","home","전세자금·임차보증금",10,"전세자금|전세대출|전세임대|전세보증금|임차보증금|임대보증금|전월세자금|전세금|임차자금"],
 ["fraud","home","전세사기 피해",10,"전세사기|전세피해|깡통전세"],
 ["buyLoan","home","주택 구입·담보대출",10,"주택구입|내집마련|주택.*대출|주택.*융자|주택.*이자|주택자금|주택담보|주택금융|보금자리론"],
 ["supply","home","주택 공급·분양",10,"주택.*공급|주택.*분양|특별공급|분양전환|주택청약"],
 ["houseRental","home","공공·임대주택",10,"임대주택|행복주택|매입임대|공공임대|주택임대|전세형주택|쉐어하우스|공공기숙사|청년주택|공유주택|청년보금자리|신혼부부보금자리|주거단지|공공주택"],
 ["apt","home","공동주택 관리",10,"공동주택|아파트.*관리|공동시설개보수|공동주택시설"],
 ["repair","home","집수리·주거환경 개선",10,"집수리|주택개량|주택개조|주택보수|주거환경|주거개선|주택개선|주택수리|주거공간개선|지붕개량|빈집정비|농촌빈집|노후주택|주택편의시설|주택.*수선|집고쳐주기|빈집(개량|재생|자진철거|철거)|층간소음저감"],
 ["rentAid","home","주거비·주거급여",10,"주거급여|주거비|주택바우처|주거안정|주거복지|주거지원|주거취약|청년부부주택수당"],
 ["newtown","home","전입·정착 장려",10,"전입|인구늘리기|인구증가|전입자|전입세대|전입신고|인구유입"],
 ["safeHome","home","안심귀가·주거 안전",10,"안심귀가|안심장비|안심택배|여성안심|안심홈|안전도어|방범창|안심벨"],
 ["solo","home","1인 가구 생활",10,"1인가구|일인가구|고독사"],
 ["homeless","home","노숙인·임시 거처",10,"노숙인|노숙자|쪽방|긴급주거|주거상실|부랑인|행려자"],
 ["sewer","life","수도·하수도 요금",1,"상수도|하수도|상하수|수도요금|수도사용료|급수요금|물이용부담금|수도료|물사용료|지하수요금"],
 ["power","life","전기·가스 요금",1,"전기요금|전기료|전기세|도시가스요금|가스요금|전기.*할인|에너지바우처|광열비"],
 ["phone","life","통신·방송 요금",1,"통신비|통신요금|유료방송|방송수신료|유선방송|케이블TV|인터넷요금|인터넷사용료|인터넷통신|신문구독|tv수신료"],
 ["waste","life","종량제 봉투·폐기물 수수료",1,"종량제|쓰레기봉투|쓰레기처리|대형폐기물|폐기물.*수수료|음식물.*납부|음식물.*봉투|폐가전"],
 ["laundry","life","세탁·빨래 지원",1,"세탁|빨래"],
 ["cool","life","냉방·가전 지원",1,"에어컨|냉방비|냉방용품|선풍기|여름나기|폭염"],
 ["winter","life","겨울철 생활 지원",1,"겨울나기|동절기|방한용품|연탄쿠폰|월동비|연탄지원"],
 ["solar","life","태양광·재생에너지",1,"태양광|신재생에너지|재생에너지|태양열|에너지자립|신·재생"],
 ["efficiency","life","단열·에너지 효율",1,"보일러|에너지효율|에너지절감|에너지절약|led.*교체|고효율가전|친환경콘덴싱"],
 ["gas","life","가스·전기 안전",1,"가스안전|가스시설|가스차단|가스타이머|타이머콕|가스배관|전기안전|전기시설|전기설비|금속배관"],
 ["deposit","life","기초생활·생계급여",1,"생계급여|해산급여|장제급여|기초생활보장|생계비|생계지원|생계안정|생활보조금|생활보장|기본소득|생활안정지원|생활안정비|기초생활수급.*생활|생활지원금|기초수급자지원"],
 ["urgent","life","긴급생계·위기가구",1,"긴급복지|긴급생계|긴급지원|위기가구|위기상황|무한돌봄|위기세대|복지사각지대|위기발굴|복지위기|복지등기|복지안전망|긴급구호"],
 ["holiday","life","명절 위문금·위문품",1,"명절|설날|추석|설맞이|한가위|위문품|위문금|위문격려|명절위문"],
 ["food","life","양곡·식료품",1,"양곡|정부미|쌀지원|백미지원|식품꾸러미|푸드뱅크|푸드마켓|김장|밑반찬|생필품|부식비|식료품|기부식품|사랑의쌀|김치나눔"],
 ["savings","life","저축·자산형성",1,"희망저축|내일저축|디딤돌통장|청년.*통장|기회소득|자산형성|청년통장|희망통장|저축통장|적금|청년도약계좌|자립펀드|디딤씨앗|내일채움|매칭저축|청년내일채움|저축장려금"],
 ["debt","life","채무조정·신용회복",1,"채무조정|개인회생|신용회복|채무상담|채무자|채권추심|파산면책|부채상담|채무불이행|신용불량"],
 ["livingLoan","life","생활안정자금·서민금융",1,"생활안정자금|생활자금|소액대출|저금리대출|서민금융|미소금융|햇살론|복지기금융자|주민소득지원|생활안정기금"],
 ["pension","life","국민·기초연금",1,"국민연금|기초연금|노령연금|주택연금|농지연금|노후준비"],
 ["insurance","life","민간보험·공제료",1,"단체보험|단체상해|상해보험|생명보험|재해보험|공제료|안전공제|시민안전공제|생활안전보험|시민안심보험|시민보험|안전보험|생활안심보험|보험가입지원|소액보험료"],
 ["consumer","life","소비자 권익·분쟁",1,"소비자|피해구제|분쟁조정|불공정거래"],
 ["marry","life","결혼축하금·예식",1,"결혼축하|결혼장려|결혼지원|결혼비용|혼인장려|혼인축하|예식장|결혼식|혼례|예식비|결혼자금|혼인신고|결혼정착|청년부부정착|웨딩포토|행복결혼공제"],
 ["licenseReturn","auto","고령 운전면허 반납",14,"면허.*반납|운전면허증.*반납|고령운전자|고령자.*면허"],
 ["license","auto","운전면허 취득·적성검사",14,"운전면허|운전교육|운전연수"],
 ["autoTax","auto","차량 취득·자동차세",14,"자동차세|차량취득세|자동차취득세|차량세|자동차.*취득세|차량등록|자동차등록"],
 ["evBuy","auto","친환경차 구매",14,"(?:전기자동차|전기차|전기이륜차|수소자동차|수소차|친환경자동차|저공해자동차|전기화물차).*(?:구입|구매|구축|보조금|보급|이자|융자|구입비|장려)|(?:구입|구매|보급).*(?:전기차|전기자동차|수소차)"],
 ["autoCheck","auto","차량 검사·정비",14,"자동차검사|차량점검|차량정비|자동차정비|자동차점검|긴급견인|차량견인|자동차견인|자동차.*검사"],
 ["parking","auto","주차장·주차요금",14,"주차장|주차요금|주차료|주차비|주차시설|주차구역|주차증|주차면|주차공간|주차감면"],
 ["accidentCar","auto","교통사고 피해",14,"교통사고|자동차사고|자동차피해"],
 ["carCost","auto","유류비·차량 운행",14,"유류비|유가보조|자동차보험|차량유지|차량운행|유류세|유류대|자동차마일리지|승용차요일제|승용차마일리지"],
 ["taxi","auto","교통약자 이동·택시",14,"행복택시|희망택시|택시비|택시요금|교통약자|특별교통수단|장애인콜택시|이동편의|바우처택시|복지택시"],
 ["train","auto","버스·철도 운임",14,"버스비|버스요금|시내버스|버스이용|도시철도|정기승차권|철도.*(운임|할인|요금)|무임교통|교통카드|무임승차|지하철|열차운임|버스무료승차"],
 ["boat","auto","여객선·항공 운임",14,"여객선|도선료|항공료|항공운임|선박운임|해상교통|뱃삯"],
 ["travelCost","auto","교통비·이동 지원",14,"교통비|교통수당|교통요금|교통복지|교통지원|교통보조|차량지원|이동지원|교통편의|통행지원|이동수단"],
 ["fertility","family","난임·임신 준비",9,"난임|불임|인공수정|체외수정|냉동난자|난소기능|가임력|임신사전|임신준비|예비부부.*검|정관.*복원|배란유도|난자동결|예비신혼부부.*검사|임신전검사"],
 ["birthCare","family","산후조리·산모 건강",9,"산후|산모.*신생아.*(건강|서비스)|산모도우미|산모건강|산모.*회복|산모.*영양|산모.*의료|모유|유축기"],
 ["prenatal","family","임산부 교통·이동",9,"임산부.*(교통|이동|택시|차량)|임신.*교통비|임부.*이송"],
 ["maternity","family","산전검사·임신 진료",9,"산전|임신.*검사|임신.*진료|임산부.*검사|기형아|고위험임|태아검사|풍진|임신.*검진|초음파검사|임신.*의료비"],
 ["momFood","family","임산부 영양·농산물",9,"임산부.*(농산물|영양|먹거리|식품)|엽산|철분제|영양플러스"],
 ["newborn","family","신생아 검사·의료비",9,"미숙아|선천성|신생아.*(건강|검사|진료|의료|난청)|난청.*보청기|신생아.*입원비"],
 ["diaper","family","기저귀·분유·육아용품",9,"기저귀|분유|육아용품|출산용품|유아용품|수유|출산준비물|출생용품|백일축하|육아물품|신생아용품|육아꾸러미"],
 ["congrats","family","출생 축하선물",9,"출생.*(선물|축하품|기념품|축하카드|작명|사진)|출산.*(선물|축하품|기념품|꾸러미)|탄생.*(선물|기념)|아기.*도장"],
 ["birthMoney","family","출산장려금·축하금",9,"출산.*(축하|장려|지원금|지원비|지원수당|격려|보조금|일시금)|출생.*(축하금|장려|지원금|수당|지원비)|출생축하|출생장려|출산비용|출산비지원|출생아.*지원|출산양육|출산가정|출산금|출산수당|첫만남이용권|출산축하금|신생아.*(지원금|양육비|축하금)"],
 ["mother","family","임신·출산 건강관리",9,"임산부|임신부|산모|임부|임신|예비맘|산부인과|출산준비|출산교실|분만|임신부부|태교|유산.*사산|행복출산|출산지원서비스|출산여성.*한약"],
 ["babyMoney","family","아동수당·양육비",9,"양육수당|양육비|아동수당|양육지원금|육아수당|부모급여|육아기본수당|영아수당|육아지원금|육아장려|아이수당|육아비"],
 ["nursery","family","어린이집·보육료",9,"어린이집|보육료|보육교|가정보육|영유아보육|유치원|보육서비스|보육시설|유아학비|보육비"],
 ["childCare","family","아이돌봄·공동육아",9,"아이돌봄|아이돌보미|공동육아|틈새돌봄|아동돌봄|돌봄교실|초등돌봄|다함께돌봄|지역아동센터|돌봄센터|온종일돌봄|시간제보육|육아종합지원"],
 ["toys","family","장난감·육아기기 대여",9,"장난감|놀이방|유모차|카시트|놀이시설|육아나눔터|놀이체험"],
 ["multiChild","family","다자녀 가구 지원",9,"다자녀|다둥이|다자녀가구|세자녀|세자녀이상|두자녀|둘째아|셋째아"],
 ["adopt","family","입양·가정위탁",9,"위탁아동|가정위탁|입양아|입양가정|입양아동|입양축하|입양비|입양부모|입양대상|입양장려|입양숙려"],
 ["guardian","family","시설·보호아동",9,"보호아동|시설아동|아동양육시설|아동복지시설|공동생활가정|아동보호|소년소녀가정|그룹홈|학대피해아동"],
 ["singleParent","family","한부모·미혼부모 가족",9,"한부모|미혼모|미혼부|청소년부모|조손가족|부자가정|모자가정|한부모가족"],
 ["immigrant","family","다문화가족·결혼이민",9,"다문화|결혼이민|결혼이주|외국인가정|국제결혼|귀화자|이주배경"],
 ["parenting","family","부모교육·가족상담",9,"부모교육|부부상담|부모상담|가족상담|가족센터|가족관계|아버지학교|가족교육|양육코칭|부모자녀"],
 ["studentLoans","edu","학자금 대출·이자",3,"학자금대출|학자금.*이자|학자금.*융자|학자금.*연체|학자금.*상환"],
 ["meritScholar","edu","성적·특기 장학금",3,"(성적|우수|재능|특기|예체능|영재|특별|인재양성).{0,12}장학|장학.*(성적|특기|예체능)"],
 ["collegeScholar","edu","대학생 장학금",3,"(대학|진학|대학생).{0,15}장학|장학.*대학"],
 ["schoolScholar","edu","초·중·고 장학금",3,"(중고|초중|중학|고등|고교|청소년).{0,13}장학|장학.*(중학|고등)"],
 ["scholar","edu","장학금·장학생 선발",3,"장학|학자금|학업장려|학업지원금|학비보조"],
 ["dorm","edu","기숙사·학사 입사",3,"기숙사|학숙|학사생|학사입사|학사.*선발|향토학사|대학생.*주거"],
 ["tuition","edu","학비·등록금",3,"등록금|교육급여|수업료|고교학비|학비지원|입학금|교육비|교육경비"],
 ["enter","edu","입학준비금·축하금",3,"입학준비|입학축하|입학지원|입학장려|입학선물|신입생|학교입학|취학준비|입학경비|입학생지원|입학전형료"],
 ["uniform","edu","교복·체육복·학용품",3,"교복|체육복|학용품|교재비|교과서|학습준비물|학교준비물|졸업앨범|입학생용품|책가방|교육용품"],
 ["commute","edu","통학·학교 교통",3,"통학|등하교|스쿨버스"],
 ["schoolMeals","edu","학교·아동 급식",3,"학교급식|아동급식|결식|급식비|학생급식|중식비|우유급식|무상급식|학생.*식비|아동.*급식"],
 ["after","edu","방과후·방학 학습",3,"방과후|방학중|방학특강|방과전|늘봄학교|자유수강권"],
 ["schoolTrip","edu","체험학습·수학여행",3,"수학여행|체험학습|수련활동|현장학습|수련회|수학여행비|숙박형체험"],
 ["longlearn","edu","평생교육·학습이용권",3,"평생교육|평생학습|문해교육|학점은행|시민대학|사이버학습|문해교실|문해학교"],
 ["specialEdu","edu","특수교육·교육재활",3,"특수교육|특수학교|특수학급|특수치료|장애학생|장애인교육"],
 ["schoolOut","edu","학교 밖·위기청소년",3,"학교밖|학교중단|학업중단|고립은둔|학교복귀|위기청소년|청소년쉼터|꿈드림|검정고시|청소년특별지원|대안교육|청소년자립|청소년회복|가정밖청소년|고립·은둔"],
 ["mentor","edu","진로·학습 멘토링",3,"멘토링|진로|진학|학습지도|학습지원|교육복지|서울런|학습코칭|학습나눔|학습비|학습방|공부방|학원비|학력향상|온라인학습|학습도우미|교과학습|교과보충|자기주도학습|대입|대학입시|입시설명"],
 ["lang","edu","외국어·국제교육",3,"영어|외국어|언어교육|원어민|어학연수|해외연수|국제교류|글로벌체험|유학"],
 ["eduTech","edu","정보화 교육·기기 보급",3,"정보화교육|디지털교육|컴퓨터|스마트기기|태블릿|교육정보화|소프트웨어교육|코딩교육|노트북|디지털배움터|사랑의(그린)?pc|그린pc|pc(나눔|지원|보급|무상수리)|학생pc"],
 ["teen","edu","청소년 활동·체험",3,"청소년.*(활동|수련|문화|동아리|센터|교류|체험|축제|참여|프로그램|캠프)|청소년증|청소년단체|청소년드림카드|청소년꿈끼카드|청소년동행카드"],
 ["lectures","edu","강좌·수강료 할인",3,"수강료|수강비|교육료감면|문화강좌|교육프로그램|교육강좌|강좌운영|수강지원|교육과정|온라인교육|교육사업|교육지원사업|문화교실|자치회관.*강|수강신청|시민강좌|주민자치.*프로그램|자치센터|교양강좌|시민교육|교육수강"],
 ["healthFee","health","건강보험·장기요양 보험료",7,"건강보험료|장기요양보험료|건강보험.*지원|국민건강보험|장기요양.*보험료"],
 ["flu","health","독감·인플루엔자 예방접종",7,"인플루엔자|독감"],
 ["shingles","health","대상포진 예방접종",7,"대상포진"],
 ["vaccine","health","예방접종·백신",7,"예방접종|백신|예방주사|접종비|유두종|접종지원"],
 ["dental","health","치과·구강 건강",7,"구강|치과|치아|틀니|임플란트|보철|불소|스케일링|치주|충치"],
 ["eye","health","안과·시력 지원",7,"노인실명|실명예방|안질환|안검진|안과|안경|시력|개안|백내장|눈수술|눈검진|눈건강|망막"],
 ["ear","health","청력·보청기",7,"보청기|인공달팽이관|인공와우|청각재활|난청"],
 ["cancer","health","암 검진·치료",7,"암관리|암환자|암검진|암치료|암수술|암예방|암의료비|소아암|유방암|자궁경부암|대장암|폐암|위암|간암|재가암"],
 ["memory","health","치매·인지 건강",7,"치매|인지저하|인지건강"],
 ["mind","health","심리상담·마음 건강",7,"마음건강|심리|정신건강|정신질환|정신장애|중독|트라우마|우울|자살예방|심리상담|정신재활|마음투자"],
 ["joints","health","관절·척추 치료",7,"무릎|관절|허리|척추|골다공증|골밀도|고관절|인공관절"],
 ["dialysis","health","신장·투석 지원",7,"투석|신장장애|콩팥|신부전|신장질환"],
 ["rare","health","희귀·중증질환",7,"희귀|난치|중증질환|혈우병|루게릭"],
 ["chronic","health","만성질환 관리",7,"만성질환|당뇨|고혈압|고지혈|심뇌혈관|뇌졸중|대사증후군|심장질환|뇌병변|뇌혈관|중풍"],
 ["allergy","health","알레르기·아토피",7,"아토피|천식|알레르기"],
 ["infection","health","감염병 예방·검사",7,"한센|결핵|감염병|코로나|감염인|에이즈|간염|말라리아|기생충|성매개|감염관리|성병진단|성병검사"],
 ["checkup","health","건강검진·검사",7,"검진|건강검진|건강진단|건강검사|건강측정|검진비|종합검진|조기검진|검사비|검진사업|건강체크|건강상담|갑상선검사|시술비검사"],
 ["medicine","health","진료비·치료비",7,"의료비|진료비|치료비|약제비|의료급여|병원비|입원비|수술비|의료지원|진료지원|의료서비스|의료취약|약품비|약값|의약품|본인부담금|의료구호|무료진료|의료안전망|의료복지|공공의료|공공보건의료|위탁진료|방문진료|외래진료|진료감면|진료사업|저소득층진료|차진료|병원진료|의료특수장비촬영|건강보험산정특례"],
 ["nutrition","health","건강증진·운동",7,"건강증진|국민체력|체력인증|영양관리|걷기|건강생활|건강관리|비만|건강교실|건강프로그램|금연|금주|보건소"],
 ["menstruation","health","여성 위생용품",7,"생리대|생리용품|보건위생물품|위생용품|보건위생용품"],
 ["donate","health","헌혈·장기기증",7,"헌혈|장기기증|장기이식|인체조직|조혈모세포"],
 ["nursing","health","간호·간병·방문진료",7,"간병|방문간호|방문진료|방문건강|호스피스|간호서비스|가정간호|공공심야"],
 ["aids","care","장애인 보조기기·수리",6,"보조기기|보조기구|보조공학|보장구|휠체어|전동스쿠터|의지보조|장애인.*수리|보행기|보행보조|이동기기|자세유지기구"],
 ["activity","care","장애인 활동지원",6,"장애인활동|장애.*활동지원|장애.*활동보조|발달장애.*활동|중증장애.*돌봄|장애.*활동서비스"],
 ["disabledPay","care","장애연금·수당",6,"장애.*(수당|연금|보조금|추가급여|월동비)|장애수당|장애아동수당"],
 ["development","care","발달장애·재활",6,"발달장애|발달재활|발달지연|언어발달|언어치료|재활치료|물리치료|로봇재활|재활서비스|재활운동|재활프로그램|장애아동|장애아가족"],
 ["disabled","care","장애인 복지·편의",6,"장애인복지|장애인생활|중증장애인|장애인편의|시각장애|청각장애|장애인자립|장애인(?!기업|창업|법률|학대|피해).*지원|수어통역|장애인.*센터|장애인.*서비스|장애인.*미용실"],
 ["meals","care","무료급식·식사배달",6,"무료급식|경로식당|급식지원|식사배달|도시락|식사제공|급식소|식사지원|식사제공|식사서비스|경로급식"],
 ["bath","care","어르신 목욕·이미용",6,"목욕|이미용|이·미용|이발비|미용권"],
 ["longevity","care","장수·효도·경로수당",6,"장수(?!군|형|읍|급자|센터)|효도|효행|효사랑|경로수당|경로우대|효나눔|백세|백수축하|노인수당|효드림|공경봉양|생신축하|효가정|봉양수당"],
 ["seniors","care","노인 맞춤돌봄·재가복지",6,"독거노인|재가노인|노인맞춤|노인돌봄|어르신.*돌봄|홀로사는|홀몸|노인장기요양|요양서비스|재가급여|방문요양|주야간보호|노인복지|노인건강|노인생활지원|무의탁노인|노인종합복지관|홀로노인"],
 ["seniorCenter","care","경로당·노인복지시설",6,"경로당|노인정|노인여가|노인대학|노인교실|노인복지관|노인복지시설|노인요양시설"],
 ["carer","care","돌봄·가사 서비스",6,"돌봄|가사서비스|가사지원|가사간병|가사·간병|요양급여|장기요양|일상생활지원|일상지원|간호간병|재가복지"],
 ["independent","care","자립준비청년·시설 퇴소",6,"자립준비|보호종료|자립정착|자립수당|시설퇴소|퇴소자|퇴소아동|자립지원금|탈시설|자립생활|자립지원시설|자립지원사업"],
 ["funeral","care","장례·화장 지원",6,"화장장려|화장비|화장시설|화장장(?!비)|공영장례|장례|장사시설|장제비|봉안|추모공원|자연장|장사비용"],
 ["vetDeath","public","보훈 사망위로금",15,"사망위로|사망조의|사망위문|사망격려|유공자.*사망|참전.*사망"],
 ["vetFamily","public","보훈 유족·배우자",15,"참전.*(배우자|유족|유가족)|유공자.*(배우자|유족|유가족)|보훈.*(배우자|유족)"],
 ["vetWar","public","참전명예수당",15,"참전|무공영예|무공수훈|고엽제|6·25|월남전"],
 ["vet","public","보훈수당·유공자 예우",15,"보훈|유공자|예우수당|독립유공|국가유공|보훈대상|국가보상|의사상자|민주화운동|애국지사|순국선열"],
 ["military","public","군입대·군 복무",15,"입영|입대|현역병|군복무|군인|전역|병역|장병|군인가족|군자녀|의무경찰|제대군인|병사|전역예정장병"],
 ["law","public","법률 상담·소송",15,"무료법률|법률상담|법률구조|법률지원|국선|변호사|소송|법률서비스|법률자문|법무사"],
 ["tax","public","세금 감면·세무 상담",15,"취득세|지방세|재산세|상속세|증여세|부가가치세|소득세|세액공제|세금|세무|납세|관세|법인세|근로·자녀장려|근로장려|자녀장려"],
 ["documents","public","증명서·행정 수수료",15,"민원서류|증명서|행정수수료|등초본|등·초본|주민등록|인감증명|전자민원|여권|민원수수료|발급수수료|등기비용|발급비"],
 ["migration","public","이민·체류·국적",15,"국적취득|귀화|체류|국적회복|국적취득|출입국|재외동포|고려인|외국인주민|이민자|외국인지원|재외국민"],
 ["north","public","북한이탈주민 정착",15,"북한이탈|탈북|새터민"],
 ["crime","public","범죄·폭력 피해자 보호",15,"범죄피해|폭력|성폭력|성매매|가정폭력|피해자|학대|스토킹|범죄예방"],
 ["safety","public","소방·재난 예방",15,"소방|소화기|화재|안전체험|안전점검|안전진단|안전교육|안전용품|재난예방|안전시설|안전장치"],
 ["disaster","public","재해·재난 복구",15,"재해|재난|수해|풍수해|피해복구|수재민|구호금|이재민|자연재해|지진|집중호우"],
 ["helpers","public","봉사·공익활동",15,"자원봉사|자원봉사자|자원봉사활동|공익활동|사회공헌"],
 ["jobTest","work","자격증·시험 응시료",3,"국가기술자격|응시료|시험비|자격증|자격시험|어학시험|자격취득|응시수수료"],
 ["jobFind","work","구직 활동·면접비",3,"구직|취업준비|면접비|면접수당|면접지원|취업수당|취업활동|면접활동|면접스타일링|면접사진|면접복장|면접비용|청년도전|청년일경험|청년취업|취업장려|취업축하|이력서사진|취업사진|면접컨설팅|취업활동|취업비용"],
 ["jobOld","work","노인 일자리",3,"노인일자리|시니어일자리|어르신일자리|시니어클럽|신중년"],
 ["jobReturn","work","경력단절·재취업",3,"경력단절|경력보유|새일센터|여성새로일하기|재취업|전직지원"],
 ["jobDisability","work","장애인 일자리",3,"장애인일자리|장애인고용|장애인.*직업|장애인취업|장애인.*근로|장애인.*채용"],
 ["jobTraining","work","취업 교육·일 경험",3,"일경험|취업역량|인턴|직업훈련|직업교육|직업능력|인력양성|취업교육|취업캠프|직무교육|기술교육|취업연계|직업상담|직업심리|행정체험|현장실습|취업프로그램|직업계고|청년일경험|취업프로그램"],
 ["jobHiring","work","채용·고용 장려",3,"고용장려|고용지원|고용유지|채용|일자리창출|고용촉진|고용안정|취업지원|직업소개|취업알선|일자리|취업박람회|취업센터|공공근로|취업매칭"],
 ["stayWork","work","근속·재직 장려",3,"근속|재직|장기근로|청년근로자|근로청년|일하는청년|청년노동자|직원복지|근로자복지|근로환경|노동자복지|근로장려금"],
 ["labor","work","노동 상담·근로자 지원",3,"노무상담|노동상담|근로자지원|근로상담|노동권익|노동자지원|임금보전|생활임금|근로조건|고용보험|실업급여|노사상생|노사관계|노동취약|노동복지|노동조건|근로복지|근로.*상담|노동권|노동교육|노동환경|취약노동|퇴직금|퇴직연금"],
 ["safeWork","work","산업안전·작업환경",3,"산업안전|안전보건|작업환경|산업재해|산재보험|근로자건강|산업보건|작업장|산재예방"],
 ["socialJobs","work","사회복지 종사자 처우",3,"처우개선|사회복지사|복지시설종사|복지종사자|장기근속수당|종사자수당|교직원"],
 ["startup","work","창업·사업화",3,"창업|스타트업|사업화|창투|벤처기업|창업보육|예비창업"],
 ["guarantee","work","신용보증·특례보증",3,"특례보증|신용보증|보증료|보증지원|협약보증|금융보증|우대보증|보증상품"],
 ["smallLoan","work","소상공인 경영자금",3,"(소상공인|자영업|소기업|소공인).{0,15}(금융|자금|대출|이자|융자|보증|이차보전|자금지원)"],
 ["bizLoan","work","기업 융자·운전자금",3,"융자|운전자금|경영안정자금|경영자금|기업금융|육성자금|이차보전|시설자금|지원자금|자금대출|대출이자|정책자금"],
 ["fees","work","결제·카드 수수료",3,"카드수수료|결제수수료|배달수수료|배달비"],
 ["shop","work","상점·사업장 환경개선",3,"점포|경영환경|사업장환경|시설개선|시설현대화|간판|골목상권|전통시장"],
 ["export","work","수출·해외 진출",3,"수출|해외시장|해외진출|해외마케팅|통상촉진|무역|해외판로|해외지사|해외인증|해외규격|해외전시|국제박람회|글로벌인증|해외투자|원산지검증|외국인투자"],
 ["marketBiz","work","홍보·판로·마케팅",3,"마케팅|판로|홍보물|홍보지원|홍보비|전시회참가|박람회참가|브랜드개발|온라인판매|제품판매|라이브커머스|판매촉진|판매지원|전시회.*참가"],
 ["tech","work","기술개발·연구개발",3,"기술개발|연구개발|기술사업화|기술이전|r&d|연구지원|산학협력|기술지원|공정개선|시제품|스마트공장|기술혁신"],
 ["ip","work","지식재산·특허",3,"특허|지식재산|상표출원|산업재산|저작권|인증획득|품질인증"],
 ["businessGuide","work","경영 상담·컨설팅",3,"컨설팅|경영지도|경영개선|사업전환|경영진단|경영지원|경영혁신|사업자교육|폐업|재창업|재기지원"],
 ["socialBiz","work","사회적기업·협동조합",3,"사회적기업|사회적경제|협동조합|마을기업|자활기업"],
 ["small","work","소상공인 사업 지원",3,"소상공인|자영업자|소공인|영세사업자|자영업"],
 ["sme","work","중소기업 육성",3,"중소기업|중견기업|강소기업|혁신기업|기업육성|중기지원|유망중소|기업유치|기업경쟁력|기업인증|기업성장|강소기업|기업의경쟁력|기술기업|기술혁신기업|지역기업|유망기업|입주기업|공장입지|여성기업|기업지원"],
 ["sportFee","cult","체육시설·수영장 요금",12,"체육시설|문화체육|체육센터|체육관|스포츠센터|수영장|운동장|체육공원|경기장|축구장|테니스장|골프장|빙상장|볼링장|국민체육"],
 ["sportLearn","cult","스포츠 강습·바우처",12,"스포츠강좌|스포츠바우처|생활체육|수영교실|체육활동|레포츠|체육교실|스포츠활동|체육인|체육대회|운동교실|수영강습"],
 ["trip","cult","여행·관광·휴양",12,"관광|여행|관광지|휴양림|자연휴양|숙박비|캠핑장|야영장|오토캠핑|휴양소|유스호스텔|숙소할인|관광할인|임차숙소|투어|관광해설"],
 ["books","cult","도서관·독서 지원",12,"도서관|독서|도서구입|책꾸러미|도서대출|책읽|희망도서|북스타트|책배달|책나래|독서실|작은도서관|상호대차|책선물"],
 ["artGrant","cult","예술인·문화 창작",12,"예술인|예술단체|문화예술|창작지원|창작활동|예술활동|예술창작|예술교육|예술지원|문화재단|미디어교육|미디어체험|문화콘텐츠"],
 ["cultureFee","cult","문화시설·관람료",12,"문화시설|관람료|공연료|입장료|입장요금|공연.*할인|관람.*할인|무료관람|체험료감면|궁궐|조선왕릉|관람권|관람지원|미술관|박물관|전시관|문화회관|문화센터|영화관|문화의집|문화원|문화공간"],
 ["cultureCard","cult","문화 바우처·체험",12,"문화누리|문화바우처|생활문화|문화이용권|문화카드|문화체험|문화생활|문화복지|문화행사|문화활동|문화사업|문화프로그램|공연관람|문화나눔|통합문화"],
 ["rental","cult","공공시설 이용·대관",12,"대관|이용요금|사용료감면|사용료할인|시설이용|시설사용|이용료감면|대여료|이용대금|입장비|사용요금|유휴공간개방"],
 ["artsLocal","cult","공연·전시 지원",12,"(?:^|[^공])공연(?!구)|전시회|전시지원|연극|음악회|오케스트라|합창단|예술제|축제|국악|뮤지컬"],
 ["forestVisit","cult","숲·생태 체험",12,"숲체험|숲해설|산림복지|산림교육|생태체험|수목원|산림치유|숲길|숲해설|자연학습"],
 ["pets","life","반려동물 돌봄·위탁",8,"반려동물|반려견|동물보호|길고양이|유기동물|유실동물|동물복지|실외사육견|개중성화|펫위탁|동물등록"],
 ["waterSafe","life","수질·수도시설·누수",8,"누수|수도관|수도시설|급수시설|옥내급수|수질|지하수|상수관"],
 ["environment","life","자원 순환·환경 보호",8,"환경보전|환경보호|재활용|쓰레기|폐기물|분리수거|분리배출|탄소중립|환경교육|수거보상|폐비닐|em발효액|자원순환|친환경생활|다회용기|녹색생활"],
 ["fineDust","life","미세먼지·대기질",8,"대기오염|미세먼지|공기청정|공기질|라돈|슬레이트|석면|배출가스|대기환경|마스크"],
 ["returnFarm","farm","귀농·귀촌 정착",11,"귀농|귀촌|귀어|귀산촌|농촌정착|귀농인|귀향"],
 ["smartFarm","farm","스마트팜·시설원예",11,"스마트팜|스마트농업|시설원예|비닐하우스|하우스시설|온실|시설채소|시설재배|관수시설|원예시설|시설하우스"],
 ["machine","farm","농기계·농작업 장비",11,"농기계|농업기계|관리기구입|보행관리기|동력관리기|농작업|농기구|영농장비|농업용기계|경운기|농업용드론|농업용.*구입|예초기|동력운반차|트랙터"],
 ["farmerSafe","farm","농어업인 보험·안전",11,"농업인안전|농업인재해|농작물재해|어선원보험|농업안전|어업인보험|농업인.*보험|농어업인.*보험|농업인.*안전"],
 ["farmerPay","farm","농어민 수당·직불금",11,"직불|직접지불|농어민수당|농업인수당|농민수당|농어업인수당|농어민.*공익|농업인공익|농민기본소득|생활안정지원|생활안정비|기초생활수급.*생활|생활지원금|기초수급자지원|농업인월급"],
 ["farmerPeople","farm","청년·여성 농어업인",11,"청년농|후계농|여성농|여성어업|청년어업|청년후계|농촌여성|여성농어업"],
 ["farmHelp","farm","농촌 일손·도우미",11,"농작업대행|영농도우미|농가도우미|농촌일손|농촌인력|농번기|인력중개|계절근로자|영농대행|일손돕기|농어가농작업"],
 ["ecoFarm","farm","친환경 농업·인증",11,"친환경농|친환경인증|유기농|gap인증|무농약|친환경벼|친환경쌀|우수농산물|농산물인증|농산물우수관리|친환경축산"],
 ["farmSoil","farm","비료·토양·상토",11,"비료|상토|토양|퇴비|유기질|토질|지력증진|석회질|토양개량|부숙"],
 ["bug","farm","병해충 방제·농약",11,"병해충|방제|병충해|농약|농작물보호|돌발해충|과수화상병"],
 ["farmMaterial","farm","영농자재·재배시설",11,"영농자재|농자재|농기자재|농업기자재|농용자재|농업용자재|농자재구매|영농비용|영농기반|농업시설|농업인프라|농산자재|농업용자재|농업자재|재배시설|농업시설|농업용.*시설|멀칭|부직포|비닐|관정|농업용수|농업생산자재|소규모농가"],
 ["rice","farm","쌀·벼 재배",11,"벼재배|벼육묘|벼재배|벼농사|쌀생산|벼종자|벼농가|벼수매|벼건조|쌀전업|수도작|못자리|논농업|쌀농|쌀재배|벼재배|벼공동|벼보급|벼수도|미곡|볏짚|논두렁|왕우렁|우렁이|쌀육성|쌀고급|벼친환경|쌀수매|논이모작|찹쌀|벼고품질|고품질쌀|왕겨|쌀경쟁력"],
 ["seed","farm","종자·종묘·육묘",11,"종자|육묘|종묘|묘목|모종|종구|씨감자|보급종|우량묘|종근|유기종묘|배지지원|육묘상자"],
 ["fruit","farm","과수·과일 재배",11,"과수|과일|사과재배|배재배|포도|과원|과실|감귤|복숭아|단감|매실|대추|유실수|키위"],
 ["crop","farm","특용작물·채소 재배",11,"채소|작목|작물|재배|원예|고추|마늘|인삼|딸기|배추|양파|감자|옥수수|농특산|특용|특산물|잡곡|버섯|고구마|원물|재배농가"],
 ["pack","farm","농수산물 포장·유통",11,"포장재|포장박스|포장용기|저온저장|농산물|수산물|로컬푸드|농식품|농특산물|농산품|농수산|농산업|저장고|농축산물"],
 ["sickVet","farm","가축 방역·진료",11,"가축전염|가축방역|구제역|동물질병|가축질병|수의사|동물약품|축산방역|가축진료|동물용의약품|소독약품|광견병|가축.*백신|축산.*질병|예방약품|가축예방접종|가금질병|꿀벌질병|축산.*방역"],
 ["livestockEnv","farm","축사·분뇨 관리",11,"가축분뇨|축산악취|축사|축산환경|축산.*시설|축산.*환경|분뇨처리|축산폐수"],
 ["cattle","farm","한우·낙농",11,"한우|젖소|낙농|송아지|축우|축산우|번식우|한육우|우유생산|유우|축산농가.*소|칡소|원유생산|낙우회|우수정액|육우품질"],
 ["feed","farm","사료·축산물 생산",11,"조사료|사료|축산물|축산농|축산업|축산기자재|가축|한돈|양돈|양계|양봉|축산용|축산경영|양축|양잠|꿀벌|사육|양질의축산|가금류|양계장|양계농가|양돈|낙농|돼지|우사|축분|축협|계사관리|양계|종돈|흑염소|염소농|흑돼지|모돈|염소사육|곤포사일리지|양축농가|산란계|양봉농가|벌통|벌꿀|화분사료|벌집|송아지|밀원수|양록|염소산업"],
 ["sea","farm","어업·양식·어선",11,"어선|어업|어촌|양식장|어민|수산|어구|바다환경|어항|해녀|어장|어획|연안|양식어|어가경영|어망|수협|패류|해조류|선박|해양폐기물|바다목장|전복|민물고기|양식어가|어선원|어민|어업용|낚시어선|새우양식|선원"],
 ["forest","farm","임업·산림 경영",11,"산림|임업|임산물|산림조성|조림사업|목재|원목|숲가꾸기|산불|산주|임도|벌목|임산농"],
 ["farmLearn","farm","농업인 교육·경영",11,"영농교육|농업인교육|농업기술|강소농|농업경영|농업인대학|농촌지도|농업인학습|농업연구|농촌체험"],
 ["farmRest","farm","농업인 영농 지원",11,"농업인|농업용|농업법인|농가|농촌|농지|영농|농민|농업분야|농업기반|농업생산|농업회사|농림|농어촌|농업후계"]
].map(([key,section,name,cat,re])=>{
 registerTheme(key,section,name,cat)
 return {key,section,pattern:new RegExp(re,'u')}
})
const topicFields={
 '주거·자립':['home','life'], '농림축산어업':['farm'], '문화·환경':['cult','life'],
 '보건·의료':['health','care'], '임신·출산':['family','health'], '고용·창업':['work'],
 '보육·교육':['edu','family'], '생활안정':['life','public'], '행정·안전':['public','auto'],'보호·돌봄':['care','family']
}
const titleKey=text=>String(text||'').normalize('NFKC').toLowerCase().replace(/[\s\u200b\-_.]/gu,'').replace(/[･ㆍ∙•]/gu,'·')
const blocks=[]
for(const r of autoRules){
 let b=blocks.at(-1)
 if(!b||b.section!==r.section){b={section:r.section,checks:[]};blocks.push(b)}
 b.checks.push(r)
}
for(const b of blocks)b.gate=new RegExp(b.checks.map(r=>r.pattern.source).join('|'),'u')
const farmFirst=[...blocks.filter(b=>b.section==='farm'),...blocks.filter(b=>b.section!=='farm')]
const nameOnly=new Set(['activity','disabled','deposit','vet','carer','feed','seniors','birthMoney','congrats','eduMisc','tax','law','urgent','seniorCenter'])
function matchTitle(text,field,fromDesc=false){
 if(!text)return ''
 if(!fromDesc){
  if(/광견병|반려(견|묘|동물).*(접종|백신)/.test(text))return 'animalShot'
  if(/(실외사육견|길고양이|유기동물|반려동물|반려견|반려묘).*중성화/.test(text))return 'animalTNR'
  if(/구제역|(?:수산동물|가축|양계|동물|돼지).*(?:질병|접종|백신|방역)/.test(text))return 'sickVet'
  if(/피해자.*국선|장애인법률|진술조력인/.test(text))return 'law'
  if(/입양동물|동물입양/.test(text))return 'adoption'
  if(/농작업대행|영농도우미|농가도우미|농어가농작업/.test(text))return 'farmHelp'
 }
 const strongFarm=field==='농림축산어업'||/농기계|양돈|양봉|가축|임업|축산|어업인|수산동물|구제역|수의사|가금질병|야생동물|우수정액|한우|가축질병|시설하우스|낙우회|동물질병/.test(text)
 const order=strongFarm?farmFirst:blocks
 for(const b of order){
  if(b.section==='farm'&&!strongFarm&&!/농업|귀농|귀촌|귀어|농산물|농어민|수산물|청년농|농작물|산림|어선|가축/.test(text))continue
  if(fromDesc&&!topicFields[field]?.includes(b.section))continue
  if(!b.gate.test(text))continue
  for(const r of b.checks){
   const match=text.match(r.pattern)
   if(r.key==='vaccine'&&/동물|식물백신|가축|돼지|구제역|사육|양계|수산|작물|광견병|방역약품|축산/.test(text))continue
   if(fromDesc&&nameOnly.has(r.key))continue
   if(match&&(!fromDesc||match[0].length>=4||new Set(text.match(new RegExp(r.pattern.source,'gu'))).size>=2))return r.key
  }
 }
 return ''
}
const allGovCards=GOV.map(([id])=>idx.get('g'+id))
const govClassification=new Map()
function attachTopic(x,t,reason){
 const key=programKey(x)
 if(t){
  t.items.set(key,x)
  themeByProgram.set(key,t)
 }
 if(govId.has(key.slice(1))&&key.startsWith('g')){
  const row=govId.get(key.slice(1))
  govClassification.set(key,{field:row[4]||'미분류',key:t?.key||'',name:t?.name||row[4]||'미분류',reason})
 }
}
function indexAllBenefits(){
 const aliases=new Map(),unresolved=new Map()
 for(const x of [...cars,...living,...walkList,...active,...allGovCards]){
  const key=programKey(x)
  if(!aliases.has(key))aliases.set(key,x)
 }
 for(const [k,x] of aliases){
  const alias=idx.get(k)||x,official=alias.gov?alias:null
  const specific=classifyTheme(x,alias)
  if(specific){attachTopic(x,themeIndex.get(specific),'topic');continue}
  if(x.tab==='cult')continue
  const field=official?.field||'',name=titleKey(x.title),officialTitle=titleKey(official?.title)
  let hit=/주차장|주차요금|주차료/.test(officialTitle)?'parking':matchTitle(name,field)
  if(!hit&&officialTitle&&officialTitle!==name)hit=matchTitle(officialTitle,field)
  if(hit){attachTopic(x,themeIndex.get(hit),'title');continue}
  if(!official)continue
  // Use concise purpose text only, never incidental eligibility/exclusion text or the provider name.
  const purpose=titleKey(official.desc).split(/제외|다만|유의사항/)[0].slice(0,112)
  const extra=matchTitle(purpose,field,true)
  if(extra){attachTopic(x,themeIndex.get(extra),'purpose');continue}
  // Previously unseen service families: match whole distinctive names across localities and years.
  const words=String(official.org||'').split(/\s+/).filter(w=>w.length>=2&&/[시도구군]$/.test(w))
  let title=official.title.replace(/^\s*[\[(]?20\d{2}(년(도)?)?[\])]?\s*/,'').trim()
  for(const w of words)if(title.startsWith(w+' '))title=title.slice(w.length).trim()
  const stem=titleKey(title).replace(/[^가-힣a-z0-9]/g,'')
  const informative=stem.replace(/사업|공공|안내|서비스|신청|투자|지원|제공|지원금|보조금|감면|혜택|기타|운영|대상|지급|장려|지자체|이용|자격|해당|지역/g,'')
  const safe=informative.length>=5&&stem.length<=31&&field
  const family=safe?'family_'+encodeURIComponent(field+'_'+stem).replaceAll('%','_'):k
  if(!unresolved.has(family))unresolved.set(family,{title,field,items:[]})
  unresolved.get(family).items.push(x)
 }
 for(const [id,{field,title,items}] of unresolved){
  if(items.length>1){
   const section=topicFields[field]?.[0]||'life'
   registerTheme(id,section,title,6)
  }
  for(const x of items)attachTopic(x,themeIndex.get(id),items.length>1?'family':'field')
 }
}
indexAllBenefits()
const govThemeCounts=new Map()
for(const data of govClassification.values())if(data.key)govThemeCounts.set(data.key,(govThemeCounts.get(data.key)||0)+1)
const themeOf=x=>x&&themeByProgram.get(programKey(x))
const govCoverage=()=>{
 let specific=0,grouped=0
 for(const rec of govClassification.values()){
  if(rec.key)specific++
  if(rec.key&&themeIndex.get(rec.key).items.size>1)grouped++
 }
 return {total:govClassification.size,specific,grouped,basic:govClassification.size-specific,topics:govThemeCounts.size}
}
const coverage=govCoverage()

const mutedKeys=new Set(),mutedRows=[],mutedReasons=new Map()
const ignored=x=>!!x&&mutedKeys.has(programKey(x))
const activeTopic=key=>prefs.dismissedTopics.find(t=>t.key===key)
function setMuted(ids,rules=[]){
 mutedKeys.clear();mutedRows.length=0;mutedReasons.clear()
 prefs.dismissed=[];prefs.dismissedTopics=[]
 // Old versions only saved an array of card IDs. Never broaden one of those choices on upgrade.
 for(const id of Array.isArray(ids)?ids:[]){
  const x=idx.get(id)
  if(!x||x.venue||ignored(x))continue
  mutedKeys.add(programKey(x));mutedRows.push(x);prefs.dismissed.push(x.id)
 }
 for(const rule of Array.isArray(rules)?rules:[]){
  const theme=themeIndex.get(rule?.key)
  if(!theme||activeTopic(theme.key))continue
  const except=new Set((Array.isArray(rule.except)?rule.except:[]).filter(k=>theme.items.has(k)))
  let n=0
  for(const [k,x] of theme.items){
   if(except.has(k)||mutedKeys.has(k))continue
   mutedKeys.add(k);mutedReasons.set(k,theme.key);mutedRows.push(x);n++
  }
  if(n)prefs.dismissedTopics.push({key:theme.key,except:[...except]})
 }
}
function topicConflict(profile){
 const names=profile.interests.filter(activeTopic).map(k=>themeIndex.get(k).name)
 return names.length?oneLine(esc(names.join(', '))+' 주제는 ‘관심 없어요’에서 제외 중이에요. 다시 추천받으려면 내 정보에서 해당 주제를 해제하세요.','topicNote'):''
}

function ignoreControl(x,mode=''){
 if(!x||x.venue)return ''
 const off=ignored(x),label=off?'관심 없어요 해제':'관심 없어요'
 const detail=mode==='detail'
 const cls=detail?'ignoreText':'iconBtn ignoreIcon '+mode
 return `<button type="button" class="${cls}${off?' isOff':''}" data-act="${off?'restoreIgnore':'ignore'}" data-v="${esc(x.id)}" aria-label="${detail?'':esc(x.title)+' '}${label}" title="${label}">${ico(off?'returnItem':'dislike')}${detail?label:''}</button>`
}
function cardTools(x){
 if(view.tab==='ignored')return `<button type="button" class="returnOne" data-act="restoreIgnore" data-v="${esc(x.id)}" aria-label="${esc(x.title)} 관심 없어요 해제">해제</button>`
 return ignoreControl(x)+bookmark(x)
}
// One undo snapshot covers direct IDs, topic subscriptions and their per-item exceptions.
function syncIgnored(ids,msg,rules=prefs.dismissedTopics,allowUndo=true){
 const before=allowUndo?{ids:prefs.dismissed,rules:prefs.dismissedTopics}:null
 setMuted(ids,rules)
 persist()
 if(view.dialog){
  addEventListener('popstate',()=>toast(msg,before),{once:true})
  hide()
 }else{
  const left=document.querySelector('.rail')?.scrollLeft
  redraw()
  if(left&&document.querySelector('.rail'))document.querySelector('.rail').scrollLeft=left
  toast(msg,before)
 }
}
const themeCandidates=t=>[...t.items.values()].filter(x=>!ignored(x))
const themeCount=t=>[...t.items.keys()].filter(k=>mutedReasons.get(k)===t.key).length
function changeIgnore(id,exclude,only=false){
 const x=idx.get(id)
 if(!x||x.venue||ignored(x)===exclude)return
 const key=programKey(x),theme=themeOf(x),rule=theme&&activeTopic(theme.key)
 const direct=prefs.dismissed.filter(k=>programKey(idx.get(k))!==key)
 if(rule){
  // Restoring one item keeps its siblings hidden, even across a refresh.
  const rules=prefs.dismissedTopics.map(t=>t!==rule?t:{key:t.key,except:exclude?t.except.filter(k=>k!==key):[...t.except,key]})
  syncIgnored(direct,exclude?'추천에서 제외했어요':'이 혜택만 해제했어요',rules)
 }else if(!exclude){
  syncIgnored(direct,'‘관심 없어요’를 해제했어요')
 }else if(!only&&theme&&themeCandidates(theme).length>1){
  show('chooseScope',id,{fromDetail:view.dialog?.type==='detail'})
 }else{
  syncIgnored([id,...direct],'이 혜택만 제외했어요')
 }
}
function muteTopic(key){
 const t=themeIndex.get(key)
 if(!t||activeTopic(key))return
 const n=themeCandidates(t).length
 if(!n)return
 syncIgnored(prefs.dismissed,'같은 주제 '+nfmt(n)+'건을 제외했어요',[{key,except:[]},...prefs.dismissedTopics])
}
function unmuteTopic(key){
 if(!activeTopic(key))return
 syncIgnored(prefs.dismissed,'주제 제외를 해제했어요',prefs.dismissedTopics.filter(t=>t.key!==key))
}
// A passive field tag is searchable. Only a more specific topic can be excluded as a group.
const topicPool=[...themeIndex.values()].filter(t=>t.items.size)
const themeSearch=new Map(topicPool.map(t=>{
 const words=new Map()
 for(const [k,x] of t.items){
  const original=idx.get(k)
  for(const title of [original?.title,x.title])if(title)words.set(title,!!original?.gov||words.get(title)===true)
 }
 return [t.key,[...words].map(([title,gov])=>({title,gov,plain:norm(title)}))]
}))
const basicTitles=allGovCards.filter(x=>!themeOf(x)).map(x=>norm(x.title))
const freeGovCount=GOV.filter(r=>r[6]&4).length
function topicPicker(section='work',browse=false,q=''){
 const selected=Object.hasOwn(themeSections,section)?section:'all'
 return `<div class="inside themePicker">
 <h2>${browse?'어떤 혜택을 찾을까요?':'어떤 주제를 뺄까요?'}</h2>
 <p class="micro">${browse?'전국 '+nfmt(coverage.total)+'건 중 '+nfmt(coverage.specific)+'건을 '+nfmt(coverage.topics)+'개 세부 주제로 묶었어요. 나머지 '+nfmt(coverage.basic)+'건은 정부24 공식 분야로 볼 수 있어요.':'주제를 눌러 함께 제외될 혜택을 먼저 살펴보세요. 건수는 내 조건을 적용하기 전 전국 기준이에요.'}</p>
 <label class="findTheme">${ico('discover','s')}<input id="findTheme" type="search" maxlength="70" placeholder="주제나 혜택 이름 검색" aria-label="주제나 혜택 이름 검색" value="${esc(q)}" autocomplete="off"></label>
 <div id="topicChoices">${topicChoices(selected,browse,q)}</div>
 </div>`
}
function topicChoices(section,browse,query=''){
 const term=norm(query),searchMode=!!term,active=searchMode?'all':section
 const tally=t=>browse?govThemeCounts.get(t.key)||0:t.items.size>1&&!activeTopic(t.key)?themeCandidates(t).length:0
 const rows=[]
 for(const t of topicPool){
  if(active!=='all'&&t.section!==active)continue
  let hint=''
  if(term&&!norm(t.name).includes(term)){
   hint=themeSearch.get(t.key).find(v=>(!browse||v.gov)&&v.plain.includes(term))?.title
   if(!hint)continue
  }
  const n=tally(t)
  if(n)rows.push([t,n,hint])
 }
 if(searchMode)rows.sort(([,a,h1],[,b,h2])=>Number(!!h1)-Number(!!h2)||b-a)
 else if(browse||active==='all')rows.sort((a,b)=>b[1]-a[1])
 const options={all:'전체',...themeSections}
 const actions=rows.map(([t,count,hint])=>`<button class="themeOption" data-act="${browse?'chooseGovTopic':'topicPreview'}" data-v="${t.key}" aria-label="${esc(t.name)} ${nfmt(count)}건">${kitten(t.cat,'topicCat')}<span>${esc(t.name)}${hint?`<small class="hitTitle">${esc(hint)}</small>`:''}</span><b>${nfmt(count)}건</b>${ico('arrow','s')}</button>`)
 const basic=browse&&active==='all'&&coverage.basic&&(!term||norm('기본 분야로만 분류 공식 분야').includes(term)||basicTitles.some(s=>s.includes(term)))
 const more=basic?`<button class="themeFallback" data-act="chooseGovTopic" data-v="basicOnly">공식 분야만 있는 ${nfmt(coverage.basic)}건</button>`:`<span>${searchMode?'모든 분야에서 검색':'전국 기준'}</span>`
 return `${searchMode?'':`<div class="themeTabs">${Object.entries(options).map(([k,name])=>chip('topicSection',k,name,k===section)).join('')}</div>`}
 <div class="topicLegend" role="status"><b>${searchMode?'검색 결과':esc(options[section]||'전체')} · ${nfmt(rows.length)}개</b>${more}</div>
 ${actions.join('')||oneLine(browse?(basic?'세부 주제 대신 공식 분야에서 확인해 보세요.':'일치하는 주제가 없어요. 다른 이름으로 검색해 보세요.'):'추가할 주제가 없어요. 이미 제외한 주제나 단독 혜택은 여기서 빠져요.')}
 ${browse&&!searchMode&&active==='all'?oneLine('같은 사업은 한 번만 세요. 분류가 모호하면 공식 분야만 표시하고 한 건씩 제외할 수 있게 했어요.'):''}`
}
function topicTag(x,showField=false){
 const t=themeOf(x)
 const name=t?.name||(showField?x.field:'')
 if(!name)return ''
 return `<span class="autoName${t?'':' fallback'}">${esc(name)}</span>`
}
const pawKey=()=>`<div class="pawKey"><span>${ico('dislike')}관심 없어요</span><span>${ico('bookmark')}저장</span></div>`
function directoryCard([id,title,org,,field,dates,,excerpt,url,who]){
 const x=idx.get('g'+id),topic=themeOf(x)
 return `<article class="govCard">
 <div class="govMeta">${topicTag(x,true)}${ignored(x)?'<em>추천 제외</em>':''}${x.directoryOnly?'<em>검색 전용</em>':''}</div>
 <button data-act="detail" data-v="${esc(x.id)}" class="govOpen"><b>${esc(title)}</b><span>${esc(org)} · ${esc(who||field)}</span>
 ${view.govFree&&excerpt?`<span class="excerpt">${esc(excerpt).replace(/무\s*료/g,'<mark>무료</mark>')}</span>`:''}</button>
 <div class="govActions">${link(url,'정부24','govSource')}${cardTools(x)}</div></article>`
}
function directoryExtra(x){
 const more=themeOf(x)
 return [`<div class="inside"><div class="billboard">${tag(x.field,'v')} ${tag('검색 전용')}<h2>${esc(x.title)}</h2></div>
 ${topicTag(x)}
 <p class="detailNote">개인 맞춤 추천에 필요한 정보가 부족해 검색에서만 보여드려요. 신청 조건은 정부24에서 확인하세요.</p>
 ${x.desc?`<p class="explain">${esc(x.desc)}</p>`:''}
 <dl>${meta('대상 구분',x.rule)}${meta('신청 기간',x.raw||'기관 확인 필요')}${meta('담당 기관',x.org)}</dl>
 <p class="themeNote">${ico('info','s')}<span>${more?'사업명 등을 바탕으로 주제를 자동 분류했어요.':'세부 주제가 불분명해 공식 분야만 표시해요. 이 혜택은 개별로 제외할 수 있어요.'}</span></p>
 </div>`,bookmark(x,'bigMark')+link(x.url,'정부24에서 확인','btn')]
}
function scopeSheet(t,source=null){
 const items=themeCandidates(t)
 const n=items.length,previous=t.items.size-n
 const other=source?items.filter(x=>programKey(x)!==programKey(source)):items
 const row=x=>`<li><span>${esc(x.title)}</span><small>${esc(shortArea(x)||x.org||'전국')}</small></li>`
 const list=xs=>`<ul class="themeExamples">${xs.map(row).join('')}</ul>`
 const body=`<div class="inside scopeSheet">
 ${source?`<h2>어디까지 제외할까요?</h2>
 <div class="scopeSource">${kitten(catOf(source),'scopeKit')}<div><small>선택한 혜택</small><b>${esc(source.title)}</b></div></div>`:
 `<div class="scopeSource">${kitten(t.cat,'scopeKit')}<div><small>제외할 주제</small><h2>${esc(t.name)}</h2></div></div>`}
 <div class="scopeCount"><strong>${source?esc(t.name):'함께 제외할 혜택'}</strong><b>전국 ${nfmt(n)}건</b></div>
 <p class="micro">${source?'선택한 혜택과 아래 '+nfmt(other.length)+'건을 함께 뺄 수 있어요.':'지역이나 근무 조건을 바꿔도 추천에서 제외해요.'}${previous?' 이미 따로 제외한 '+nfmt(previous)+'건은 유지돼요.':''}</p>
 ${list(other.slice(0,3))}
 ${other.length>3?`<details class="themeDetails"><summary>나머지 ${nfmt(other.length-3)}건 보기 ${ico('down','s')}</summary>${list(other.slice(3))}</details>`:''}
 <p class="themeNote">${ico('info','s')}<span>전국 자료에서 자동으로 묶었어요. 검색 전용 사업도 포함될 수 있어요. 나중에 같은 주제로 들어오는 혜택도 제외되며, 내 정보에서 한 건씩 해제할 수 있어요.</span></p>
 </div>`
 const action=source?button('onlyThis','이 혜택만 제외',source.id,'btn white oneChoice')+button('muteTopic','비슷한 혜택도 제외',t.key,'btn themeChoice'):button('muteTopic','이 주제 '+nfmt(n)+'건 제외하기',t.key)
 return [body,action]
}
function ignoredView(){
 const all=mutedRows,total=all.length
 const head=subTitle('관심 없어요',total?button('askRestoreAll','전체 해제','','moreLink'):'')
 const add=button('topicPicker',ico('plusTheme','s')+'주제 추가','work','topicAdd')
 if(!total)return `<section class="ignoredView">${head}${empty('제외한 혜택이 없어요','추천 카드에서 ‘관심 없어요’를 누르거나,\n여기서 관심 없는 주제를 먼저 골라 보세요.',button('topicPicker',ico('plusTheme','s')+'주제 추가','work')+button('matches','맞춤 혜택 보기','','moreLink'),'discover')}</section>`
 const active=activeTopic(view.onlyTopic)
 const scope=active?'all':view.scope
 const rows=all.filter(x=>active?mutedReasons.get(programKey(x))===active.key:scope==='all'||x.tab===scope)
 const row=x=>{
  const t=themeIndex.get(mutedReasons.get(programKey(x)))
  const label=[t?t.name:x.gov?'정부24':x.walk?'반려동물 나들이':groups[x.tab],shortArea(x)].filter(Boolean).join(' · ')
  return miniCard(x,label,x.gov?x.org:x.tab==='cult'?span(x):x.sub)
 }
 const summary=prefs.dismissedTopics.map(rule=>{
  const t=themeIndex.get(rule.key), selected=t.key===active?.key
  return `<div class="topicRule${selected?' chosen':''}"><button class="ruleName" data-act="filterMuted" data-v="${t.key}" aria-pressed="${selected}">
   ${kitten(t.cat,'topicCat')}<span><b>${esc(t.name)} · ${nfmt(themeCount(t))}건</b><small>${selected?'전체 목록으로 돌아가기':'제외한 혜택 보기'}${rule.except.length?' · 예외 '+nfmt(rule.except.length)+'건':''}</small></span>${ico(selected?'down':'arrow','s')}</button>
   <button type="button" class="ruleOff" data-act="unmuteTopic" data-v="${t.key}" aria-label="${esc(t.name)} 주제 해제">주제 해제</button></div>`
 }).join('')
 return `<section class="ignoredView">${head}
 <div class="ignoredGuide">${kitten(4,'myKit')}<div><b>추천에서 제외한 혜택 <em>${nfmt(total)}건</em></b>
 <p>해제하면 조건에 맞을 때 다시 추천해요.<br>저장함과 마감 알림은 그대로예요.</p></div></div>
 <div class="ruleHead"><h2>제외한 주제${summary?' <em>'+prefs.dismissedTopics.length+'</em>':''}</h2>${add}</div>
 ${summary?`<div class="ruleGrid">${summary}</div>${oneLine('주제를 해제해도 따로 제외한 혜택은 그대로예요.')}`:oneLine('같은 주제의 혜택을 한 번에 제외할 수 있어요.')}
 ${tabs(groups,active?'':scope,'ignoreGroup')}
 ${rows.length?`<div class="resultHead"><b>${active?esc(themeIndex.get(active.key).name):groups[scope]} ${nfmt(rows.length)}건</b>${active?button('ignoreGroup','전체 보기','all','moreLink'):'<small>'+(summary?'한 건씩 해제 가능':'최근에 제외한 순')+'</small>'}</div>
 <div class="benGrid">${rows.slice(0,view.limit).map(row).join('')}</div>${moreButton(rows.length)}`:
 empty('이 분야에서 제외한 혜택이 없어요','다른 분야의 혜택도 확인해 보세요.',button('ignoreGroup','전체 보기','all'),'discover')}
 </section>`
}

function readExtra(p){
 setMuted(p?.dismissed,p?.dismissedTopics)
 const towns={}
 for(const a of prefs.area)if(NDATA.towns[a].includes(p?.towns?.[a]))towns[a]=p.towns[a]
 prefs.towns=towns;prefs.profile=cleanProfile(p?.profile)
 prefs.watch=Array.isArray(p?.watch)?p.watch.filter(k=>dueOf(idx.get(k))):[]
 prefs.seen=/^\d{4}-\d\d-\d\d$/.test(p?.seen)&&p.seen<=SNAP?p.seen:null
 prefs.explicit=p?.explicit===true
}
const dueOf=x=>x?.tab==='cult'?x.end:x?.due||''
const newDraft=()=>({area:[...prefs.area],towns:{...prefs.towns},car:prefs.car,profile:{...prefs.profile}})
const subTitle=(s,side='',back=true)=>`<div class="subHead"><h1>${back?iconButton('back','left','뒤로 가기'):''}${s}</h1>${side}</div>`
const oneLine=(txt,cls='')=>`<p class="micro ${cls}">${txt}</p>`
function regionEditor(withCar){
 const list=draft.area
 return `<div class="inside editPanel"><h3>관심 지역 <em>${list.length}/2</em></h3>${oneLine('두 곳까지 고를 수 있어요. 선택하지 않으면 전국을 보여드려요.')}
 <div class="tiles">${['전국',...CATALOG.regions].map(a=>chip('area',a,a,a==='전국'?!list.length:list.includes(a))).join('')}</div>
 ${list.map(a=>`<label class="vSelect">${a} 시·군·구 <select data-town="${a}" aria-label="${a} 시·군·구">${selectOpts(pickList(['',...NDATA.towns[a]],'전체'),draft.towns[a]||'')}</select></label>`).join('')}
 ${withCar?`<div class="divider"></div><h3>내 차 종류</h3><div class="vehicles">${Object.entries(VEH).map(([v,s])=>chip('vehicle',v,s,draft.car===v)).join('')}</div>`:''}</div>`
}
function editExtras(page){
 if(page==='income')return incomeEditor()
 if(page==='work')return workEditor()
 const ks=page==='base'?['age','sex']:['house','marriage','kids','pet']
 return `<div class="inside editPanel">${oneLine(page==='base'?'나이대가 신청 연령과 겹치는 사업을 찾고, 성별 조건이 있는 사업에만 성별을 적용해요.':'가족과 주거 정보는 관련 주제를 먼저 보여주는 데만 써요. 자녀의 정확한 나이나 소득은 묻지 않아요.')}
 ${ks.map(editField).join('')}
 ${oneLine('모두 선택 사항이에요. 선택 안 함으로 바꾸면 그 조건을 사용하지 않아요.')}</div>`
}


function profileHints(){
 const {age,sex,job,kids,pet,marriage,house}=prefs.profile
 let wanted=0
 if(job)wanted|=({'구직 중':1,'자영업':4,'학생':32768})[job]||0
 if(marriage==='신혼·결혼 예정')wanted|=8
 if(kids&&kids!=='없음')wanted|=32|(kids!=='1명'?64:0)
 if(pet&&pet!=='없음')wanted|=256
 if(house)wanted|=house==='자가'?65536:/전세|월세/.test(house)?128:0
 return wanted
}
function govFit(g,local=true){
 const [lo,hi]=sizes[prefs.profile.age]||[0,120]
 return workFit(g)&&(!local||localOK(g))&&(!g.sex||!prefs.profile.sex||prefs.profile.sex===g.sex)&&lo<=g.hi&&hi>=g.lo
}
function ageLabel(g){return g.lo&&g.hi<120?'만 '+g.lo+'~'+g.hi+'세':g.lo?'만 '+g.lo+'세 이상':g.hi<120?'만 '+g.hi+'세 이하':''}
const topics=['취업','직장인','자영업','결혼','1인 가구','양육','다자녀','임차','반려동물','청년','중장년','노년','여성','남성','자동차','학업','자가','여가','에너지']
function govWhy(g){
 const wanted=profileHints(), a=ageLabel(g), [lo,hi]=sizes[prefs.profile.age]||[0,120]
 const tags=[shortArea(g)]
 if(!govFit(g))return tags
 if(workReason(g))tags.push(workReason(g))
 const income=incomeLabel(g)
 if(income&&(g.income.cap||g.income.groups.length||view.limitGov==='income'||prefs.profile.band)&&!tags.includes(income))tags.push(income)
 if(g.sex)tags.push(g.sex+' 분류')
 if(a)tags.push(a+(prefs.profile.age&&(g.lo>lo||g.hi<hi)?' · 나이 확인':''))
 for(const [i,t]of topics.entries())if((wanted&g.mask)&(1<<i))tags.push(t+' 관련')
 return tags
}
function scorePolicy(g,w){
 let n=g.district&&prefs.towns[g.area]===g.district?24:g.area!=='전국'&&prefs.area.length?6:0
 const work=workRank(g)
 if(work)return work+Math.min(n,12)
 if(g.mask&w)n+=23
 if(g.headline&w)n+=24
 if(/미취업|구직자|구직청년/.test(g.title)&&['직장인','자영업'].includes(prefs.profile.job))n-=35
 if(g.sex&&prefs.profile.sex)n+=8
 if(prefs.profile.age&&ageLabel(g))n+=5
 if(g.flags&4)n+=5
 if(g.mask&524288)n-=40
 if(g.mask&~w&(8+32+64+128+256+32768))n-=8
 if(/보훈|수급자|임산부|장애|암환자|유공|공무원|저소득|장애인|북한|다문화|희귀|기초생활|의사상자|군인|입영/.test(g.title))n-=16
 if(g.due&&dayTo(g.due)<=7)n+=3
 if(/출산급여|임신|임부|산모|임신부|임산부|의료비|긴급복지|농업|농촌|귀어|어촌|자립준비|국가유공|미혼모|한부모|장해|치매|재해|항공|광부|어선|보호종료|체불|재난|재외|국적취득|사망|범죄|산재|재해|시설수급|건설노동/.test(g.title))n-=32
 if(prefs.profile.pet==='고양이'&&/반려견/.test(g.title)&&!/반려묘/.test(g.title))n-=45
 return n
}
function baseGov(g){
 return !ignored(g)&&govFit(g)&&(!g.due||g.due>=SNAP)&&!(Number(g.title.match(/(20\d\d)년/)?.[1]||SNAP.slice(0,4))<Number(SNAP.slice(0,4))&&!g.due)
}
function matchedGov(pool=govItems,review=false){
 const w=profileHints()
 return pool.filter(g=>baseGov(g)&&Boolean(apartFor(g))===review)
   .map(g=>[g,scorePolicy(g,w)]).sort((a,b)=>b[1]-a[1]).map(([g])=>g)
}
const workItems=govItems.filter(g=>g.work&&!g.work.searchOnly)
function personalized(pool=matchedGov(workItems)){
 const {pet,kids,job,house,marriage,age}=prefs.profile
 const ids=[], autos=sponsored(cars).filter(e=>!ignored(e)&&localOK(e)&&!e.ended).sort(byRank)
 const special=autos.find(x=>x.category==='통행'&&x.types.length<5)||autos.find(x=>x.category==='통행')
 if(pet&&pet!=='없음')ids.push('lvet',living.find(e=>e.area!=='전국'&&e.nabi==='pet'&&localOK(e)&&e.id!=='lcare'&&!ignored(e)&&!apartFor(e))?.id,'lcare')
 if(kids&&kids!=='없음'&&kids!=='1명')ids.push(...autos.filter(e=>e.family).map(e=>e.id))
 if(marriage==='신혼·결혼 예정')ids.push('lcouple')
 if(/전세|월세/.test(house))ids.push('l161300000103')
 if(prefs.car!=='regular'&&prefs.car!=='all')ids.push(special?.id||autos[0]?.id)
 const p=prefs.profile,selected=workList(pool)
 const extra=selected.find(g=>!g.work.general&&workRank(g)>=78)
 if(extra)ids.unshift(extra.id)
 if(p.employer==='중소기업'&&p.headcount&&p.headcount!=='300인 이상')ids.push(living[12].id)
 const valid=new Set(selected.map(x=>x.id.slice(1)))
 for(const i of [2,3,13]){
  const item=living[i]
  if(valid.has(item.id.slice(1))&&(i!==13||age))ids.push(item.id)
 }
 if(job==='학생')ids.push('lmooc')
 if(prefs.area.some(a=>prefs.towns[a]))ids.unshift(living.find(x=>x.district&&localOK(x)&&x.district===prefs.towns[x.area]&&!x.nabi&&!ignored(x)&&!apartFor(x))?.id)
 ids.push(special?.id,'lgreen',autos.find(x=>x.area!=='전국')?.id,living[0].id,living[1].id,'lmooc')
 return [...new Set(ids)].map(k=>idx.get(k)).filter(x=>x&&!ignored(x)&&localOK(x)&&!apartFor(x)&&!x.unverified&&!x.ended&&(!x.due||x.due>=SNAP))
}
function curatedWhy(x){
 const p=prefs.profile
 if(ignored(x)||apartFor(x)||!localOK(x)||x.tab==='auto'&&!carFit(x))return ''
 if(x.gov)return [workReason(x)||shortArea(x),x.income?.cap&&incomeLabel(x)].filter(Boolean).join(' · ')
 if(x===living[12])return '중소기업 · 300인 미만'
 if(x.nabi==='pet'&&p.pet&&p.pet!=='없음')return '반려동물 관련'
 if(x.family&&p.kids&&!['없음','1명'].includes(p.kids))return '자녀 '+p.kids+' · 나이 확인'
 if(x.id==='lcouple'&&p.marriage==='신혼·결혼 예정')return '신혼·결혼 예정'
 if(x.nabi==='home'&&['전세','월세'].includes(p.house))return p.house+' 관련'
 if(x.tab==='auto'&&prefs.car!=='all'&&x.types.length<5)return VEH[prefs.car]
 if(x.district&&prefs.towns[x.area]===x.district)return x.district+' 혜택'
 if([living[2],living[3],living[13]].includes(x))return workReason(idx.get('g'+x.id.slice(1)))
 if(x.id==='lmooc'&&p.job==='학생')return '학생 · 온라인 강의'
 return ''
}
function miniCard(x,label='',note='',kind='',extra=''){
 const intro=note||x.sub||(x.tab==='cult'?shortArea(x)+' · '+span(x):'')
 return `<article class="benefit compactItem"><button class="openItem" data-act="detail" data-v="${x.id}">
 ${x.tab==='cult'?`<span class="thumb">${image(x)}</span>`:x.venue?avatar(x.lib?'book':'parking'):kitten(catOf(x),'miniGuide')}
 <span class="word">${label?`<small class="flagLine ${kind}">${esc(label)}</small>`:''}<b>${esc(x.title)}</b><span>${esc(intro)}</span>${extra}</span></button>${cardTools(x)}</article>`
}

function matchView(){
 const cand=matchedGov(),items=personalized(cand),p=prefs.profile
 const tags=[localName(),VEH[prefs.car],p.age,p.sex,p.job,...workFields.map(k=>p[k]),p.interests.length&&'추가 관심 '+p.interests.length+'개',p.house,p.marriage,p.kids&&'자녀 '+p.kids,p.pet&&'반려동물 '+p.pet].filter(Boolean)
 const which=view.matchKind||'rec',special=which==='gov'
 const types={all:'전체',work:'근로 지원',income:'소득 조건',local:'지역 사업',age:'나이 조건',sex:'성별 조건',free:'무료 언급'}
 const chosen=view.limitGov||'all'
 const review=special&&chosen==='aside'
 const byCap=(a,b)=>Number(!!b.income?.cap)-Number(!!a.income?.cap)
 const aside=p.band||p.hiddenGroups.length?matchedGov(govItems,true).sort(byCap):[]
 const offer=review?aside:chosen==='income'?cand.filter(x=>x.income).sort(byCap):chosen==='work'?workList(cand):cand.filter(g=>chosen==='all'||(chosen==='age'?!!ageLabel(g):chosen==='sex'?!!g.sex:chosen==='local'?g.area!=='전국':g.flags&4))
 const shown=items.slice(0,view.expanded?items.length:5)
 const visibleIds=new Set(shown.map(x=>x.id.slice(1)))
 const list=special?offer:cand.filter(g=>!visibleIds.has(g.id.slice(1))).slice(0,3)
 return `${subTitle('나의 맞춤 혜택',button('tab','내 정보','profile','moreLink'))}
 <div class="myTags">${tags.map(t=>tag(t,'v')).join('')}</div>
 ${incomeTools(aside.length,review)}
 ${tabs({rec:'나비 추천',gov:'정부24 맞춤 후보'},which,'matchKind')}
 ${special?'':`${oneLine('지역과 차량을 기준으로 골랐어요. 일과 생활 정보에 따라 추천 순서가 달라져요.')}
 <div class="matchTip">${button('ignoredList',ico('dislike')+'관심 없어요'+(mutedKeys.size?' '+nfmt(mutedKeys.size)+'건':''),'','moreLink')}<span>주제별로 제외할 수 있어요.</span>${pawKey()}</div>
 <div class="benGrid">${shown.map(x=>miniCard(x,curatedWhy(x)||shortArea(x))).join('')||oneLine('지금 추천할 혜택이 없어요. 아래에서 정부24 후보를 확인해 보세요.')}</div>
 ${items.length>5?button('expandFit',view.expanded?'접기':'나비 추천 '+items.length+'건 모두 보기','','expandFit'):''}
 <div class="sectionHead extraHead"><h2>정부24 맞춤 후보</h2>${button('matchKind','전체 보기','gov','moreLink')}</div>`}
 ${special?`<div class="chips toggles matchedTypes">${Object.entries(types).map(([k,t])=>chip('limitGov',k,t,chosen===k)).join('')}</div>
 ${chosen==='work'?workLink():''}
 <div class="resultHead"><b>${review?'숨긴 혜택':'후보'} ${nfmt(list.length)}건</b>${button('gov','정부24 전체 검색','','moreLink')}</div>`:''}
 ${oneLine(review?'연봉 구간이나 복지 대상 설정으로 숨긴 정부24 후보예요. 연봉·복지 설정에서 다시 추천에 넣을 수 있어요.':chosen==='income'&&special?'개인 연소득 기준이 있는 사업부터 보여드려요. 연봉 구간이 일부만 겹치거나 가구 소득을 따로 보는 사업도 포함해요.':chosen==='work'&&special?'선택한 일과 근무 조건, 관심 분야를 반영했어요. 근속 기간이나 소득 등은 원문에서 확인하세요.':chosen==='free'&&special?'이름이나 지원 내용에 무료가 언급된 사업이에요. 일부 비용은 본인이 부담할 수 있어요.':'기관 지역과 연령·성별 분류를 비교했어요. 나이대가 일부만 겹쳐도 표시해요. 소득과 실제 자격은 원문을 확인하세요.')}
 <div class="benGrid">${list.slice(0,view.limit).map(x=>miniCard(x,review?incomeLabel(x):govWhy(x).join(' · '),x.org+' · '+x.field,review?'ends':'')).join('')}</div>
 ${special?moreButton(list.length):''}${list.length?'':review?incomeEmpty(review):(special&&chosen==='work'&&!p.job&&!p.interests.length?empty('어떤 일을 하고 있나요?','직장인만 골라도 일반 근로자 혜택을 볼 수 있어요.',button('edit','일과 학업 선택','work'),'suitcase'):empty('조건이 맞는 사업이 없어요','다른 조건으로 찾아보세요.',button('gov','정부24 전체 검색'),'discover'))}`
}
function moreButton(n){return view.limit<n?button('more','더 보기 · '+nfmt(n-view.limit)+'건 남음','','btn white stretch addMore'):''}
function prefRow(act,v,icon,t,text){
 return `<button class="prefRow" data-act="${act}" data-v="${v}">${avatar(icon)}<span><b>${t}</b><small>${esc(text)}</small></span>${ico('arrow','s')}</button>`
}
function profileView(){
 const p=prefs.profile,n=Object.keys(fields).filter(k=>p[k]).length+p.interests.length+Number(!!p.band)+p.hiddenGroups.length,i=currentCat()
 const summary=ks=>ks.map(k=>p[k]).filter(Boolean).join(' · ')
 return `<section class="profileView">
 ${subTitle('내 정보',button('clearProfile','정보 초기화','','moreLink'),false)}
 <button class="personalHead" data-act="matches"><span><small>${prefs.explicit?'나의 맞춤 추천':'기본 설정으로 둘러보는 중'}</small><b>${esc(localName())} · ${esc(VEH[prefs.car])}</b><strong>맞춤 혜택 보기 ${ico('arrow','s')}</strong></span>${kitten(i,'myKit')}</button>
 <div class="profileLayout"><section><h2>기본 정보</h2>
 ${prefRow('prefs','','pin','지역과 차종',localName()+' · '+VEH[prefs.car])}
 <h2>선택 정보 <small>${n?n+'개 선택':'선택 사항'}</small></h2>
 ${prefRow('edit','base','user','나이대 · 성별',summary(['age','sex'])||'나이와 성별 조건이 있는 사업을 찾아요')}
 ${prefRow('edit','work','suitcase','일과 학업 · 근무 조건',workSummary(p).join(' · ')||'일하는 방식에 맞는 지원을 찾아요')}
 ${prefRow('edit','income','coin','연봉 · 복지 혜택',incomeSummary(p)||'연봉 구간과 추천에서 숨길 혜택을 정해요')}
 ${prefRow('edit','family','heart','주거 · 가족 · 반려동물',[summary(['house','marriage']),p.kids&&'자녀 '+p.kids,p.pet&&'반려동물 '+p.pet].filter(Boolean).join(' · ')||'우리 집에 필요한 혜택을 먼저 봐요')}
 </section><section><h2>나의 나비</h2>
 ${prefRow('pick','','sparkle','안내 고양이',prefs.cycle?'매일 바꾸기 · 오늘은 '+friends[i][0]:friends[i].join(' · '))}
 ${prefRow('ignoredList','','dislike','관심 없어요',mutedKeys.size?'추천에서 제외한 혜택 '+nfmt(mutedKeys.size)+'건':'혜택과 주제별로 추천을 관리해요')}
 ${prefRow('goFeature','alerts','alert','마감 알림',prefs.watch.length?'알림 설정 '+prefs.watch.length+'건':'마감 3일 전부터 홈에 알려드려요')}
 ${prefRow('about','','info','자료 출처와 이용 안내','정부24 '+fmt(govDate,true))}
 <p class="explain">입력한 정보는 ${storagePlace}에만 저장해요. ${nativeNabi?'로그아웃해도 기기에 남으니 함께 쓰는 기기에는 개인 정보를 입력하지 마세요. ':''} 관심 지역과 차종은 기본값을 바꿀 수 있고, 다른 정보는 건너뛰어도 돼요. 추천은 신청 자격을 보장하지 않아요.</p></section></div></section>`
}


function getNews(start,local=false){
 const out=new Map()
 for(const [d,k,field,old]of NDATA.changes){
  const x=idx.get(k)
  if(!x||d<=start||ignored(x)||apartFor(x)||x.gov&&!workFit(x)||local&&!localOK(x)||x.due&&dayTo(x.due)<0)continue
  const f=out.get(k)
  if(f?.field==='신규')continue
  out.set(k,{x,d,field,old})
 }
 return Array.from(out.values()).sort((a,b)=>b.d.localeCompare(a.d)||Number(localOK(b.x))-Number(localOK(a.x)))
}
const alertsBase=()=>[...govItems,...living,...active].filter(x=>dueOf(x)&&dayTo(dueOf(x))>=0).sort((a,b)=>dueOf(a).localeCompare(dueOf(b))||Number(localOK(b))-Number(localOK(a)))
function dueSoon(opts={}){
 return alertsBase().filter(x=>(opts.onlyWatch?prefs.watch.includes(x.id):!ignored(x)&&!apartFor(x)&&(!x.gov||workFit(x))&&dayTo(dueOf(x))<=(opts.range||3)&&(opts.all||localOK(x))&&(!opts.cat||(opts.cat==='events'?x.tab==='cult':x.tab!=='cult'))))
}
const featureMap=[['news','sparkle','새 소식'],['due','clock','마감 임박'],['outing','calendar','이번 주말'],['atlas','map','동네 지도']]
function launchers(){
 const near=dueSoon({onlyWatch:true}).filter(x=>dayTo(dueOf(x))<=3),news=getNews(startVisit).length
 return `<section class="newBar" aria-label="나비의 생활 안내">${featureMap.map(([k,i,t])=>`<button data-act="goFeature" data-v="${k}"><span class="softIcon ${k}">${ico(i)}${k==='news'&&news?'<i></i>':''}</span>${t}</button>`).join('')}</section>
 ${near.length?button('goFeature',ico('alert','s')+'<span>'+esc(near[0].title)+'</span><b>'+untilText(dueOf(near[0]))+(near.length>1?' 외 '+(near.length-1)+'건':'')+'</b>'+ico('arrow','s'),'alerts','watchHome'):''}`
}
function announce(title,k,n,prefix=''){
 return `<div class="sectionHead extraHead"><h2>${prefix}${title} <em>${nfmt(n)}</em></h2>${k?button('goFeature','전체 보기',k,'moreLink'):''}</div>`
}
function newsView(){
 const code=view.period, start=code==='last'?startVisit:shiftDay(SNAP,code==='today'?-1:-7)
 const set=getNews(start,view.byArea)
 const rows=set.filter(e=>!view.newsType||(view.newsType==='new')===(e.field==='신규'))
 const n=set.filter(x=>x.field==='신규').length
 const line=code==='last'?(previously?fmt(previously,true)+'에 본 자료 이후의 소식이에요.':'오늘 수집한 소식이에요.'):code==='today'?fmt(SNAP,true)+'에 수집한 소식이에요.':fmt(shiftDay(SNAP,-6))+'부터 '+fmt(SNAP)+'까지 수집한 소식이에요.'
 return `${subTitle('나비의 새 소식',kitten(4,'headKit'))}
 ${tabs({last:'지난 방문 이후',today:'오늘',week:'최근 7일'},code,'period')}
 <div class="newsCard"><span>${line}</span><b>새로 발견 <em>${n}건</em> <i></i> 내용 변경 <em>${set.length-n}건</em></b></div>
 <div class="chips toggles">${chip('newsType','','전체',!view.newsType)}${chip('newsType','new','신규',view.newsType==='new')}${chip('newsType','edit','변경',view.newsType==='edit')}${prefs.area.length?chip('byArea','',ico('pin','tiny')+' 내 지역',view.byArea):''}</div>
 ${view.byArea?oneLine(esc(localName())+' 및 전국 공통 소식만 보고 있어요.'):''}
 <div class="benGrid">${rows.slice(0,view.limit).map(({x,d,field,old})=>{
 const newItem=field==='신규',title=newItem?'신규':field+' 변경',date=x.gov?x.org:shortArea(x)+' · '+span(x)
 const nextVal=({'신청 기간':x.raw,'사업명':x.title,'지원 안내':x.desc,'담당 기관':x.org,'지원 대상':x.rule,'행사 기간':x.tab==='cult'?span(x,true):''})[field]
 return miniCard(x,fmt(d)+' · '+title,date,newItem?'':'changed',!newItem?`<small class="delta">이전 · ${esc(old||'미표시')}<br>현재 · ${esc(nextVal||'미표시')}</small>`:'')
 }).join('')}</div>
 ${moreButton(rows.length)}
 ${rows.length?'':empty('조건에 맞는 새 소식이 없어요','다른 기간이나 지역을 선택해 보세요.',button('showWeek','최근 7일 전국 보기'),'sparkle')}
 ${oneLine('신규는 수집 목록에서 처음 확인한 날을 뜻해요. 공고일과 다를 수 있어요. 정부24 개인·가구 사업과 무료 행사 목록을 비교했어요.')}
 ${button('nabi','주제별 혜택 보기 '+ico('arrow','s'),'','btn white stretch addMore')}`
}
function dueView(){
 const watching=view.tab==='alerts', rows=dueSoon({onlyWatch:watching,range:view.period==='week'?7:3,all:!view.byArea,cat:view.dueType})
 return `${subTitle(watching?'나의 마감 알림':'마감 임박',button('goFeature',watching?'마감 임박':ico('alert','s')+' 알림 '+prefs.watch.length+'건',watching?'due':'alerts','moreLink'))}
 ${watching?oneLine('알림을 켠 항목은 마감 3일 전부터 당일까지 혜택 홈에 표시해요. 앱 밖에서도 받으려면 상세에서 캘린더에 알림을 추가해 주세요.'):`
 ${tabs({soon:'3일 이내',week:'7일 이내'},view.period,'period')}
 <div class="chips toggles">${chip('dueType','','전체',!view.dueType)}${chip('dueType','apply','신청 마감',view.dueType==='apply')}${chip('dueType','events','행사 종료',view.dueType==='events')}${prefs.area.length?chip('byArea','',ico('pin','tiny')+' 내 지역',view.byArea):''}</div>
 ${oneLine((view.byArea?esc(localName())+' · 전국 공통':'전국')+' · '+fmt(SNAP,true)+' 기준이에요. 마감 시각과 예산 소진 여부는 기관에서 확인하세요.')}`}
 <div class="resultHead"><b>${rows.length}건</b><small>가까운 날짜순</small></div>
 <div class="benGrid">${rows.slice(0,view.limit).map(x=>miniCard(x,untilText(dueOf(x))+' · '+fmt(dueOf(x))+' '+(x.tab==='cult'?'행사 종료':x.id==='lcare'?'운영 종료':'신청 마감'),x.gov?x.org:shortArea(x)+(x.place?' · '+x.place:''),'ends')).join('')}</div>
 ${moreButton(rows.length)}
 ${rows.length?'':empty(watching?'설정한 알림이 없어요':'마감이 가까운 항목이 없어요',watching?'항목을 열고 마감 알림을 켜 보세요.':'다른 기간이나 지역으로 살펴보세요.',watching?button('goFeature','마감 임박 보기','due'):button('showWeek','전국 7일 이내 보기'),'clock')}`
}
function watchBlock(x){
 const d=dueOf(x);if(!d||dayTo(d)<0)return ''
 const on=prefs.watch.includes(x.id),type=x.tab==='cult'?'행사 종료':x.id==='lcare'?'운영 종료':'신청 마감'
 return `<section class="watchBlock"><button role="switch" aria-checked="${on}" data-act="watch" data-v="${x.id}">${ico('alert')}<span><b>마감 알림</b><small>${fmt(d)} ${type} · ${untilText(d)}</small></span><i></i></button>
 ${on?`<p>마감 3일 전부터 혜택 홈에 표시해요. ${nativeNabi?'캘린더에서 일정을 저장할 때 알림 시간도 설정하세요.':'휴대폰 알림은 아래 파일을 캘린더에 등록한 뒤 알림 설정을 확인하세요.'}</p>${button('dueIcs',ico('calendar','s')+(nativeNabi?' 캘린더에 추가':' 캘린더 알림 파일 저장'),x.id,'dueFile')}`:''}</section>`
}
function alarmFile(x){
 const d=dueOf(x)
 const day=offset=>new Date(byDay(d).getTime()+86400000*offset).toISOString().slice(0,10).replaceAll('-','')
 const what=x.tab==='cult'?'행사 종료':x.id==='lcare'?'운영 종료':'신청 마감'
 const summary=what+' · '+x.title.replace(/[\r\n]/g,' ').replace(/([,;\\])/g,'\\$1')
 const main=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Whistle//Nabi//KO','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:whistle-due-'+x.id+'-'+day(0)+'@nabi.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+day(0),'DTEND;VALUE=DATE:'+day(1),'SUMMARY:'+summary,'URL:'+(x.tab==='cult'?detailUrl(x)[1]:x.url||x.link)]
 for(const diff of dayTo(d)>=3?[-3,0]:[0])main.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER;VALUE=DATE-TIME:'+day(diff)+'T000000Z','DESCRIPTION:'+summary,'END:VALARM')
 return main.concat('END:VEVENT','END:VCALENDAR','').map(t=>{let line='',len=0;for(const ch of t){const n=new TextEncoder().encode(ch).length;if(len+n>73){line+='\r\n ';len=1}line+=ch;len+=n}return line}).join('\r\n')
}
function downloadAlarm(x){
 if(nativeNabi){sendToCalendar(dueOf(x),(x.tab==='cult'?'행사 종료':x.id==='lcare'?'운영 종료':'신청 마감')+' · '+x.title,x.place||'');return}
 const a=document.createElement('a')
 const url=URL.createObjectURL(new Blob([alarmFile(x)],{type:'text/calendar;charset=utf-8'}))
 a.href=url;a.download='nabi-'+x.id+'.ics';modal.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),3500);toast('저장한 파일을 캘린더에서 열어 주세요.')
}


function moreDetail(x){
 if(x.directoryOnly)return directoryExtra(x)
 const mapHref='https://map.naver.com/p/search/'+encodeURIComponent(x.venue?x.address+' '+x.title:shortArea(x)+' '+x.title)
 const guide=g=>`<div class="guideLine">${kitten(x.guide,'guideAvatar')}<span><b>${friends[x.guide][0]} · ${friends[x.guide][1]}</b><small>${esc(g)}</small></span></div>`
 if(x.gov){
 const why=govWhy(x)
 return [`<div class="inside"><div class="billboard">${tag(x.field,'v')} ${tag('정부24')} ${topicTag(x)}<h2>${esc(x.title)}</h2></div>
 ${guide(apartFor(x)?'연봉·복지 설정에 따라 추천에서 숨긴 혜택이에요. 신청 자격은 기관에서 확인하세요.':x.work&&!workFit(x)?'내 근무 조건이나 관심 분야에 포함되지 않은 사업이에요. 지원 대상은 원문을 확인해 주세요.':govFit(x)?why.join(' · ')+' 기준으로 비교했어요. 실제 신청 자격은 기관에서 확인하세요.':'입력한 조건과 다른 항목이 있어요. 원문에서 상세 요건을 확인하세요.')}
 ${incomeDetail(x)}${watchBlock(x)}<p class="detailNote">${esc(x.desc)}</p>
 <dl>${meta('지원 대상',x.rule||'정부24에서 확인해 주세요.') }${meta('신청 기간',x.raw||'별도 확인') }${meta('연령 분류',ageLabel(x))}${meta('성별 분류',x.sex)}${meta('담당 기관',x.org)}</dl>
 <p class="explain">대상과 지원 내용은 원문 일부를 요약해서 보여드려요. 분류 코드와 실제 대상은 다를 수 있어요. 소득과 가구 구성, 거주 기간은 별도 확인이 필요해요.</p>
 <div class="sourceArea">${link(x.url,'정부24 사업 안내','textlink')}<small>수집 자료 기준 ${fmt(govDate,true)}</small></div></div>`,bookmark(x,'bigMark')+link(x.url,'사업 내용 확인','btn')]
 }
 const k=x.walk?'반려동물 나들이':x.lib?x.kind:'무료 공영주차장'
 const desc=x.walk?x.rule:x.lib?'방문일의 휴관 공지, 대출 조건과 프로그램별 이용료를 확인하세요.':'공공데이터에 요금이 무료로 표시된 시설이에요. 운영일, 이용 대상, 시간 제한과 현장 요금표를 먼저 확인하세요.'
 return [`<div class="inside"><div class="billboard">${tag(k,'v')} ${tag(shortArea(x))}<h2>${esc(x.title)}</h2></div>${guide(desc)}
 <dl>${meta('위치',x.address||x.place)}${x.walk?meta('안내 기관',x.org):meta(x.lib?'휴관일':'운영 요일',x.days?.replaceAll('+',', '))+meta('평일',x.wday)+meta('토요일',x.sat)+meta('공휴일',x.sun)+(!x.lib?meta('주차 구획',x.kind?x.kind+'면':'')+meta('관리 번호',x.no):'')+meta('자료 기준',x.asof)}</dl>
 ${x.venue?'<p class="explain">이용 가능 여부와 잔여 공간은 실시간으로 제공하지 않아요. 주소와 위치는 자료 기준일 이후 달라졌을 수 있어요.</p>':''}
 <div class="sourceArea">${link(x.url,x.walk?x.org+' 안내':x.lib?'전국도서관표준데이터':'전국주차장정보표준데이터','textlink')}</div></div>`,
 bookmark(x,'bigMark')+link(mapHref,'네이버 지도에서 보기','btn','map')]
}
const companionTypes={all:'전체',family:'가족',date:'연인',pet:'반려동물'}
function companionDefault(){
 const {pet,kids}=prefs.profile
 return pet&&pet!=='없음'&&pet!=='고양이'&&walkList.some(x=>!ignored(x)&&localOK(x))?'pet':kids&&kids!=='없음'?'family':'all'
}
function outingRows(kind,when){
 if(kind==='pet')return walkList.filter(x=>!ignored(x))
 let a=when==='sun'?SUN:SAT,b=when==='sat'?SAT:SUN
 const base=active.filter(e=>!ignored(e)&&overlap(e,a,b)&&(!e.time||!((when==='sat'&&/토요일\s*휴[관무]/.test(e.time))||(when==='sun'&&/일요일\s*휴[관무]/.test(e.time)))))
 const text=e=>e.place+' '+e.title
 return base.filter(e=>kind==='all'||(kind==='family'?!/성인만|청소년 관람불가|1[589]세 이상/.test(e.age||'')&&(/박물관|과학|어린이|아이들|육아|가족|동화|캐릭터|체험|역사/.test(text(e))||e.kind==='축제'):e.kind==='축제'||/미술|갤러리|사진|아트|콘서트|재즈|영화|오케스트라|빛/.test(text(e))))
}
function outingView(){
 const {comp,dayPick,byArea}=view,pet=comp==='pet'
 const allRows=outingRows(comp,dayPick),near=allRows.filter(localOK)
 const list=byArea&&near.length?near:allRows.sort((a,b)=>Number(localOK(b))-Number(localOK(a)))
 const tip=({all:'무료 행사를 모았어요. 휴관일이나 예매 여부를 방문 전에 확인해 주세요.',family:'박물관과 과학·가족 주제, 축제를 먼저 골랐어요. 연령 제한은 행사별로 확인하세요.',date:'함께 걷기 좋은 빛 축제와 미술·사진 전시, 공연을 골랐어요.',pet:'공식 안내에 동반 가능하다고 적힌 산책지예요. 반려견 전용 공간과 동물 종류별 제한을 확인해 주세요.'})[comp]
 return `${subTitle('이번 주말 뭐 하지?',kitten(pet?8:5,'headKit'))}
 <div class="themePicks companions">${Object.entries(companionTypes).map(([v,t],i)=>`<button data-act="comp" data-v="${v}" aria-pressed="${comp===v}">${kitten([5,9,13,8][i],'themeKit')}<b>${t}</b></button>`).join('')}</div>
 <p class="themedBy"><b>${fmt(SAT)} – ${fmt(SUN)}</b>${tip}</p>
 <div class="chips toggles">${pet?'':[['both','토·일'],['sat',fmt(SAT)+' 토'],['sun',fmt(SUN)+' 일']].map(([v,t])=>chip('dayPick',v,t,dayPick===v)).join('')}${prefs.area.length?chip('byArea','',ico('pin','tiny')+' 내 지역',byArea):''}</div>
 <div class="resultHead"><b>${esc(byArea&&near.length?localName():'전국')} ${list.length}건</b>${pet?button('detail','동반 여행 준비','lpettrip','moreLink'):button('outingMap',ico('map','s')+' 지도 보기','','moreLink')}</div>
 ${byArea&&!near.length&&list.length?oneLine('내 지역에 해당하는 정보가 없어 전국을 보여드려요.'):''}${!list.length?empty('이 조건의 나들이 정보가 없어요','전국에서 다른 나들이 장소를 살펴보세요.',button('showEverywhere','전국 보기'),'discover'):pet?`<div class="benGrid">${list.map(x=>miniCard(x,shortArea(x))).join('')}</div>`:`<div class="eventGrid">${list.slice(0,view.limit).map(x=>eventCard(x)).join('')}</div>${moreButton(list.length)}`}
 ${pet?oneLine('상시 산책지로 소개하며, 주말 개장 여부와 시설별 비용은 방문 전 안내를 확인해 주세요.'):''}`
}
function startFeature(k){
 let period=k==='news'?(getNews(startVisit).length?'last':'week'):'soon'
 navigate({tab:k,period,comp:k==='outing'?companionDefault():'all',byArea:k!=='news'&&prefs.area.length>0,dayPick:'both',geoArea:prefs.area[0]||'',geoTown:prefs.towns[prefs.area[0]]||'',typeGeo:'all'})
}


const mapCats={all:'전체',event:'무료 행사',book:'도서관',park:'무료 주차'}
const mKey=x=>!x.venue?'event':x.lib?'book':'park'
const bounds=(ps)=>{
 let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
 for(const [x,y]of ps){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
 return [a,b,c,d]
}
let borders,geoNodes=[],camera
function geoChoices(){
 const a=view.geoArea||'',d=view.geoTown||''
 const base=view.compFilter?outingRows(view.compFilter,view.dayPick):[...active,...geoSpots]
 return base.filter(x=>(view.keyMap?.trim()||!ignored(x))&&(view.typeGeo==='all'||mKey(x)===view.typeGeo)&&(!a||x.area===a)&&(!d||x.district===d)&&(!view.keyMap||norm(x.title+' '+(x.address||x.place)+' '+x.district).includes(norm(view.keyMap))))
}
function atlasView(){
 const a=view.geoArea||'',d=view.geoTown||''
 return `<section class="atlas">${subTitle('우리 동네 혜택 지도',button('mapHome',ico('pin','s')+' 내 지역','','moreLink'))}
 <div class="geoTools"><select aria-label="지도 시·도" id="geoArea">${selectOpts(pickList(['',...CATALOG.regions],'전국'),a)}</select>
 <select aria-label="지도 시·군·구" id="geoTown" ${a?'':'disabled'}>${selectOpts(pickList(['',...NDATA.towns[a]||[]],'시·군·구 전체'),d)}</select>
 <div class="query mSearch">${ico('discover','s')}<input id="mapQuery" aria-label="지도에서 장소 검색" placeholder="장소, 주소 검색" value="${esc(view.keyMap||'')}">${iconButton('geoClear','close','지도 검색 지우기','','clear'+(view.keyMap?'':' hidden'))}</div></div>
 <div class="chips toggles geoFilter">${Object.entries(mapCats).map(([k,t])=>chip('typeGeo',k,t,view.typeGeo===k)).join('')}</div>
 ${view.compFilter?button('clearComp','주말 · '+companionTypes[view.compFilter]+' 추천만 보기 '+ico('close','tiny'),'','cond applied'):''}
 <div class="mapShell"><div class="mapFrame"><div class="mapPanel" id="mapPanel" role="group" tabindex="0" aria-label="혜택 지도. 화살표로 이동, 더하기와 빼기로 확대 축소"></div>
 <div class="mapZoom">${iconButton('mapZoom','add','지도 확대','1')+iconButton('mapZoom','minus','지도 축소','-1')+iconButton('mapZoom','compass','지도 원래 크기','0')}</div>
 <div class="credit">국가공간정보포털 · 2023 경계</div></div><div class="legendBar"><span>무료 행사</span><span>도서관</span><span>무료 주차</span><small>숫자 · 장소별 항목 수</small></div>
 <div id="geoSelection"></div>${oneLine('숫자를 누르면 해당 묶음을 확대해요. 핀은 수집 좌표 기준이며 도로와 행정 경계는 실제와 다를 수 있어요.')}</div>
 <div id="mapRows"></div>${oneLine('지역은 내 정보에서 가져와요. 이 화면에서 바꿔도 저장한 조건은 유지해요. 무료 표기 공영주차장과 공공·어린이도서관을 담았어요. 운영일과 비용은 시설별로 확인해 주세요.')}
 </section>`
}
function zoomTarget(set){
 const a=view.geoArea||'',t=view.geoTown, q=set.filter(x=>x.xy)
 const p=(!a&&!view.keyMap)?[[126000,32600],[530000,656000]]:q.map(x=>x.xy)
 if((!p.length||(!t&&!view.keyMap&&q.length<=2))&&a)for(const [r,d,,xy]of NDATA.regions)if(r===a&&(!t||d===t))p.push(xy)
 if(!p.length)for(const [r,d,,xy]of NDATA.regions)if(r===a||!a)p.push(xy)
 const [left,top,right,bottom]=bounds(p)
 return [(left+right)/2,(top+bottom)/2,Math.max(right-left,t||view.keyMap?3500:13000),Math.max(bottom-top,t||view.keyMap?3200:13000)]
}
function geoDraw(set){
 const node=$('mapPanel')
 if(!node)return
 const w=node.clientWidth,h=node.clientHeight
 if(!w||!h)return
 if(!borders)borders=NDATA.regions.map(([a,d,path,center])=>({a,d,path,center,b:bounds(Array.from(path.matchAll(/(-?\d+),(-?\d+)/g),m=>[+m[1],+m[2]]))}))
 const use=set||geoChoices()
 const [xx,yy,ww,hh]=zoomTarget(use)
 const base=Math.max(ww/(w-62),hh/(h-53))
 const [cx,cy,s]=view.camera||[xx,yy,base]
 camera={cx,cy,s,w,h,base}
 const x0=cx-w*s/2,y0=cy-h*s/2,inside=([l,t,r,b])=>l<x0+s*w&&t<y0+s*h&&r>x0&&b>y0
 const x=v=>(v-x0)/s,y=v=>(v-y0)/s
 const show=borders.filter(p=>inside(p.b))
 const dots=[],group=new Map()
 const one=view.typeGeo!=='all',aim=view.geoFocus
 for(const e of use){
  if(!e.xy)continue
  const u=x(e.xy[0]),v=y(e.xy[1])
  if(u<1||v<1||u>w-1||v>h-1)continue
  const key=Math.floor(u/51)+','+Math.floor(v/49)
  if(!group.has(key))group.set(key,{ids:[],u:0,v:0})
  const g=group.get(key);g.ids.push(e.id);g.u+=u;g.v+=v
 }
 const merged=[]
 for(const k of group.values()){
  const u=k.u/k.ids.length,v=k.v/k.ids.length
  let near=merged.find(z=>Math.hypot(z.u-u,z.v-v)<39)
  if(near){
   const n=near.ids.length,m=k.ids.length
   near.u=(near.u*n+u*m)/(n+m);near.v=(near.v*n+v*m)/(n+m);near.ids.push(...k.ids)
  }else merged.push({ids:k.ids,u,v})
 }
 geoNodes=merged
 const coord=(a,b)=>'style="left:'+Math.round(a)+'px;top:'+Math.round(b)+'px"'
 const labels=[]
 for(const p of show){
  if(view.geoArea&&p.a!==view.geoArea||!view.geoArea&&s>450)continue
  let a=x(p.center[0]),b=y(p.center[1])
  if(a<20||a>w-20||b<13||b>h-10||labels.some(pt=>Math.abs(a-pt[0])<53&&Math.abs(b-pt[1])<20))continue
  labels.push([a,b,p.d])
 }
 if(!view.geoArea&&s>450)for(const a of CATALOG.regions){
  const pts=borders.filter(p=>p.a===a).map(p=>p.center)
  let u=x(pts.reduce((n,p)=>n+p[0],0)/pts.length),v=y(pts.reduce((n,p)=>n+p[1],0)/pts.length)
  if(u>5&&u<w-5&&v>0&&v<h)labels.push([u,v,a])
 }
 const svg=`<svg class="basemap" viewBox="${x0} ${y0} ${w*s} ${h*s}" preserveAspectRatio="none" aria-hidden="true">${show.map(({a,d,path})=>`<path d="${path}" class="${!view.geoArea||a===view.geoArea?d===view.geoTown?'focus':'local':''}" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`
 const pins=merged.map(({ids,u,v},i)=>{
  const e=idx.get(ids[0]),m=ids.length>1,t=m?(ids.every(k=>mKey(idx.get(k))===mKey(e))?mKey(e):'all'):mKey(e)
  const id=ids.includes(aim)
  return `<button data-act="node" data-v="${i}" class="pinDot ${t} ${m?'group':''} ${id?'lit':''}" ${coord(Math.min(w-19,Math.max(19,u)),Math.min(h-20,Math.max(20,v)))} aria-label="${esc(m?shortArea(e)+' 주변 '+ids.length+'개 확대':e.title+' 위치 선택')}">${m?nfmt(ids.length):ico(({book:'book',event:'ticket',park:'parking'})[t],'s')}</button>`
 }).join('')
 node.innerHTML=svg+labels.map(([a,b,title])=>`<span class="cityName" ${coord(a,b)}>${esc(title)}</span>`).join('')+pins+(!pins?'<div class="noPin">해당 범위에 핀이 없어요</div>':'')
}
function geoRows(sets){
 if(!$('mapRows'))return
 const set=sets||geoChoices(),focus=idx.get(view.geoFocus)
 const missing=set.filter(x=>!x.xy).length,shown=focus&&set.includes(focus)
 const subset=view.geoGroup?set.filter(e=>view.geoGroup.includes(e.id)):set
 const label=x=>x.venue?(x.lib?x.kind:'무료 공영주차장'):x.kind+' · '+span(x)+(!x.xy?' · 좌표 없음':'')
 const row=x=>miniCard(x,label(x),x.venue?x.address:shortArea(x)+' · '+x.place)
 $('geoSelection').innerHTML=shown?`<div class="onMap">${row(focus)}</div>`:''
 $('mapRows').innerHTML=`<div class="resultHead"><b>${view.geoGroup?'선택한 묶음':esc(view.geoTown||view.geoArea||'전국')} ${nfmt(subset.length)}건</b>${view.geoGroup?button('geoExpand','지역 전체 보기','','moreLink'):`<small>${missing?'좌표 없는 '+missing+'건 포함':'장소를 눌러 상세 보기'}</small>`}</div>`+
 (subset.length?`<div class="benGrid">${subset.slice(0,view.limit).map(row).join('')}</div>${moreButton(subset.length)}`:empty('조건에 맞는 장소가 없어요','지역이나 종류를 변경해 보세요.',button('geoAll','전국 전체 보기'),'map'))
}
function geoRender(){
 if(view.tab!=='atlas')return
 const set=geoChoices();geoDraw(set);geoRows(set)
}
function geoClear(what={}){
 Object.assign(view,{limit:18,geoFocus:null,camera:null,geoGroup:null},what);redraw()
}
function shiftGeo(dx,dy,z){
 if(!camera)return
 const {cx,cy,s,base}=camera
 view.camera=[Math.max(0,Math.min(760000,cx+dx*s)),Math.max(0,Math.min(710000,cy+dy*s)),Math.min(Math.max(base*1.55,2500),Math.max(1,s*z))]
 geoDraw();replace()
}
function selectNode(i){
 const g=geoNodes[i];if(!g)return
 const {cx,cy,s,w,h}=camera
 const ids=g.ids,one=ids.length===1
 view.geoGroup=one?null:ids;view.geoFocus=one?ids[0]:null;view.limit=18
 if(!one){
  const [a,b,c,d]=bounds(ids.map(k=>idx.get(k).xy));view.camera=[(a+c)/2,(b+d)/2,Math.max(1,(c-a)/(w-110),(d-b)/(h-88))]
 }
 geoRender();replace()
}
let dragMap
function bindMap(){
 document.addEventListener('pointerdown',e=>{
  const pane=e.target.closest('#mapPanel')
  if(pane&&!e.target.closest('button')&&camera){
   pane.setPointerCapture(e.pointerId);dragMap={a:e.clientX,b:e.clientY,id:e.pointerId,node:pane}
  }
 })
 document.addEventListener('pointermove',e=>{
  if(dragMap&&dragMap.id===e.pointerId)dragMap.node.style.transform='translate('+(e.clientX-dragMap.a)+'px,'+(e.clientY-dragMap.b)+'px)'
 })
 const stop=e=>{
  if(!dragMap||e.pointerId!==dragMap.id)return
  dragMap.node.style.transform=''
  if(e.type==='pointerup')shiftGeo(dragMap.a-e.clientX,dragMap.b-e.clientY,1)
  dragMap=null
 }
 document.addEventListener('pointerup',stop);document.addEventListener('pointercancel',stop)
 document.addEventListener('keydown',e=>{
  const movement=({ArrowDown:[0,55,1],ArrowRight:[55,0,1],ArrowLeft:[-55,0,1],ArrowUp:[0,-55,1],'+':[0,0,.5],'-':[0,0,2]})[e.key]
  if(e.target.id==='mapPanel'&&movement){e.preventDefault();shiftGeo(...movement)}
 })
 window.addEventListener('resize',()=>{if(view.tab==='atlas')geoDraw()})
}

