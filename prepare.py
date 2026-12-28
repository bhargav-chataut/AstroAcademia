"""Build public OGDB assets or add personal research records for private use."""
import json, sqlite3, sys, zipfile, hashlib, shutil
from pathlib import Path

def prepare(path, private=False):
    with zipfile.ZipFile(path) as archive:
        blob = archive.read("atlas.sqlite")
    with sqlite3.connect(":memory:") as db:
        db.deserialize(blob)
        db.execute("PRAGMA trusted_schema=OFF")
        db.execute("PRAGMA query_only=ON")
        featured=db.execute("""SELECT id,name,occupation,local,ut,place,rating,source,1,
           sun,moon,mars,mercury,jupiter,venus,saturn,rahu,ketu,asc
           FROM featured ORDER BY name!='Stephen Curry',name""").fetchall() if private else []
        geo={r[0]:list(map(float,r[1:])) for r in db.execute("select id,latitude,longitude,offset_minutes from featured")} if private else {}
        rows=db.execute("""SELECT p.id,p.name,p.occupation,p.local,p.ut,
            trim(coalesce(p.place,'') || ' ' || coalesce(p.country,'')),
            null,'https://opengauquelin.org/downloads',cast(p.sport as int),
            l.sun,l.moon,l.mars,l.mercury,l.jupiter,l.venus,l.saturn,l.rahu,l.ketu,null
            FROM people p LEFT JOIN lahiri l ON p.id=l.id
            ORDER BY p.id!='clay-cassius-1942-01-17',p.name""").fetchall()
    out=Path('dist/data')
    if out.exists(): shutil.rmtree(out)
    out.mkdir(parents=True)
    index=[]
    def write(key,obj):
        raw=json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode()
        (out/(key+'.json')).write_bytes(raw)
    for i in range(0,len(rows),250):
        group=rows[i:i+250]
        key=hashlib.sha256(repr(group).encode()).hexdigest()[:12]
        write(key,group)
        for r in group:
            index.append([r[1],r[2],r[5],r[8],r[9]!=None,key,"".join("0123456789AB"[int(x//30)] for x in r[9:18]) if r[9]!=None else ""])
    write('search',index)
    write('start',dict(total=len(rows)+len(featured),featured=featured,first=rows[0],geo=geo))
    if private: Path('atlas.sqlite').write_bytes(blob)
    print(len(index),'historical and',len(featured),'featured records')

if __name__=='__main__':
    prepare(sys.argv[1],'--private' in sys.argv)
