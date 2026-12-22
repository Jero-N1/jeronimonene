"""Optimiza las fotos de los proyectos: img/*.jpg -> v3/img/p/*-{900,1900}.webp
Uso: python3 v3/_fuente/imagenes.py   (solo procesa las que faltan)"""
import json, os
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); V3 = os.path.dirname(AQUI); ORIGEN = os.path.join(os.path.dirname(V3), 'img')
# nombre nuevo: (archivo, recorte en fracciones izq, arr, der, aba)
RECORTES = {'interwind-plaza': ('interwind-hero', (.12, 0, 1, 1)), 'interwind-interior': ('interwind-photos', (.004, .01, .352, .99))}
nombres = []
for p in json.load(open(os.path.join(AQUI, 'proyectos.json'))):
    nombres += [p['portada']] + [i[0] for i in p['imagenes']]
medidas = {}
for n in dict.fromkeys(nombres):
    arch, caja = RECORTES.get(n, (n, None))
    im = Image.open(os.path.join(ORIGEN, arch + '.jpg')).convert('RGB')
    if caja: im = im.crop(tuple(round(c * d) for c, d in zip(caja, im.size * 2)))
    medidas[n] = im.size
    for w in (900, 1900):
        sal = os.path.join(V3, 'img/p', f'{n}-{w}.webp')
        if os.path.exists(sal): continue
        a = min(w, im.width); im.resize((a, round(im.height * a / im.width)), Image.LANCZOS).save(sal, quality=78, method=6)
json.dump(medidas, open(os.path.join(AQUI, 'medidas.json'), 'w'), indent=1)
