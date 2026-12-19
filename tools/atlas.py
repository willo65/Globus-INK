"""Build the GLOBUS plate from geographic data. Usage: python tools/atlas.py CACHE
Requires NumPy, Pillow, pyshp and DejaVu Sans Condensed on Debian.
Raw sources remain in CACHE, outside the published site.
"""
import hashlib, json, sys, urllib.request
from pathlib import Path
import numpy as np
import shapefile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True, parents=True)
earth = "https://naturalearth.s3.amazonaws.com/"
sources = {
    "land.zip": (earth+"50m_physical/ne_50m_land.zip","0b8e670cf80dce9cbebe2a193bc44ba5602758c22e1fa603980553646d7ff162"),
    "glaciated_areas.zip": (earth+"50m_physical/ne_50m_glaciated_areas.zip","f48644b4523482501bcd380c4b7345ba574ab79b87df753447d772ea239b7daf"),
    "lakes.zip": (earth+"50m_physical/ne_50m_lakes.zip","f28d42c286d96b57a17aac2cbeb432f8c65532c20063495711fbc64e24666df3"),
    "historic.zip": (earth+"10m_physical/ne_10m_lakes_historic.zip","f82fb212a4e472fcfd43afb78b37b20792987cda4aa239aab6818e4b0fb713ac"),
    "rivers_lake_centerlines.zip": (earth+"50m_physical/ne_50m_rivers_lake_centerlines.zip","c607d9d7e7702827a7996fff6dc17b87a338c5ed3b52d12c402e0c9669cc7b56"),
    "countries.json": ("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson","3e458fc036ad0a66411f2c1e6cac49c5d7bfb81cb1123bc513b22511a2b7fdeb"),
    "ETOPO5.DAT": ("https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO5/TOPO/ETOPO5/ETOPO5.DAT","471d3dd534144aa9a6551fe3e76320a06a45dade6fd8d45f7d6ad981d59f93c3")
}
for name,(url,digest) in sources.items():
    path=cache/name
    if not path.exists():
        urllib.request.urlretrieve(url,path)
    if hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
        raise ValueError("Review changed input: "+name)

W,H=4320,2160
def xy(lon,lat):
    return round((180+lon)*12), round((90-lat)*12)

def parts(layer):
    with shapefile.Reader(str(cache/(layer+'.zip'))) as src:
        for row in src.iterShapeRecords():
            shp=row.shape
            for i,j in zip(shp.parts,list(shp.parts[1:])+[len(shp.points)]):
                yield row.record,[xy(*p) for p in shp.points[i:j]]

