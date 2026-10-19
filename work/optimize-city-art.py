from pathlib import Path
from PIL import Image,ImageChops,ImageStat
import re,json
sources=[Path('src/city-main.ts'),Path('src/city-core.ts'),Path('src/city-transport.ts'),Path('src/city-icons.ts'),Path('src/city-specialization-ui.ts')]
names=sorted(set(re.findall(r'[\w-]+\.png','\n'.join(p.read_text(encoding='utf-8') for p in sources))))
names=[name for name in names if (Path('public/art')/name).exists()]
report=[]
for name in names:
 p=Path('public/art')/name;out=p.with_suffix('.webp');im=Image.open(p).convert('RGBA');im.save(out,'WEBP',quality=92,method=6,exact=True)
 new=Image.open(out).convert('RGBA');assert im.size==new.size
 assert ImageChops.difference(im.getchannel('A'),new.getchannel('A')).getbbox() is None,name+' alpha changed'
 mask=im.getchannel('A').point(lambda v:255 if v>200 else 0)
 error=ImageStat.Stat(ImageChops.difference(im.convert('RGB'),new.convert('RGB')),mask=mask).mean
 assert max(error)<7,(name,error)
 report.append({'source':name,'output':out.name,'before':p.stat().st_size,'after':out.stat().st_size,'meanRGBError':error})
for p in sources:
 text=p.read_text(encoding='utf-8')
 for name in names:text=text.replace(name,name[:-4]+'.webp')
 if p.name=='city-specialization-ui.ts':text=text.replace('specialization-${mode}-v1.png','specialization-${mode}-v1.webp')
 p.write_text(text,encoding='utf-8')
Path('verification/quality-art-optimization.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps({'assets':len(report),'beforeBytes':sum(q['before'] for q in report),'afterBytes':sum(q['after'] for q in report)}))
