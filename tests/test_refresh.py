import sys,tempfile,unittest,io,contextlib,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'ops'))
from catalog import *
from events import *
from refresh import run,apply_result
from build import validate,js
from unittest.mock import patch

def page(n,ids,count=3):
    return {'page':n,'totalCount':count,'data':[{'서비스ID':v} for v in ids]}

class CatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base=read(STATE)
        cls.towns=read(ROOT/'data/geography.json')['towns']

    def test_bundle(self):
        self.assertTrue(validate(self.base))
        self.assertEqual(json.loads(serialize(self.base)),self.base)

    def test_pages(self):
        x=collect(lambda p:page(p,['0001','0002'] if p==1 else ['0003']))
        self.assertIn('0001',x)

    def test_repeated_id(self):
        with self.assertRaises(ValueError):collect(lambda n:page(n,['1','1']))

    def test_changed_table(self):
        with self.assertRaises(ValueError):collect(lambda n:page(n,['a'],n+1))

    def test_truncated(self):
        with self.assertRaises(ValueError):collect(lambda n:page(n,['a'] if n==1 else []))

    def test_collapse(self):
        with self.assertRaisesRegex(ValueError,'급감'):
            gov_update(self.base,self.towns,'2027-01-01',lambda api,n:page(n,['1'],1))

    def test_conditions(self):
        record={'서비스명':'신혼부부 전기차 보조금','소관기관명':'서울특별시 관악구','소관기관유형':'시군구',
          '신청기한':'2026.12.15 ~ 2027.01.25','지원내용':'무상 <b>무료</b> 검사','사용자구분':'개인|가구',
          '지원대상':'무주택 시민','서비스분야':'생활안정','상세조회URL':'https://gov.kr.invalid/evil'}
        row,personal=normalize('0004',record,{'JA0101':'N','JA0102':'Y','JA0110':'19','JA0111':'34','JA0326':'Y'},self.towns)
        self.assertEqual(row[6],7)
        self.assertEqual(personal[:6],['서울','관악구',19,34,'여성','2027-01-25'])
        self.assertTrue(personal[6]&16384)
        self.assertNotIn('invalid',row[8])
        self.assertEqual(normalize('0004',record,{},self.towns)[1],None)
        self.assertEqual(where('경기도 광주시',self.towns),('경기','광주시'))
        self.assertEqual(where('광주광역시 광산구',self.towns),('광주','광산구'))

    def test_area_aliases(self):
        self.assertEqual(where('전남광주통합특별시',self.towns),('광주·전남',''))
        self.assertEqual(where('전남광주통합특별시 동구',self.towns),('광주','동구'))
        self.assertEqual(where('전남광주통합특별시 여수시',self.towns),('전남','여수시'))

    def test_no_invented_deadline(self):
        for bad in ['상시 신청','2026.12.15 ~ 1.2.','2026-02-31','2026.12.31 ~ 2026.01.01','2026.01.10부터','예산 소진 시까지']:
            self.assertEqual(deadline(bad),'')

    def test_change(self):
        before={'gov':[['01','이전 사업','시청','','','상시']], 'personal':{},'syncs':{}}
        after=[['01','신규 이름','시청','','','상시'],['02','신규 안내','구청','','','']]
        self.assertEqual(record_changes(before,after,{},'2027-01-03'),[['2027-01-03','g01','사업명','이전 사업'],['2027-01-03','g02','신규','']])

    def test_resist_script_injection(self):
        self.assertNotIn('<',js('GOV',[['</script><script>','\u2028']]))
        self.assertEqual(official_link('javascript:1','01'),'https://www.gov.kr/portal/rcvfvrSvc/dtlEx/01')

    def test_no_secret_or_bad_response_unchanged(self):
        with tempfile.TemporaryDirectory() as td:
            dest=Path(td)/'benefits.json'
            write(self.base,dest)
            old=dest.read_bytes()
            out=io.StringIO()
            with contextlib.redirect_stdout(out):
                self.assertEqual(run({},dest),0)
                def stop(*args):raise RuntimeError('do-not-print')
                self.assertEqual(run({'GOV24_SERVICE_KEY':'do-not-print'},dest,stop,'2027-01-01'),2)
            self.assertNotIn('do-not-print',out.getvalue())
            self.assertEqual(dest.read_bytes(),old)

    def test_partial_isolated(self):
        with tempfile.TemporaryDirectory() as td:
            dest=Path(td)/'benefits.json';write(self.base,dest)
            def fake(state,src,today,towns,key):
                if src=='tour':raise TimeoutError()
                return {**state,'asOf':{**state['asOf'],src:today}},'OK'
            env={'GOV24_SERVICE_KEY':'test','TOUR_SERVICE_KEY':'test','GITHUB_OUTPUT':str(Path(td)/'note')}
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(run(env,dest,fake,'2027-01-01'),0)
            self.assertEqual(read(dest)['asOf']['gov'],'2027-01-01')
            self.assertEqual(read(dest)['asOf']['tour'],self.base['asOf']['tour'])
            self.assertIn('partial=true',Path(env['GITHUB_OUTPUT']).read_text())

    def test_live_size_fixture(self):
        # Use offline fixtures with the same page model and scale. Never publish this result.
        sample=self.base['gov']
        def fake(api,n):
            block=sample[(n-1)*100:n*100]
            if api=='serviceList':
                arr=[{'서비스ID':r[0],'서비스명':r[1],'소관기관명':r[2],'소관기관유형':r[3],'서비스분야':r[4],
                    '지원내용':'시험용 설명','사용자구분':r[9],'신청기한':r[5],'상세조회URL':r[8]} for r in block]
                if n==1:arr[0]['서비스명']='변경 자동 점검'
            else:arr=[{'서비스ID':r[0],'JA0326':'Y' if r[6]&1 else 'N','JA0110':'18','JA0111':'90'} for r in block]
            return dict(totalCount=len(sample),page=n,data=arr,currentCount=len(arr))
        gov,pers,delta=gov_update(self.base,self.towns,'2027-01-01',fake)
        self.assertEqual(len(gov),len(sample))
        self.assertGreater(len(pers),5500)
        self.assertIn('g'+sample[0][0],[x[1] for x in delta])

    def test_price(self):
        for x in ['무료','관람료 무료','전석 무료','무료(사전예약)','0원']:self.assertTrue(free_price(x))
        for x in ['무료 주차','비회원 1000원 / 회원 무료','입장 무료, 체험 유료','10,000원','장애인 무료','']:self.assertFalse(free_price(x))

    def test_festival(self):
        raw=json.dumps({'response':{'header':{'resultCode':'0000'},'body':{'pageNo':1,'totalCount':1,
              'items':{'item':[{'contentid':'45677164','eventstartdate':'20270102','eventenddate':'20270105','addr1':'부산광역시 중구','title':'행사 테스트'}]}}}})
        events,seen,changes,used,n=event_update(self.base,self.towns,'tour','2027-01-01',lambda p:tour_response(raw),lambda k:{'usetimefestival':'무료'})
        self.assertEqual(events[-1]['area'],'부산')
        self.assertEqual(changes[0][1],'e45677164')
        self.assertEqual((used,n),(1,1))

    def test_exhibition(self):
        raw='<response><header><resultCode>00</resultCode></header><body><pageNo>1</pageNo><totalCount>1</totalCount><items><item><seq>9911991</seq><title>신규 전시</title><startDate>20270101</startDate><endDate>20270120</endDate><area>서울</area></item></items></body></response>'
        details=xml_response('<response><body><perforInfo><seq>9911991</seq><price>무료</price><placeAddr>서울특별시 마포구</placeAddr></perforInfo></body></response>')[0][0]
        events,seen,changes,used,n=event_update(self.base,self.towns,'culture','2027-01-01',lambda p:xml_response(raw),lambda k:details)
        self.assertEqual(events[-1]['kind'],'전시')
        paid={**self.base,'events':events,'managed':seen}
        result=event_update(paid,self.towns,'culture','2027-01-02',lambda p:xml_response(raw),lambda k:{'price':'유료'})
        self.assertFalse(any(x['id']=='e9911991' for x in result[0]))
        with self.assertRaises(ValueError):xml_response('<!DOCTYPE a><a/>')
        with self.assertRaises(ValueError):xml_response('<response><resultCode>401</resultCode></response>')