# Indexed inks. Generalize the relief to distinct tints at globe scale.
z=np.roll(np.fromfile(cache/'ETOPO5.DAT',dtype='>i2').reshape(H,W),W//2,axis=1)
z=np.array(Image.fromarray(np.maximum(z,0).astype('float32')).resize((1440,720)).resize((W,H)))
water='#8dbed1'
ink='#38382d'
river='#487c87'
plate=Image.new('RGB',(W,H),water)
coast=Image.new('L',(W,H))
edges=ImageDraw.Draw(coast)
for _,ring in parts('land'):
    # Clockwise exterior rings have positive area in screen coordinates.
    area=sum(x*v-u*y for (x,y),(u,v) in zip(ring,ring[1:]))
    edges.polygon(ring,255 if area>0 else 0)
terrain=Image.new('RGB',(W,H),'#edda98')
for condition,tint in [(z<230,'#bbca89'),(z>=1000,'#e99353'),(z>=3000,'#bf5836')]:
    mask=Image.fromarray(condition)
    terrain.paste(tint,mask=mask)
for height in (1000,3000):
    mask=Image.fromarray(z>=height).convert('L')
    edge=Image.fromarray(np.array(mask)>np.array(mask.filter(ImageFilter.MinFilter(3))))
    terrain.paste('#b86938',mask=edge)
terrain.paste('#eae7ce',(0,12*150,W,H))
plate.paste(terrain,mask=coast)
d=ImageDraw.Draw(plate,'RGBA')
for _,ring in parts('glaciated_areas'):
    if min(y for x,y in ring)<480:d.polygon(ring,fill='#ebe8d1')
for _,ring in parts('land'):
    d.line(ring,fill='#394f45',width=2)
for r,line in parts('rivers_lake_centerlines'):
    if r[0]<=5 and 'Lake' not in r[1]:
        d.line(line,fill=river,width=2 if r[0]<=2 else 1)
for layer in ('lakes','historic'):
    for r,ring in parts(layer):
        if (layer=='historic') != ('Aral' in r[2]):continue
        d.polygon(ring,fill=water,outline='#395d60')

# Trace shared land edges of former union republics against their neighbors.
# No internal borders or contemporary country outlines are printed.
republics=set('RUS KAZ KGZ TJK TKM UZB LVA LTU EST GEO ARM AZE UKR BLR MDA'.split())
groups=[set(),set()]
for obj in json.loads((cache/'countries.json').read_text())['features']:
    geo=obj['geometry']
    if not geo:continue
    edges=groups[int(obj['properties']['ADM0_A3'] in republics)]
    polygons=geo['coordinates'] if geo['type']=='MultiPolygon' else [geo['coordinates']]
    for poly in polygons:
        for ring in poly:
            for a,b in zip(ring,ring[1:]):
                edges.add(tuple(sorted((tuple(a),tuple(b)))))
for a,b in sorted(groups[0]&groups[1]):
    x,y=xy(*a)
    d.line([(x,y),xy(*b)],fill='#972138',width=6)
    d.ellipse((x-3,y-3,x+3,y+3),fill='#972138')

def font(size,style='-Bold'):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed'+style+'.ttf',size)
for y in range(10,180,10):
    d.line((0,y*12,W,y*12),fill=(41,39,31,172),width=2 if y in (70,90) else 1)
for i in range(360):
    x=i*12
    if i%15==0:
        d.line((x,0,x,H),fill=(41,39,31,170),width=1)
        d.text((x+4,837),str((i+180)%360),font=font(17),anchor='ls',fill=ink)
    d.line((x,840,x,840-(10 if i%5==0 else 5)),fill=ink)
for lon in range(-150,180,60):
    for lat in [-60,-40,-20,0,40,60]:
        x,y=xy(lon,lat)
        d.text((x+4,y-3),str(abs(lat)),font=font(14),anchor='ls',fill=ink)

for lon,lat,label,size in [
 (-157,11,'Т И Х И Й',29),(-135,-17,'О К Е А Н',28),(161,24,'Т И Х И Й',24),(164,1,'О К Е А Н',23),
 (-38,26,'А Т Л А Н Т И Ч Е С К И Й',19),(-29,6,'О К Е А Н',20),(-17,-28,'А Т Л А Н Т И Ч Е С К И Й',17),(-14,-35,'О К Е А Н',18),
 (77,-17,'И Н Д И Й С К И Й',21),(80,-25,'О К Е А Н',22),(-169,56,'БЕРИНГОВО МОРЕ',14),
 (63,14,'АРАВИЙСКОЕ МОРЕ',12),(-75,15,'КАРИБСКОЕ МОРЕ',12),(133,-36,'БОЛЬШОЙ АВСТРАЛИЙСКИЙ ЗАЛИВ',11),
 (16,76,'СЕВЕРНЫЙ ЛЕДОВИТЫЙ ОКЕАН',20),(0,-78,'А Н Т А Р К Т И Д А',28)]:
    d.text(xy(lon,lat),label,font=font(size,'-BoldOblique'),anchor='mm',fill='#2c5567' if lat!=-78 else ink)
# Selected Russian place names, including period forms. No mission attribution.
cities="""37.62 55.75 Москва
30.32 59.94 Ленинград
30.52 50.45 Киев
44.51 48.71 Волгоград
60.6 56.84 Свердловск
82.93 55.03 Новосибирск
104.3 52.29 Иркутск
131.9 43.1 Владивосток
129.73 62.03 Якутск
158.65 53.02 Петропавловск
69.24 41.31 Ташкент
76.94 43.25 Алма-Ата
49.9 40.4 Баку
-0.1 51.5 Лондон
2.35 48.86 Париж
13.4 52.52 Берлин
12.5 41.9 Рим
-3.7 40.42 Мадрид
28.98 41.01 Стамбул
51.4 35.7 Тегеран
116.4 39.9 Пекин
121.47 31.23 Шанхай
139.69 35.68 Токио
106.9 47.9 Улан-Батор
77.2 28.6 Дели
72.88 19.08 Бомбей
88.36 22.57 Калькутта
100.5 13.75 Бангкок
106.8 -6.2 Джакарта
120.98 14.6 Манила
151.2 -33.87 Сидней
115.86 -31.95 Перт
130.84 -12.46 Дарвин
174.77 -41.29 Веллингтон
31.24 30.04 Каир
3.06 36.75 Алжир
-7.59 33.57 Касабланка
-17.45 14.69 Дакар
3.4 6.45 Лагос
32.56 15.5 Хартум
38.74 9.03 Аддис-Абеба
36.82 -1.29 Найроби
15.3 -4.32 Киншаса
18.42 -33.92 Кейптаун
28.04 -26.2 Йоханнесбург
47.51 -18.88 Тананариве
-149.9 61.22 Анкоридж
-123.12 49.28 Ванкувер
-122.42 37.77 Сан-Франциско
-118.24 34.05 Лос-Анджелес
-95.37 29.76 Хьюстон
-87.63 41.88 Чикаго
-74 40.71 Нью-Йорк
-77.04 38.91 Вашингтон
-73.57 45.5 Монреаль
-157.86 21.31 Гонолулу
-99.13 19.43 Мехико
-82.37 23.11 Гавана
-66.9 10.48 Каракас
-74.07 4.71 Богота
-77.04 -12.05 Лима
-60.02 -3.1 Манаус
-47.88 -15.79 Бразилиа
-43.17 -22.91 Рио-де-Жанейро
-70.67 -33.45 Сантьяго
-58.38 -34.6 Буэнос-Айрес
-21.94 64.15 Рейкьявик"""
boxes=[]
for row in cities.splitlines():
    lon,lat,label=row.split(' ',2)
    x,y=xy(float(lon),float(lat))
    face=font(17 if label=='Москва' else 14)
    for dx,dy,anchor in [(7,-8,'lm'),(7,10,'lm'),(-7,-8,'rm'),(-7,10,'rm')]:
        l,t,r,b=d.textbbox((x+dx,y+dy),label,font=face,anchor=anchor)
        if l<0 or r>=W or any(l<R and r>L and t<B and b>T for L,T,R,B in boxes):continue
        boxes.append((l-2,t-2,r+2,b+2))
        d.text((x+dx,y+dy),label,font=face,anchor=anchor,fill='#25231c',stroke_width=1,stroke_fill=(244,226,177,156))
        d.ellipse((x-4,y-4,x+4,y+4),fill='#f5dfac',outline=ink,width=2)
        break

# Guard against incorrectly filling enclosed seas and shifting the DEM.
def is_water(lon,lat):
    red,green,blue=plate.getpixel(xy(lon,lat))
    return blue>red and green>red

for site in [(1,1),(51.5,41.5),(60.5,45.5),(-142,12),(83,-12)]:
    assert is_water(*site), site
for site in [(11,22),(90.5,51.7),(-101,34),(133,-25)]:
    assert not is_water(*site), site
assert z[12*(90-32),12*(180+87)]>3000
plate.save(Path(__file__).resolve().parents[1]/'dist'/'atlas.webp',quality=87,method=6)
