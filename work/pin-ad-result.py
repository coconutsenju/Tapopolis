from pathlib import Path
p=Path('src/city-results-ui.ts');s=p.read_text(encoding='utf-8');old='return `<div class="result-icon">';assert s.count(old)==1;s=s.replace(old,'return `<div class="result-body"><div class="result-icon">').replace('<div class="result-actions">','</div><div class="result-actions">');p.write_text(s,encoding='utf-8')
