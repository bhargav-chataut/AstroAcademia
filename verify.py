"""Public build check. Fail closed if any featured records were included."""
import json
from pathlib import Path
root=Path('dist')
def read(key):
    return json.loads((root/'data'/(key+'.json')).read_text())
start=read('start')
assert not start['geo'] and not start['featured'] and start['total']==25871
assert (root/'index.html').exists() and (root/'app.js').exists()
records=read('search')
assert len(records)==start['total']
chunks={}
for i,(name,job,place,sport,timed,key,positions) in enumerate(records):
    if key not in chunks: chunks[key]=read(key)
    row=chunks[key][i%250]
    assert row[1]==name and row[6] is None and row[7]=='https://opengauquelin.org/downloads'
    assert (row[9] is not None)==timed
assert len(list((root/'data').glob('*.json')))==len(chunks)+2
files=[x for x in root.rglob('*') if x.is_file()]
assert len(files)<=20000 and max(f.stat().st_size for f in files)<=25*1024*1024
print(len(records),'records,',len(files),'files, largest',max(f.stat().st_size for f in files),'bytes')
