"""다 묶음의 두 갈래(싸움, 신호)가 함께 쓰는 약속과 조립."""
import json, sys
from pathlib import Path
import numpy as np
import body as B
from body import k
from sfxlib import wav

SR=48000
# 자리마다 만드는 변주의 수
COUNTS = {
    'gun_brass': 8, 'gun_brass_big': 4, 'volley_brass': 6, 'missile_brass': 5, 'brace_brass': 2,
    'cannon_brass': 4, 'ping_brass': 8, 'shard_brass': 6, 'blast_brass': 5, 'blast_brass_big': 3,
    'load_brass': 3, 'empty_brass': 3, 'lock_brass': 2, 'rush_brass': 3, 'jet_brass': 1, 'leap_brass': 3,
    'land_brass': 4, 'skid_brass': 3, 'alert_brass': 2, 'repair_brass': 3, 'toll_brass': 2, 'wind_brass': 1,
    'sigh_brass': 3, 'tick_brass': 5, 'seat_brass': 3, 'refit_brass': 2, 'rent_brass': 2, 'trace_brass': 1,
}

def cue_name(key):
    return key.replace('_big','')+'_brass'+('_big' if key.endswith('_big') else '')

def cue(key,i,label,m,trim=0,cut=42,sat=.12,high=14500,loop=None,shelf=None):
    name=cue_name(key)
    if name.endswith('_big'): trim=3
    chain=dict(eq=dict(low_cut_hz=cut,high_cut_hz=high))
    if shelf: chain['eq']['low_shelf']=dict(hz=shelf[0],gain_db=shelf[1])
    if sat: chain['saturation']=dict(drive=sat,mix=.7)
    opt=dict(use='loop',loop=dict(seconds=loop)) if loop else {}
    return k.sound(f'{name}_{i+1:02}','ambience' if loop else 'foley',label,m,trim_db=trim,
                   chain=chain,channels=2 if key in ('wind','sigh','rent') else 1,**opt)

def readmeta(folder):
    return json.loads((Path(folder)/'resolved.json').read_text('utf8'))

def master(x,name):
    loop=None
    if name.startswith('jet_'):
        assert len(x)==184320
        lead=x[-19200:]*np.sin(np.minimum(1,np.arange(19200)/14880)*np.pi/2)[:,None]**.76
        x=np.concatenate([lead,x])
        loop=(19200,len(x))
    if name.startswith('wind_'): loop=(0,len(x))
    if name.startswith('trace_'):
        n=round(1.9*SR)
        assert abs(len(x)-n)<.02*SR
        x=np.pad(x[:n],((0,max(0,n-len(x))),(0,0)))
    return wav.encode(x*10**(-.02/20),bits=16,seed=B.SEED+sum(map(ord,name)),loop=loop)

def export(project_file, sounds, credits_file, folders):
    from sfxlib import project, variants
    targets={s['id']:s for s in project.load(project_file)['sounds']}
    assert json.loads(project_file.read_text('utf8'))['sounds']==sounds
    clips,records={},{}
    for folder in folders:
        meta=readmeta(folder)
        assert meta['level']['target_lufs']==-20
        for item in meta['recordings']:
            assert item['licence']=='CC0-1.0'
            records[item['library']+'/'+item['file']]=dict(id=int(item['file']),title=item['recording'],
                pack=item['library'],licence=item['licence'])
        for obj in meta['sounds']:
            v,=obj['variants']
            clips[obj['id']]=(Path(folder)/v['file'],v,obj['trim_db'])
    # 부분 교체 때 예전 설계의 마스터가 들어가지 않는지 쓰기 전에 확인한다.
    for n,obj in targets.items():
        _,v,trim=clips[n]
        assert v['spec']==variants.spec_for(obj,B.SEED,0)[0] and trim==obj['trim_db'],n
    credits={}
    for n,obj in targets.items():
        path,v,_=clips[n]
        used=set(v.get('recordings',[]))
        assert used=={s['library']+'/'+s['file'] for s in (l['source'] for l in obj['layers']) if s['type']=='sample'},n
        credits[n+'.wav']=[records[u] for u in sorted(used)]
        x,info=wav.read(path)
        assert info['bits']==24 and info['rate']==SR and info['channels']==obj['channels']
        p=Path('out')/(n+'.wav')
        data=master(x,n)
        if not p.exists() or p.read_bytes()!=data:
            p.write_bytes(data)
    Path(credits_file).write_text(json.dumps(credits,ensure_ascii=False,indent=2)+'\n','utf8')
    print(len(credits),'files,',len({r['id'] for u in credits.values() for r in u}),'recordings')

def gather(funs):
    result=[fn(i) for fn in funs for i in range(COUNTS[cue_name(fn.__name__)])]
    assert len({s['id'] for s in result})==len(result)
    return result

def main(name, specs):
    """인자가 없으면 프로젝트를 쓰고, export면 렌더 폴더를 읽어 out/과 출처를 쓴다."""
    path=Path(f'project_{name}.json')
    if sys.argv[1:2]==['export']: export(path, specs(), f'credits_{name}.json', sys.argv[2:] or [f'render_{name}'])
    else:
        sounds=specs()
        B.book(path,sounds)
        print(len(sounds),'sounds')
