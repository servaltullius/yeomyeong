"""황동 거신의 공통 재료. 모든 시각은 초, 이득은 dB. 함수는 새 레이어 목록을 돌려준다."""
from pathlib import Path
import sys
from math import log
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import kit  # 소리 도구의 스크립트를 불러올 수 있게 한다
import sfxkit as k
from sfxkit import bp, lp, hp

LEVEL = dict(target_lufs=-20, limit_db=3, ceiling_dbtp=-1)
SEED = 0x5D69F5
PLATES = {'chest':127, 'back':181, 'arm':259, 'knee':373}
TICK = .120
EVAL = {174628, 422630, 137743, 174936, 391446, 193058, 209517}
TEETH = (.1341, .2859, .4459)
SLABS = (.164, .793, 1.454)
TUB = (1.042, 2.107, 2.664, 4.129, 4.689)
HOOP = (2.566, 3.043, 3.529, 3.964, 4.445, 4.896, 5.359)
EDGE = (.8143, 1.399, 2.0237, 2.5946, 3.1501, 5.819, 6.48)
SHUT = (.065, 2.272, 3.8735, 6.1095)
GRIT = (.49, .873, 1.23, 2.442, 3.61, 4.033, 4.43, 4.814, 5.222, 6.465, 7.29, 8.5)
CRUST = (1.9949, 2.529, 2.731, 3.0258, 3.2981, 3.982, 4.42, 4.746)
DRIFT = (.266, .967, 1.264, 2.34, 3.44, 3.928, 4.437, 4.93)

def pack(n):
    return 'fsd50k-eval' if n in EVAL else 'fsd50k-dev'

def arc(d, a=.002, hold=0, knee=.31):
    """어깨 뒤로 빠르게 감쇠하고, 끝은 작게 말아 넣는다."""
    b = a + hold
    assert 0 < a <= b < d, (d,a,hold)
    return [[0,0,'cos'],[a,1]] + ([[b,1]] if hold else []) + [
        [b+(d-b)*knee,.36,'cos'], [b+(d-b)*.78,.07,'cos'], [d,0]]

def place(layer, pan=0, rough=0, flutter=None):
    if pan: layer['pan']=pan
    if rough: layer['drive']=rough
    if flutter: layer['tremolo']=dict(rate_hz=flutter[0],depth=flutter[1])
    return layer

def r(n, off, cents, t, d, g, filt=None, env=None, pan=0, rough=0, flutter=None):
    return place(k.rec(pack(n),str(n),t,d,offset=off,cents=cents,gain=g,
                       env=env or arc(d,min(.0007,d/12)),filt=filt),pan,rough,flutter)

def air(t,d,hz,q,g,a=.004,env=None,rough=0,flutter=None,color='pink'):
    return place(k.noise(t,d,color,env=env or arc(d,a),filt=bp(hz,q),gain=g),
                 rough=rough,flutter=flutter)

def bend(t,d,hi,lo,g,a=.005,env=None,phase=0,flutter=None):
    """중심음은 짧게 꺾이고 하중이 남는 동안 조금 더 처진다."""
    curve=[[0,hi],[d*.27,lo+(hi-lo)*.28],[d*.69,lo],[d,lo*.965]]
    s=k.tone(t,d,curve,gain=g,env=env or arc(d,a))
    s['source']['phase']=phase
    return place(s,flutter=flutter)

def mode(t,d,hz,drop,g,pan=0):
    # 지수 감쇠의 진폭이 1/10로 되는 시각이 drop.
    s=k.modal(t,d,hz,hz*drop/log(10),hardness=.61,gain=g,detune=0,ratios=[1])
    s['source']['modes']=1
    return place(s,pan)

def contact(i=0,t=0,g=0,short=False):
    """판의 모서리와 직후의 넓은 면. 모아치기는 20 ms 안에 모두 닫는다."""
    n=i%5
    edge=[-970,-1520,-660,-1230,-1830][n]
    d=.019 if short else [.042,.058,.032,.048,.061][n]
    return [r(340493,EDGE[i%7],edge,t,d,g+7,bp(1850,.57),arc(d,.0008,.002)),
            r(340495,SLABS[i%3],-920-190*n,t+.001,.018 if short else .102,
              g+3,lp(3150),arc(.018 if short else .102,.002)),
            r(321143,.039+.009*(i%3),-275-85*n,t,.018 if short else .051,g+10,hp(1120),arc(.018 if short else .051,.0015,.004))]

