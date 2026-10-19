"""Download the user-selected soundtrack as a bundled game asset, with provenance."""
from pathlib import Path
from datetime import datetime,timezone
import hashlib,json,urllib.request

ROOT=Path(__file__).resolve().parents[1]
PAGE='https://opengameart.org/content/chills'
FILE='https://opengameart.org/sites/default/files/01_holiznacc0_-_chills_0.mp3'
source=ROOT/'work/audio-source';source.mkdir(exist_ok=True)
def fetch(url):
    request=urllib.request.Request(url,headers={'User-Agent':'Tapopolis soundtrack asset preparation'})
    with urllib.request.urlopen(request,timeout=60) as response:
        return response.read(),response.headers.get('Content-Type','')
page,_=fetch(PAGE)
assert b'CC0' in page and b'Holizna' in page and b'Chills' in page
(source/'holizna-chills-page.html').write_bytes(page)
data,content_type=fetch(FILE)
assert 'audio' in content_type and len(data)>1_000_000
target=ROOT/'public/audio/holizna-chills.mp3';target.write_bytes(data)
record={'title':'Chills','author':'Holizna','license':'CC0 1.0','licenseUrl':'https://creativecommons.org/publicdomain/zero/1.0/','sourcePage':PAGE,'sourceFile':FILE,'downloadedAt':datetime.now(timezone.utc).isoformat(),'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'modifications':'None; original MP3 bundled locally. Playback volume is adjustable.'}
(ROOT/'public/audio/holizna-chills-source.json').write_text(json.dumps(record,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(record,indent=2))
