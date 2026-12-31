'use strict'
// Exercise the same filters, classifier, navigation model and HTML renderers run by the WebView.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=['CATALOG.js','GOV.js','LOCAL.js','ui.js','friends.js','features.js','app.js'].map(name=>fs.readFileSync('dist/'+name,'utf8')).join('\n')
const test=`
assert.equal(SNAP,expected)
assert.equal(SAT,sat)
assert.equal(SUN,sun)
assert.equal(weekDay(SAT),'토')
assert.equal(weekDay(SUN),'일')
assert.equal(govClassification.size,GOV.length)
assert.equal(coverage.total,GOV.length)
assert.equal(allGovCards.filter(x=>!!x).length,GOV.length)
assert(coverage.specific>3500)
assert(autoGovIds.size>20)
assert(!!idx.get('g'+GOV[0][0]))
assert.equal(new Set(GOV.map(r=>r[0])).size,GOV.length)
assert.equal(active.length+old.length,events.length)
assert(active.every(e=>e.end>=SNAP))
assert(old.every(e=>e.end<SNAP))
assert(home().includes('나의 맞춤 혜택'))
assert(home().includes('주말 무료 행사'))
assert(info().includes(fmt(govDate,true)))
assert(profileView().includes('내 정보'))
for(const scope of ['auto','life','cult','all']){
 view=defaults('discover');view.scope=scope
 const body=discover()
 assert(body.includes('전체 탐색'))
 assert(!body.includes('undefined'))
 if(scope==='auto')assert(body.includes('govAuto'))
}
view=defaults('gov')
for(const govTag of ['auto','all','person','job']){
 view.govTag=govTag
 assert(directory().includes('검색 결과'))
}
view=defaults('news')
for(const period of ['today','week','last']){
 view.period=period
 assert(newsView().includes('새 소식'))
}
view=defaults('outing');view.dayPick='both'
assert(outingView().includes(fmt(SAT)))
for(const x of [cars[0],living[0]])assert(benefitDetail(x)[0].includes('자료 출처'))
assert.equal(serviceWorkRule('test','폐광 근로자 생활비 지원').topic,'mine')
assert.equal(serviceWorkRule('test','광산구 주민 생활 지원'),null)
console.log('KST',SNAP,'주말',SAT,SUN,'정부24',coverage.total,'주제',coverage.topics,'자동차 공고',autoGovIds.size)
`
for(const [expected,sat,sun] of [
 ['2026-12-31','2027-01-02','2027-01-03'],
 ['2027-01-03','2027-01-02','2027-01-03'],
 ['2027-01-04','2027-01-09','2027-01-10'],
 ['2028-02-29','2028-03-04','2028-03-05']
]){
 const els=new Map(), noop=()=>{}
 const get=id=>{
   if(!els.has(id))els.set(id,{addEventListener:noop,classList:{add:noop,remove:noop},innerHTML:''})
   return els.get(id)
 }
 class Clock extends Date {static now(){return Date.parse(expected+'T00:01:00+09:00')}}
 const context={console,Date:Clock,assert,expected,sat,sun,URLSearchParams,
  window:{scrollY:0,location:{search:'?embed=whistle'},addEventListener:noop},
  document:{documentElement:get('html'),getElementById:get,addEventListener:noop,querySelector:()=>null},
  history:{replaceState:noop,pushState:noop},localStorage:{getItem:()=>null,setItem:noop},
  setInterval:noop,setTimeout:noop,clearTimeout:noop,scrollTo:noop}
 try{vm.runInNewContext(code+'\n'+test,context,{timeout:20000})}
 catch(e){console.error(e.message);console.error(String(e.stack).split('\n').filter(l=>l.includes(' at ')).slice(0,5).join('\n'));process.exit(1)}
}
assert(!/<button class="fab"[^>]*>.*?<span>휘슬 나비/.test(fs.readFileSync('dist/entry.html','utf8')))
assert(fs.existsSync('dist/.nojekyll'))

