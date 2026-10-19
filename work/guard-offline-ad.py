from pathlib import Path
p=Path('src/city-main.ts');s=p.read_text(encoding='utf-8');s=s.replace("&&!!platform.sdk?.adv&&(view==='garages'", "&&platformUsable&&!cloudPending&&!!platform.sdk?.adv&&(view==='garages'")
s=s.replace('if(!sdk||!receipt||!canClaimOffline', 'if(cloudPending||!platformUsable||pauses.has(\'storage\')||!sdk||!receipt||!canClaimOffline')
p.write_text(s,encoding='utf-8')
