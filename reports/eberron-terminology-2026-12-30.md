# Проверка терминологии Эберрона

30 декабря 2026 года · Кит Бейкер · 76 статей

Для всех 76 статей проверены URL и контрольные суммы отдельных снимков оригиналов. Проверка учитывала все 21 064 заполненные записи [основного словаря](../translation-glossary.md) и доступные русско-английские пары из более ранних переводов сайта. Саму статью, черновики и материалы с более поздней или совпадающей датой в её примеры не включали.

Изменено 59 строк в 30 статьях. Остальные 46 статей оставлены без правок. Это проверка терминологии с повторной сверкой и вычиткой затронутых мест. Семь исправлений имени Занатара в статьях о варварах и бардах были внесены до этой проверки и в число изменённых строк не входят.

## Результаты

- Воспроизведение старой ошибки в памяти на двух оригиналах дало семь замечаний по имени Xanathar. В текущих текстах Эберрона «Ксанатар» не встречается.
- В итоговой проверке по категории нет блокирующих ошибок. Программа выдала 215 предупреждений в 63 статьях. После сверки по контексту эти варианты оставлены. Отдельно от предупреждений программа перечисляет 8 011 неоднозначных совпадений (включая повторы между статьями) в `coverage.review`. Это подсказки для редактора. Их разбирали по группам и контекстам, без индивидуального заключения по каждому совпадению.
- Проверка публикации в режиме `check` прошла для всех 76 статей. Изменений файлов и реестров при повторной регистрации не требуется. Сборка и выкладка не выполнялись.

## Редакторские решения

- Для *party* в значении группы персонажей принят словарный вариант «группа». Боевые отряды, званые вечера и прогулочные суда определяются по контексту.
- Словарные значения *overlord* обозначают правителей Забытых Королевств. В Эберроне Владыки-демоны отличаются от Владык Сонма. Аналогично *fiend* обозначает тип существа, а *celestial* может означать небожителя, помимо названия языка.
- *Multiattack* в блоке параметров пятой редакции — «Мультиатака». Словарная «Множественная атака» относится к черте D&D 3.5. *Sp* у шулассакаров означает способность, подобную заклинанию, и передаётся сокращением «Сп».
- Сохранены принятые в серии названия «Демонические пустоши», «Теневые топи», «Ламанния» и «Владыки Пыли». В части более старых публикаций встречаются другие варианты. Названия англоязычных книг, например *Exploring Eberron*, не требуют замены каждого слова внутри заглавия.
- Для названий заклинаний использованы [перечни SRD 5.1](../src/content/posts/translations/srd-51-class-spell-lists.mdx) и [разбор искусника](../src/content/posts/translations/tribality-unearthed-arcana-artificer-breakdown-part-two.mdx). Для Повелителя Клинков проверен [более ранний перевод Бейкера](../src/content/posts/translations/keith-baker-eberron-playing-warforged.mdx).
- Части слова, формы склонения, перевод одним словом вместо нескольких и русские пояснения перед английским названием распознаются приближённо. Программа не устанавливает тождество персонажей или значений по одному похожему написанию.

## По статьям

«Словарь» показывает число записей, отобранных по снимку, названию и английским пояснениям. «Примеры» показывает число английских терминов, для которых нашлись более ранние переводы. «Сигналы» показывает число предупреждений после правок. Номера строк относятся к MDX на дату сверки.

