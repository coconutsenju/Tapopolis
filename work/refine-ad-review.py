from pathlib import Path
p=Path('work/ad-review.html');s=p.read_text(encoding='utf-8')
s=s.replace("+'<button data-action=\"close\">Закрыть</button>","+'<button data-action=\"blurclose\">Закрыть при потере фокуса</button><button data-action=\"close\">Закрыть</button>")
s=s.replace('const c=current;popup.close();','const c=current;if(action===\'blurclose\')window.dispatchEvent(new Event(\'blur\'));popup.close();')
s=s.replace('<button data-time>Часы +3 минуты</button>','<button data-time>Часы +3 минуты</button><button data-focus>Вернуться в окно</button>')
s=s.replace("bar.querySelector('[data-time]').onclick=()=>offset+=180000;", "bar.querySelector('[data-time]').onclick=()=>offset+=180000;bar.querySelector('[data-focus]').onclick=()=>window.dispatchEvent(new Event('focus'));")
p.write_text(s,encoding='utf-8')
