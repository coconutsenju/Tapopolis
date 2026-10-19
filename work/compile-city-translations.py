from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
rows=json.loads((root/'work/city-copy-inventory.json').read_text(encoding='utf-8'))
translations={}
for path in sorted((root/'work').glob('city-en-*.txt')):
    for line in path.read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'):continue
        key,en=line.split('|',1)
        ru=rows[int(key)]['ru'] if key.isdecimal() else key
        assert en.strip() and not any('\u0400'<=c<='\u04ff' for c in en),line
        translations[ru]=en.strip()
(root/'src/city-en.json').write_text(json.dumps(translations,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
remaining=[r for r in rows if r['ru'] not in translations]
(root/'work/city-copy-remaining.json').write_text(json.dumps(remaining,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'translated':len(translations),'remaining':len(remaining)}))