def fist(i=0,t=0,g=0,d=.211,hz=142,inside=False,sealed=False):
    """비금속 단독 주먹. 벽에 닿는 마른 뿌리와 짧은 공기 마개, 빈 곳의 불규칙한 압축."""
    n=i%5
    h=hz
    a=[.013,.021,.010,.016,.024][n]
    env=arc(d,a,d*.086,.33)
    hard=(369079,.0273) if n in (1,2,4) else (369073,.0204)
    return [r(*hard,[-420,-740,-270,-810,-550][n],t,d*.86,g+2,
              lp(339) if sealed else bp(h*1.43,.56),arc(d*.86,.0015,.015)),
            r(71274,.096,-1030-n*125,t+.001,.017 if sealed else .087,g+7,
              lp(860 if inside else 4410)),
            r(401346,GRIT[(n+5)%12],-650-i%4*135,t+.001,.017 if sealed else .063,
              g+5,lp(780 if inside else 3450),arc(.017 if sealed else .063,.001,.005)),
            air(t+.002,d,h,1.65,g+4,env=env,rough=.075,flutter=(36+n*3,.17)),
            bend(t+.003,d*.79,h*1.48,h*.81,g-15,a,phase=67*n),
            air(t,d*.55,h*2.03,1.04,g+4,env=arc(d*.55,.005,.006)),
            bend(t+.001,.062,h*2.06,h*1.07,g-17,.003,phase=115),
            air(t+d*.125,d*.9,h*.94,2.4,g+1,a=.022)]

def floor(i=0,t=.034,d=.266,g=0,low=49):
    """한 덩어리의 중심 바닥. t+d 이전에 끝난다."""
    start=low+27+i%4*3
    env=arc(d,d*[.18,.25,.29,.21][i%4],d*.095,.42)
    return [bend(t,d,start,low,g-12,env=env,phase=i%5*41,flutter=(19,.16)),
            air(t,d,low+10,1.52,g+7,env=env,color='brown'),
            air(t+.005,d*.87,low+23,2.1,g+3,a=.21*d,color='pink')]

def plate(name,i=0,t=0,g=0,scale=1):
    assert scale in (.73,1,1.31)
    h=PLATES[name]*scale
    drop={'chest':.27,'back':.219,'arm':.082,'knee':.067}[name]
    if h<200: drop=max(.21,drop)
    else: drop=min(.086,drop)
    d=drop*2.57
    return [mode(t,d,h,drop,g-18),
            r(340498,TUB[i%5],-1650-(i%4)*155,t,min(.365,d),g+1,bp(h*1.64,.94)),
            r(340533,HOOP[i%7],-1280-i%3*235,t+.006,min(d,.32),g-2,bp(h,1.33)),
            air(t+.006,d*.84,h*1.14,2.4,g+1,a=.014)]

def chest(*a,**kw): return plate('chest',*a,**kw)
def back(*a,**kw): return plate('back',*a,**kw)
def arm(*a,**kw): return plate('arm',*a,**kw)
def knee(*a,**kw): return plate('knee',*a,**kw)

def strain(i=0,t=0,d=.29,g=0):
    """두꺼운 관과 판이 함께 버티다가 멎는 음조. 표의 [음조]에만 쓴다."""
    env=[[0,0,'cos'],[d*.46,.77],[d*.81,1],[d-.012,.86,'cos'],[d,0]]
    h=(146,163,118,136)[i%4]
    return [k.tone(t,d,h,gain=g-20,env=env), k.tone(t,d,h+3.75,gain=g-22,env=env),
            r(340498,TUB[i%5]+.039,-1930,t,d,g+4,bp(286,.83),env),
            r(174628,3.6+i%4,-3540,t,d,g+6,bp(401,1.4),env),
            air(t,d,h,2.8,g+5,env=env,rough=.06,flutter=(33,.32))]

def tooth(i=0,t=0,g=0,pan=0):
    """한 이씩만. 앞은 래칫 한 도막, 뒷면은 시계의 한 도막."""
    v=i%3
    return [r(340577,TEETH[v],-3010,t,.057,g-1,bp(587,.96),pan=pan),
            r(416619,[.273,.666,1.842][v],-2180,t,.087,g+3,bp(325,.8),pan=pan),
            r(340533,HOOP[2+v],-635,t,.091,g-2,bp(236,1.34),pan=pan),
            r(340493,EDGE[1+v],-2184,t,.033,g-5,bp(824,.91),arc(.033,.001,.003),pan),
            r(48980,.053,-1290,t,.067,g-4,bp(581,.89),arc(.067,.001,.007),pan)]

