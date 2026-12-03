# Стиль портретов — промт (03.12)

Эталоны владелицы: style-reference-0312.webp (главный лист: 10 молодых лиц, «особенно нравится»), style-reference-0312-b.jpg
(разнообразие: тон кожи, тело, причёски, аксессуары; кроме второго портрета — задвоенный зрачок).

## Базовый стиль (в каждый запрос целиком)

Single bust portrait of one person, head, neck and shoulders, three-quarter view, chin slightly raised or tilted,
eyes glancing sideways or upward in a bored, dreamy, slightly sulky side-eye. Hand-drawn ink illustration on plain
white paper: fine scratchy pen linework, light cross-hatching, thin dry-brush texture, soft muted watercolor wash on
skin. Very large round eyes with big pale irises and small pupils, white visible around the iris, heavy upper lids,
dark smudgy shadows under the eyes, thick dark lashes; one clear pupil per eye. Small nose, small full lips, faint
freckles and rosy cheeks, long thin elegant neck, narrow shoulders. Hair drawn with many loose wiry strokes; thin
flyaway strands loop out far beyond the silhouette. Simple dark clothing sketched loosely and dissolving at the bottom
edge into scattered square pixel-glitch blocks; a few small pixel squares also float in the hair, tinted with the hair
color plus a cool blue-grey accent. Restrained palette: warm pale skin tones, ink black, sepia, one muted accent
(hair color). Whole head fully in frame with space above the hair, centered, no text, no border, no background.

## Переменная часть (перед стилем)

A [age] [gender] of [origin] heritage, [skin tone], [hair: color, texture, length, style], [build],
[0–2 accessories: gold hoops, beaded necklace, round glasses, choker, nose ring, braids with cuffs],
wearing [simple clothing].

## Возраст (обязательно словами про лицо и тело)

- 0–2: a toddler about 2, chubby round face, tiny nose, very large head relative to body, wispy hair, no makeup, no jewelry
- 3–5: a small child about 4, round face, short neck, button nose, no makeup
- 6–9: a child about 8, round soft face, small chin, short neck, childlike proportions, no makeup, gap-toothed
- 10–15: a young teenager about 13, soft unfinished features, rounder cheeks, slim childlike neck and shoulders, no makeup, no adult jewelry, slightly awkward
- 16–39: базовый стиль как есть
- 40–59: a middle-aged person about 50, fine lines around the eyes, slightly heavier jaw, a few grey strands
- 60+: an elderly person about 70, deep wrinkles, thin grey or white hair, loose skin under the jaw, same stylized eyes

## Правила серии

- Один человек на картинку, ракурс три четверти, взгляд в сторону/вверх.
- Пиксельный распад — только внизу и немного в волосах, лицо чистое.
- В конце: consistent with a single illustrated character series. Если генератор принимает образцы — 2–3 эталона.
- Детские и пожилые стадии одного человека — от готового взрослого портрета: те же волосы, тон и черты, меняется
  только строка возраста.
- Двойные зрачки, лишние пальцы, обрезанная макушка — перегенерировать.

## Итоговый промт листа из десяти (03.12, после проб владелицы)

Проблемы проб: «bored/sulky side-eye», «upward», «pale irises with small pupils» и сам эталон (огромные белки) дают
закатанные глаза; без «very large eyes» стиль уходит в реализм; пиксели — ровная плитка. Решение — ниже.
Как давать реф (ChatGPT/DALL·E): новый чат; картинка и текст одним сообщением; первой фразой — что брать из рефа
(только стиль / или личность человека для листа возрастов); два рефа — подписать «Image 1 — style, Image 2 — person».
Midjourney: --sref (стиль), --cref (персонаж), --sw/--cw.

Use the attached image ONLY as a style reference: copy its linework, hair strokes, paper texture, palette and pixel-glitch. Do NOT copy the people, their faces, or their eye direction.

A character sheet of ten separate bust portraits of ten different adults, arranged in a neat 5×2 grid on one sheet of plain white paper, evenly spaced with clear white gaps, no overlaps, no frames, no text, no labels. Each portrait shows head, neck and shoulders in three-quarter view, head turned slightly, chin level; every head fully in frame with space above the hair.

Calm, slightly aloof expression. Gaze directed horizontally to the side, at eye level, as if looking at someone just out of frame. Large stylized eyes (about one and a half times natural size); each iris is a big solid dark disc (brown, hazel, grey-green or dark grey) taking up about half of the visible eye, with a black pupil inside it; the iris sits at the side of the eye toward the direction of the gaze and is never hidden under the upper lid; some white of the eye visible only on the opposite side. Heavy upper lids, dark smudgy shadows under the eyes, thick lashes. No eye-rolling, no blank white eyes, no upward gaze.

Stylized, not realistic: simplified faces with few wrinkle lines (except for older people), light sketchy linework rather than detailed rendering. One shared hand-drawn ink style for all ten: fine scratchy pen linework, light cross-hatching, thin dry-brush texture, soft muted watercolor wash on skin. Hair drawn with many loose wiry strokes; thin flyaway strands loop out beyond the silhouette. Simple clothing sketched loosely and dissolving at the bottom edge into a ragged, broken glitch: scattered pixel shards of uneven sizes with white gaps between them, fading out irregularly, never a tidy grid or mosaic; a few small pixel squares float in the hair, tinted with that person's hair color plus a cool blue-grey accent. Restrained palette: ink black, sepia, natural skin tones from very light to very dark, one muted accent per person.

The ten people must look clearly different from each other in face shape, skin tone, body build, age and hairstyle:
1) [person — looking to the left]
2) [person — looking to the right]
… 10)

## Лист возрастов одного человека

Сначала разнообразные листы → выбрать типажи → по каждому лист возрастов со взрослым портретом как рефом
(«The attached image shows the person. Keep their identity…»). Семь стадий: 2, 4, 8, 13, 25, 50, 72 (или два листа:
дети 2/4/8/13 и взрослые 25/50/72). Дети — «must look clearly like children, never like small adults». Готовые листы —
ведущему: нарезка по стадиям portraitImage34 вместо доноров.
