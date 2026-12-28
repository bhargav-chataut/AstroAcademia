"""Optional local research API. The website itself needs only static hosting."""
from fastapi import FastAPI,Query
from fastapi.staticfiles import StaticFiles
import sqlite3
from contextlib import closing
app=FastAPI(title='AstroAcademia')
@app.get('/api/search')
def search(q:str=Query(min_length=1,max_length=100),limit:int=Query(30,ge=1,le=100)):
    with closing(sqlite3.connect('file:atlas.sqlite?mode=ro',uri=True)) as db:
        db.row_factory=sqlite3.Row
        return [dict(r) for r in db.execute("""
         SELECT * FROM (
           SELECT id,name,occupation,local,ut,place,rating,sun,moon,asc FROM featured
           UNION ALL
           SELECT p.id,p.name,p.occupation,p.local,p.ut,p.place,null,l.sun,l.moon,null
           FROM people p LEFT JOIN lahiri l ON p.id=l.id)
         WHERE instr(lower(name),lower(?))>0 LIMIT ?""",(q,limit))]
app.mount('/',StaticFiles(directory='dist',html=True),name='atlas')
