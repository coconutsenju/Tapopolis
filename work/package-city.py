"""Package the current city only. Originals and the legacy prototype stay in the workspace."""
from pathlib import Path
import hashlib,json,re,shutil,zipfile

root=Path(__file__).resolve().parents[1]
dist=root/'dist'
assert (dist/'index.html').is_file(),'Run pnpm build first'
sources=list((root/'src').glob('city*.json'))+list((root/'src').glob('city*.ts'))+list((root/'src').glob('city*.css'))
assert max(p.stat().st_mtime for p in sources)<(dist/'index.html').stat().st_mtime,'Build is older than source: run pnpm build'
files={Path('index.html')}
pending=[Path('index.html')]
while pending:
    relative=pending.pop()
    text=(dist/relative).read_text(encoding='utf-8')
    for name in re.findall(r'[\w-]+\.(?:js|css|ttf|woff2?)',text):
        candidate=Path('assets')/name
        if (dist/candidate).is_file() and candidate not in files:
            files.add(candidate)
            if candidate.suffix in ('.js','.css'):pending.append(candidate)

source='\n'.join(p.read_text(encoding='utf-8') for p in sources)
for name in set(re.findall(r'[\w-]+\.(?:webp|svg)',source)):
    if (root/'public/art'/name).is_file():files.add(Path('art')/name)
for mode in ['precision','area','automation']:files.add(Path('art')/f'specialization-{mode}-v1.webp')
for i in range(1,4):files.add(Path('audio')/f'real-bottle-water-v5-{i}.wav')
for cue in ['tab','purchase','unlock','start']:files.add(Path('audio')/f'ui-{cue}-v1.wav')
files.add(Path('audio/holizna-chills.mp3'))
files.add(Path('audio/holizna-chills-source.json'))
files.add(Path('audio/ATTRIBUTION.md'))
files.add(Path('fonts/OFL.txt'))
files.add(Path('third-party/decimaljs-MIT.txt'))
for relative in files:assert (dist/relative).is_file(),f'Missing required build asset: {relative}'
files.add(Path('art/tapopolis-icon-v1.png'))
assert (dist/'art/tapopolis-icon-v1.png').is_file()
assert not any('legacy' in str(p) or p.suffix=='.png' and p.name!='tapopolis-icon-v1.png' for p in files)
fingerprint=hashlib.sha256(b''.join(str(p).encode()+ (dist/p).read_bytes() for p in sorted(files))).hexdigest()[:12]
destination=root/'release'/f'dream-city-quality-{fingerprint}'
destination.mkdir(parents=True,exist_ok=True)
assert destination.resolve().is_relative_to((root/'release').resolve())
report=[]
for relative in sorted(files):
    target=destination/relative;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(dist/relative,target)
    report.append({'path':relative.as_posix(),'bytes':target.stat().st_size,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()})
archive=destination.with_suffix('.zip')
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for relative in sorted(files):z.write(destination/relative,relative.as_posix())
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert 'index.html' in z.namelist()
    assert len(z.namelist())==len(files)
result={'directory':str(destination),'archive':str(archive),'files':report,'unpackedBytes':sum(q['bytes'] for q in report),'zipBytes':archive.stat().st_size,'status':'local draft; real Yandex SDK and physical devices still need validation'}
(root/'verification/quality-release.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in result.items() if k!='files'},ensure_ascii=False))