def lock(i=0,t=0,g=0,d=.14,dark=False):
    v=i%3
    n,off,c=[(349140,1.1348,-1750),(48980,.043,-1330),(386204,.0015,-2010)][v]
    return [r(n,off,c,t,min(.063,d),g+3,lp(286) if dark else bp(1060,.57)),
            r(369924,SHUT[i%4],-1230-v*160,t,d,g+2,bp(209 if dark else 339,.84)),
            air(t+.002,d,173 if dark else 265,1.55,g+2,a=.007)]

def steam(i=0,t=0,g=0,catch=.29):
    """개방 → 압력관 → 김 → 반대편 제동. catch는 제동까지의 시간."""
    n=i%4
    return [r(386356,.005,-1720-n*180,t,.063,g+3,bp(1340,.6)),
            r(386371,.018+n*.022,-2390,t+.008,catch,g+4,bp(488,.73),arc(catch,.025,.036)),
            air(t+.012,catch*.81,236+n*24,1.31,g+4,a=.029,rough=.073,flutter=(47,.29)),
            r(174628,2.42+n*1.6,-1450,t+.021,catch+.091,g+1,bp(1720,.56),arc(catch+.091,.042,.019)),
            r(174628,2.7+n*1.54,-2750,t+.079,catch+.05,g+2,lp(800),arc(catch+.05,.014))
            ]+lock(i+1,t+catch,g-4,.17,True)

def gravel(i=0,t=0,g=0,pan=0,d=.098):
    """일반 돌. 예고의 고정된 돌 셋에는 쓰지 않는다."""
    h=[397,537,323,483,719][i%5]
    return [r(401346,GRIT[i%12],-720-i%5*210,t,d,g+3,hp(290),pan=pan),
            mode(t,d,h,.029,g-15,pan),mode(t+.001,d*.8,h*1.793,.018,g-18,pan),
            air(t,d*.81,1030,1,g-5,a=.001)]

def dust(i=0,t=0,g=0,d=.32,pan=0):
    return [r(204110,[.486,1.45,2.36,2.879][i%4],-1550-i%3*280,t,d,g,bp(1100,.57),arc(d,.033),pan),
            air(t,d,546,1.4,g-3,a=.027)]

def snow(i=0,t=0,g=0,d=.28):
    n=i%8
    return [r(422630,CRUST[n],-840-150*(n%4),t,min(d,.176),g-3+[0,2,7,4,0,9,11,7][n],bp(934,.57),arc(min(d,.176),.0035,.014)),
            r(187381,DRIFT[n],-1180-135*(n%3),t+.012,d,
              g+[0,6,6,7,1,7,7,9][n],hp(168),arc(d,.022,.025))]

# 고정된 세 물체. 절대 순서, 시작점, cents, 좌우 위치, 상대 크기를 두 사건이 그대로 공유한다.
ROCKS = ((4.041,-790,682, .049,-.57,1),
         (8.514,-117,1019,.036,.59,-1),
         (4.824,-1010,514,.041,.09,1))
def stones(returning=False,g=0):
    times=(.520,.560,.635) if returning else (0,.075,.115)
    out=[]
    for t,(off,c,h,d,p,v) in zip(times,ROCKS):
        out+=[r(401346,off,c,t,d,g+v-2,hp(482),arc(d,.00048,.008,.43),p,.286),
              mode(t,d,h,.015,g+v-12,p),
              mode(t,d,h*1.817,.011,g+v-15,p),
              mode(t,d,h*2.39,.006,g+v-16,p)]
    return out

def book(path,sounds):
    k.save(path,'황동과 눈 · 측정자의 도시',sounds,seed=SEED,level=LEVEL,variants=1)

def solos():
    tests=dict(fist=fist(),floor=floor(t=0),chest=chest(),back=back(1),arm=arm(2),
               knee=knee(3),strain=strain(d=.47),steam=steam(),lock=lock(),
               teeth=sum((tooth(i,i*TICK) for i in range(6)),[]),
               contact=contact(),stones=stones(),dust=gravel()+dust(t=.04),snow=snow())
    return [k.sound('solo_'+n,'foley',n,s,trim_db=-6 if n in ("snow","contact","teeth") else 0,channels=2 if n=='stones' else 1) for n,s in tests.items()]

if __name__=='__main__':
    Path('work').mkdir(exist_ok=True)
    book('work/body.json',solos())
