from pathlib import Path
p=Path('src/city-tree.ts');s=p.read_text(encoding='utf-8');s=s.replace("${changes.length?changes.join('<br>'):preview.total}","<span class=\"node-detail\">${changes.length?changes.join('<br>'):preview.total}</span>")
s=s.replace('class="secondary node-max" data-buy=', 'class="secondary node-max" '+"${max.ranks>1?'':'hidden'}"+' data-buy=')
p.write_text(s,encoding='utf-8')
p=Path('src/city-upgrade-preview.ts');s=p.read_text(encoding='utf-8').replace("'critical','echo'","'execute','critical','echo'");p.write_text(s,encoding='utf-8')
