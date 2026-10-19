from pathlib import Path
p=Path('src/city-core.ts');s=p.read_text(encoding='utf-8');old='?COST_BALANCE.advancedFactor:1;const chapter=';assert s.count(old)==1;s=s.replace(old,'?(n.tier>=3?COST_BALANCE.lateAdvancedFactor:COST_BALANCE.advancedFactor):1;const chapter=');p.write_text(s,encoding='utf-8')
p=Path('src/city-main.ts');s=p.read_text(encoding='utf-8');s=s.replace("if(root.ads)adMetric(root.ads,'exit',Date.now());", "if(!pauses.has('storage'))mutate(s=>adMetric(adsState(s),'exit',Date.now()),false,true);")
s=s.replace("function render(){renderOfflineOffer();", "function render(){document.querySelectorAll<HTMLButtonElement>('.result-actions button').forEach(b=>b.disabled=rewardedVideo.busy||pendingStart);renderOfflineOffer();")
p.write_text(s,encoding='utf-8')