| Статья | Словарь | Примеры | Сигналы | Итог сверки |
| --- | ---: | ---: | ---: | --- |
| [Редкие вопросы. Адепты и божественное ремесло](../src/content/posts/eberron/adepts-and-divine-artifice.mdx) · [оригинал](https://keith-baker.com/ifaq-adepts) | 286 | 247 | 5 | Заклинательный фокус, «Усиление способностей» (строки 35, 53) |
| [Редкие вопросы. Воздушные корабли и Арканикс](../src/content/posts/eberron/airships-and-arcanix.mdx) · [оригинал](https://keith-baker.com/ifaq-airships) | 242 | 176 | 3 | Без правок |
| [Редкие вопросы. Магическая фотография](../src/content/posts/eberron/arcane-photography.mdx) · [оригинал](https://keith-baker.com/ifaq-photography) | 132 | 107 | 1 | Без правок |
| [На полях. Конкордианцы Аурума](../src/content/posts/eberron/aurum-concordians.mdx) · [оригинал](https://keith-baker.com/sidebar-aurum) | 362 | 261 | 1 | Без правок |
| [Редкие вопросы. «Бэгмон» и «Завоеватель»](../src/content/posts/eberron/bagmon-and-conqueror.mdx) · [оригинал](https://keith-baker.com/ifaq-bagmon) | 134 | 115 | 1 | Без правок |
| [Драконьи метки. Варвар](../src/content/posts/eberron/barbarians.mdx) · [оригинал](https://keith-baker.com/barbarians) | 387 | 373 | 8 | Без правок |
| [Драконьи метки. Бард](../src/content/posts/eberron/bards.mdx) · [оригинал](https://keith-baker.com/bards) | 316 | 336 | 2 | Группа искателей приключений (строки 90, 100) |
| [Чудовища Эберрона. Бодак](../src/content/posts/eberron/bodak.mdx) · [оригинал](https://keith-baker.com/bodak) | 453 | 405 | 8 | Группа искателей приключений (строка 67) |
| [Редкие вопросы. Спрятанные сокровища Эберрона](../src/content/posts/eberron/buried-treasures.mdx) · [оригинал](https://keith-baker.com/ifaq-buried-treasures) | 360 | 265 | 3 | Группа искателей приключений (строка 33) |
| [Редкие вопросы. Умеют ли кованые плакать?](../src/content/posts/eberron/can-warforged-cry.mdx) · [оригинал](https://keith-baker.com/ifaq-can-warforged-cry) | 54 | 49 | 0 | Без правок |
| [Редкие вопросы. Искусники Дакана?](../src/content/posts/eberron/dhakaani-artificers.mdx) · [оригинал](https://keith-baker.com/ifaq-volaar) | 68 | 65 | 0 | Без правок |
| [Драконьи метки. Искусник](../src/content/posts/eberron/dm-artificer.mdx) · [оригинал](https://keith-baker.com/dm-artificer) | 330 | 314 | 1 | «Тайное оружие», инструменты ремесленника, группа (строки 33, 39, 55, 81, 83) |
| [Размышления об Эберроне. Снятся ли кованым железные защитники?](../src/content/posts/eberron/do-warforged-dream-of-iron-defenders.mdx) · [оригинал](https://keith-baker.com/eberron-thoughts-do-warforged-dream-of-iron-defenders) | 120 | 117 | 0 | Без правок |
| [Драконьи метки. Ночные карги и кошмары](../src/content/posts/eberron/dragonmark-night-hags-and-nightmares.mdx) · [оригинал](https://keith-baker.com/dm-night-hags) | 294 | 239 | 3 | Фокусирующий предмет (строка 42) |
| [Редкие вопросы. Дома и политика](../src/content/posts/eberron/dragonmarked-houses-and-politics.mdx) · [оригинал](https://keith-baker.com/ifaq-houses-and-politics) | 265 | 198 | 0 | Фокусирующие предметы, крепости-кузницы (строка 68) |
| [Редкие вопросы. Дома с драконьими метками на войне](../src/content/posts/eberron/dragonmarked-houses-at-war.mdx) · [оригинал](https://keith-baker.com/ifaq-dm-war) | 164 | 108 | 0 | Без правок |
| [Драконьи метки. Аасимары](../src/content/posts/eberron/dragonmarks-aasimar.mdx) · [оригинал](https://keith-baker.com/dragonmarks-aasimar) | 227 | 181 | 2 | Лучистый урон и лучистая энергия (строки 32, 38, 51) |
| [Драконьи метки. Перевёртыши](../src/content/posts/eberron/dragonmarks-changelings.mdx) · [оригинал](https://keith-baker.com/dragonmarks-changelings) | 461 | 414 | 5 | Группа искателей приключений (строка 37) |
| [Драконьи метки. Дроу, дварфы и не только! 21 августа 2014 года](../src/content/posts/eberron/dragonmarks-drow-dwarves-and-more.mdx) · [оригинал](https://keith-baker.com/dragonmarks-82114-drow-dwarves-and-more) | 284 | 251 | 3 | Группа искателей приключений (строки 3, 22, 28) |
| [Драконьи метки. Дроу](../src/content/posts/eberron/dragonmarks-drow.mdx) · [оригинал](https://keith-baker.com/dragonmarks-drow) | 273 | 245 | 2 | Без правок |
| [Драконьи метки за 31 мая. Дварфы](../src/content/posts/eberron/dragonmarks-dwarves.mdx) · [оригинал](https://keith-baker.com/dragonmarks-531-the-dwarves) | 339 | 222 | 2 | Без правок |
| [Драконьи метки. Самоцветные драконы, самоцветные драконорождённые и гиты!](../src/content/posts/eberron/dragonmarks-gem-dragons.mdx) · [оригинал](https://keith-baker.com/dm-gem-dragons) | 276 | 306 | 2 | Без правок |
| [Драконьи метки. Гноллы и Знирский пакт](../src/content/posts/eberron/dragonmarks-gnolls-and-the-znir-pact.mdx) · [оригинал](https://keith-baker.com/dm-gnolls) | 331 | 296 | 4 | Без правок |
| [Драконьи метки. Гоблины](../src/content/posts/eberron/dragonmarks-goblins.mdx) · [оригинал](https://keith-baker.com/dragonmarks-goblins) | 607 | 576 | 11 | Без правок |
| [Драконьи метки. Карги Эберрона](../src/content/posts/eberron/dragonmarks-hags-of-eberron.mdx) · [оригинал](https://keith-baker.com/dragonmarks-hags) | 334 | 290 | 5 | Без правок |
| [Драконьи метки. Полурослики](../src/content/posts/eberron/dragonmarks-halflings.mdx) · [оригинал](https://keith-baker.com/dragonmarks-halflings) | 456 | 432 | 4 | Без правок |
| [Драконьи метки. Ликантропы](../src/content/posts/eberron/dragonmarks-lycanthropes.mdx) · [оригинал](https://keith-baker.com/dragonmarks-lycanthropes) | 396 | 365 | 5 | Группа, кеч, первое упоминание колдуна (строки 37, 91, 125, 133) |
| [Драконьи метки. Орки и гааш’кала](../src/content/posts/eberron/dragonmarks-orcs-and-the-ghaashkala.mdx) · [оригинал](https://keith-baker.com/dragonmarks-orcs-and-the-ghaashkala) | 515 | 431 | 6 | «Животное-посланник», алхимический сосуд (строки 47, 81) |
| [Драконьи метки. Свирфнеблины](../src/content/posts/eberron/dragonmarks-svirfneblin.mdx) · [оригинал](https://keith-baker.com/dm-svirfneblin) | 167 | 154 | 5 | Без правок |
| [Драконьи метки. Тифлинги](../src/content/posts/eberron/dragonmarks-tieflings.mdx) · [оригинал](https://keith-baker.com/dragonmarks-tieflings) | 325 | 300 | 3 | Без правок |
| [Редкие вопросы. Драконьи осколки и Дом Тарашк](../src/content/posts/eberron/dragonshards-and-tharashk.mdx) · [оригинал](https://keith-baker.com/ifaq-dragonshards) | 113 | 101 | 2 | Фокусирующие предметы (строка 31) |
| [Редкие вопросы. Сны и куори](../src/content/posts/eberron/dreams-and-quori.mdx) · [оригинал](https://keith-baker.com/ifaq-dreams) | 328 | 298 | 4 | Без правок |
| [Редкие вопросы. Пиво, блюда дня и прохладительные напитки в Эберроне](../src/content/posts/eberron/drinks-in-eberron.mdx) · [оригинал](https://keith-baker.com/ifaq-soft-drinks) | 132 | 87 | 0 | Без правок |
| [Редкие вопросы. Эльфы и мопсы](../src/content/posts/eberron/elves-and-pugs.mdx) · [оригинал](https://keith-baker.com/ifaq-elves-and-pugs) | 218 | 155 | 1 | Группа искателей приключений (строка 34) |
| [Редкие вопросы. Эльфийский язык](../src/content/posts/eberron/elvish.mdx) · [оригинал](https://keith-baker.com/ifaq-elvish) | 195 | 175 | 4 | Владыки-демоны (строка 55) |
| [Частые вопросы. Перевёртыши](../src/content/posts/eberron/faq-changelings.mdx) · [оригинал](https://keith-baker.com/faq-changelings) | 383 | 348 | 1 | Дыхательное оружие, фокусирующие предметы, «Личное убежище», первые упоминания заклинаний (строки 29, 105, 123, 125, 129, 133) |
| [Редкие вопросы. Статуэтки чудесной силы](../src/content/posts/eberron/figurines-of-wondrous-power.mdx) · [оригинал](https://keith-baker.com/ifaq-figurines) | 175 | 158 | 1 | Без правок |
| [Редкие вопросы. «Сокровищница драконов Физбана» и Эберрон](../src/content/posts/eberron/fizbans-treasury.mdx) · [оригинал](https://keith-baker.com/ifaq-fizbans) | 240 | 235 | 2 | Без правок |
| [Из архива. Сфинксы Эберрона](../src/content/posts/eberron/flashback-sphinxes-of-eberron.mdx) · [оригинал](https://keith-baker.com/flashback-sphinxes-of-eberron) | 431 | 404 | 3 | Без правок |
| [Редкие вопросы. Галифар — одна нация или пять?](../src/content/posts/eberron/galifar-one-nation-or-five.mdx) · [оригинал](https://keith-baker.com/ifaq-1-or-5) | 133 | 89 | 0 | Без правок |
| [Редкие вопросы. Голиафы в Эберроне](../src/content/posts/eberron/goliaths.mdx) · [оригинал](https://keith-baker.com/goliaths) | 300 | 276 | 2 | Без правок |
| [Чудовища Эберрона. Горгон](../src/content/posts/eberron/gorgon.mdx) · [оригинал](https://keith-baker.com/gorgon) | 295 | 284 | 3 | Крепости-кузницы (строки 35, 41, 61, 65) |
| [Редкие вопросы. Исторические личности в Теланисе](../src/content/posts/eberron/history-in-thelanis.mdx) · [оригинал](https://keith-baker.com/ifaq-history-thelanis) | 124 | 95 | 2 | Без правок |
| [Редкие вопросы. Кровавые охотники в Эберроне](../src/content/posts/eberron/ifaq-blood-hunters.mdx) · [оригинал](https://keith-baker.com/ifaq-blood-hunters) | 332 | 295 | 3 | Группа искателей приключений (строка 68) |
| [Редкие вопросы. Циклопы в Эберроне](../src/content/posts/eberron/ifaq-cyclopes.mdx) · [оригинал](https://keith-baker.com/ifaq-cyclopes) | 156 | 146 | 4 | Без правок |
| [Редкие вопросы. Разное об эльфах](../src/content/posts/eberron/ifaq-elven-miscellany.mdx) · [оригинал](https://keith-baker.com/ifaq-elven-miscellany) | 201 | 166 | 0 | Владение эльфийским оружием (строки 35, 37, 39) |
| [Редкие вопросы. Гноллы в Эберроне — исчадия?](../src/content/posts/eberron/ifaq-fiendish-gnolls.mdx) · [оригинал](https://keith-baker.com/fiendish-gnolls) | 162 | 146 | 3 | Без правок |
| [Редкие вопросы. Калаштары из рода каларака](../src/content/posts/eberron/ifaq-kalaraq-kalashtar.mdx) · [оригинал](https://keith-baker.com/ifaq-kalaraq-kalashtar) | 195 | 173 | 2 | Без правок |
| [Редкие вопросы. Луны и ликантропы](../src/content/posts/eberron/ifaq-lycanthropes.mdx) · [оригинал](https://keith-baker.com/ifaq-lycanthropes) | 226 | 203 | 7 | Без правок |
| [Редкие вопросы. Медузы](../src/content/posts/eberron/ifaq-medusas.mdx) · [оригинал](https://keith-baker.com/ifaq-medusas) | 341 | 311 | 3 | Без правок |
| [Редкие вопросы. Перитоны в Эберроне](../src/content/posts/eberron/ifaq-perytons.mdx) · [оригинал](https://keith-baker.com/ifaq-perytons) | 228 | 171 | 3 | Группа искателей приключений (строка 51) |
| [Редкие вопросы. Шулассакары](../src/content/posts/eberron/ifaq-the-shulassakar.mdx) · [оригинал](https://keith-baker.com/ifaq-shulassakar) | 298 | 262 | 4 | Способность, подобная заклинанию (Сп) (строки 53, 55) |
| [Редкие вопросы. Идеи для персонажей-кобольдов](../src/content/posts/eberron/kobold-character-hooks.mdx) · [оригинал](https://keith-baker.com/ifaq-kobolds) | 220 | 167 | 4 | Без правок |
| [Драконья метка. Ламии Эберрона](../src/content/posts/eberron/lamias.mdx) · [оригинал](https://keith-baker.com/lamias) | 373 | 281 | 2 | Группа искателей приключений (строки 42, 52) |
| [Manifest Zone. Перевёртыши, шифтеры и ликантропы](../src/content/posts/eberron/manifest-zone-changelings-shifters-and-lycanthropes.mdx) · [оригинал](https://keith-baker.com/lycanthropes) | 567 | 577 | 6 | Без правок |
| [Чудовища Эберрона. Ликантропия в 2025 году](../src/content/posts/eberron/monsters-of-eberron-lycanthropy-in-2025.mdx) · [оригинал](https://keith-baker.com/2025-lycanthropes) | 622 | 612 | 14 | Группа искателей приключений (строка 94) |
| [Редкие вопросы. Жители Нового Сайра](../src/content/posts/eberron/new-cyrans.mdx) · [оригинал](https://keith-baker.com/ifaq-new-cyrans) | 118 | 127 | 2 | Без правок |
| [Редкие вопросы. Изумрудный Коготь](../src/content/posts/eberron/order-of-the-emerald-claw.mdx) · [оригинал](https://keith-baker.com/ifaq-ec) | 308 | 264 | 0 | Группа искателей приключений (строка 50) |
| [Редкие вопросы. Зелья долголетия](../src/content/posts/eberron/potions-of-longevity.mdx) · [оригинал](https://keith-baker.com/ifaq-pol) | 202 | 154 | 0 | Без правок |
| [Чудовища Эберрона. Квагготы и гаа’арам](../src/content/posts/eberron/quaggoths.mdx) · [оригинал](https://keith-baker.com/quaggoths) | 387 | 345 | 4 | Без правок |
| [Rising from the Last War. Дварфы](../src/content/posts/eberron/rising-from-the-last-war-dwarves.mdx) · [оригинал](https://keith-baker.com/rising-from-the-last-war-the-dwarves) | 266 | 221 | 2 | Без правок |
| [Rising from the Last War. Кованые](../src/content/posts/eberron/rising-from-the-last-war-warforged.mdx) · [оригинал](https://keith-baker.com/rising-from-the-last-war-the-warforged) | 151 | 142 | 4 | Без правок |
| [Коротко о гитах в Эберроне](../src/content/posts/eberron/short-take-gith-in-eberron.mdx) · [оригинал](https://keith-baker.com/short-take-gith-in-eberron) | 161 | 152 | 0 | Без правок |
| [На полях. Эльфы Эберрона](../src/content/posts/eberron/sidebar-elves-of-eberron.mdx) · [оригинал](https://keith-baker.com/sidebar-elves-of-eberron) | 433 | 343 | 0 | Без правок |
| [На полях. Юань-ти](../src/content/posts/eberron/sidebar-the-yuan-ti.mdx) · [оригинал](https://keith-baker.com/yuan-ti) | 164 | 152 | 3 | Без правок |
| [Редкие вопросы. Осадные посохи](../src/content/posts/eberron/siege-staffs.mdx) · [оригинал](https://keith-baker.com/ifaq-siege-staffs) | 217 | 197 | 2 | Область действия, кристаллосталь (строки 49, 67) |
| [Редкие вопросы. Небесные экипажи Шарна](../src/content/posts/eberron/skycoaches-of-sharn.mdx) · [оригинал](https://keith-baker.com/ifaq-skycoaches) | 188 | 136 | 1 | Без правок |
| [Редкие вопросы. Динозавры Таленты](../src/content/posts/eberron/talenta-dinosaurs.mdx) · [оригинал](https://keith-baker.com/ifaq-dinosaurs) | 200 | 169 | 2 | «Животное-посланник» (строка 30) |
| [Трансформеры Эберрона](../src/content/posts/eberron/transformers-of-eberron.mdx) · [оригинал](https://keith-baker.com/transformers-of-eberron) | 199 | 179 | 3 | Без правок |
| [Редкие вопросы. Транспорт](../src/content/posts/eberron/transportation-in-khorvaire.mdx) · [оригинал](https://keith-baker.com/ifaq-transportation) | 164 | 139 | 3 | Фокусирующие предметы (строка 28) |
| [Редкие вопросы. Кованые, кровь и Кровь Вол](../src/content/posts/eberron/warforged-and-the-blood-of-vol.mdx) · [оригинал](https://keith-baker.com/ifaq-warforgedbov) | 120 | 103 | 0 | Группа искателей приключений (строка 32) |
| [Редкие вопросы. Кто такие доппельгангеры?](../src/content/posts/eberron/what-are-doppelgangers.mdx) · [оригинал](https://keith-baker.com/ifaq-doppelgangers) | 343 | 295 | 2 | Без правок |
| [Что значит быть дварфом Мрора?](../src/content/posts/eberron/what-defines-the-mror.mdx) · [оригинал](https://keith-baker.com/mror2) | 366 | 327 | 5 | Без правок |
| [Редкие вопросы. Круги волшебников](../src/content/posts/eberron/wizard-circles.mdx) · [оригинал](https://keith-baker.com/ifaq-wizard-circles) | 445 | 365 | 4 | Владыки-демоны, Повелитель Клинков, Тёмные Фонари короля (строки 61, 122, 127) |
| [Редкие вопросы. Раны вервольфов и волосы перевёртышей](../src/content/posts/eberron/wounded-werewolves-and-changeling-hair.mdx) · [оригинал](https://keith-baker.com/ifaq-wounding-werewolves) | 153 | 118 | 1 | Без правок |
| [Юань-ти, часть 2. Как бы я ввёл их в игру?](../src/content/posts/eberron/yuan-ti-2-how-would-i-use-them.mdx) · [оригинал](https://keith-baker.com/yuan-ti-2-how-would-i-use-them) | 236 | 205 | 2 | Фокусирующие предметы (строка 38) |
