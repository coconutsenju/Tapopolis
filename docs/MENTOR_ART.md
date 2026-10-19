# Наставник Максим: арт и анимация

Создан встроенным ImageGen; CLI/API fallback не использовался.

Файл: `public/art/mentor-maxim-atlas-v1.png`. Размер 1448 × 1086, RGBA с прозрачным фоном; альфа проверена от 0 до 255. Атлас 4 × 3, ячейки 362 × 362. Исходник сохранён в каталоге generated_images.

Фактические кадры: 0–3 — ожидание и моргание; 4–7 — четыре формы рта; 8 — объясняющий жест ладонью; 9 — указание; 10 — одобрение; 11 — спокойная поза. Порядок третьей строки в результате отличается от запрошенного; проигрыватель использует фактические позы.

Персонаж включён в первые шаги, результат смены, справочник и объяснения новых возможностей. Жест зависит от шага, смена оставшейся работы не повторяет реплику. Используется общий цикл отрисовки игры. На мобильном экране учебное поле увеличивается, а карточка располагается с другой стороны от цели.

По просьбе пользователя озвучка полностью удалена. Сохранённое предпочтение голоса удаляется, а незавершённая реплика прежней версии отменяется при загрузке.

Анимация переработана: одна неизменная поза на шаг, плавный переход жеста за 650 мс, редкое моргание только в области глаз спокойного кадра. Циклические кадры рта, покачивание корпуса и автоматические возвраты из жеста убраны. Портрет закреплён сверху карточки, чтобы обновление текста не двигало персонажа.

Четыре теста проверяют удержание позы, небольшой участок моргания, плавный переход и отсутствие кнопок озвучки. Промпт ниже сохранён как история создания исходного атласа; кадры речи сейчас не используются.

## Точный промпт генерации

Use case: stylized-concept. Asset type: production transparent animation sprite atlas for a photorealistic city logistics incremental game, ONE consistent male tutorial mentor. Create a perfectly regular 4-column by 3-row sprite sheet, landscape canvas, exactly 12 separate waist-up portraits of the SAME man, one portrait in each equal-size cell. True transparent background. Each cell has ample transparent margins; no touching or overlapping cells. Camera, scale, head position, torso position, lighting, clothing, proportions and identity MUST remain identical across all cells. The man is a friendly competent 40-year-old city transport dispatcher, short dark brown hair with a little grey, neatly trimmed short beard, approachable face with realistic anatomy, wearing a fitted dark navy logistics work jacket with subtle champagne-gold piping over a slate-blue shirt, small communication headset with discreet microphone. Hands and forearms visible inside each cell. Photorealistic premium game character render with realistic skin, fabric and hands; NOT cartoon, not chibi, not toy, not flat illustration. Soft warm studio light from upper left and subtle cool rim light. Exact layout: row 1, columns 1-4: idle neutral small smile eyes open, subtle breathing pose eyes open, SAME pose with eyes closed in a natural blink, eyes open again. Row 2, columns 1-4: talking to player while torso and head stay anchored — lips gently closed, mouth softly open forming ah, lips rounded forming oh, mouth slightly open forming ee; eyebrows convey friendly explanation. Row 3, columns 1-4: calm relaxed pose, right forearm half-raised in explanation, right hand pointing to viewer's RIGHT with index finger, warm approving thumbs-up. Pointing arm never goes outside its cell. Upper-body crop at waist, complete head and hands visible. All frames align at the same eye-line and waist-line. No text, no numbers, no labels, no panels, no grid lines, no badges, no watermarks, no background or floor. Subject fills about 80% of each cell height with 10% transparent padding all around. This is one animation atlas, not a collage of different people.

