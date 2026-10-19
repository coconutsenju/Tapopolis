from pathlib import Path
p=Path('src/city-main.ts');s=p.read_text(encoding='utf-8')
old="(received,error)=>{showSummary();if(pauses.has('storage'))return;";assert s.count(old)==1;s=s.replace(old,"(received,error)=>{if(cloudPending||pauses.has('storage'))return;showSummary();")
old="cloud?.accept(remote);cloud?.queue(JSON.stringify(root));cloudPending=false;";assert s.count(old)==1;s=s.replace(old,"pendingStart=false;pauses.delete('ad-start');if(useRemote&&state.run)pauses.add('manual');cloud?.accept(remote);cloud?.queue(JSON.stringify(root));cloudPending=false;")
old="toast('Город выбран. Резервные копии сохранены.');void cloud?.flush();";assert s.count(old)==1;s=s.replace(old,"toast('Город выбран. Резервные копии сохранены.');if(useRemote&&root.challenges?.active&&state.run)showTrialReady(root.challenges.active.id,true);void cloud?.flush();")
p.write_text(s,encoding='utf-8')
