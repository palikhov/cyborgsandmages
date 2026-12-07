# Редакторская проверка переводов Александриана

Период: **30 ноября — 7 декабря 2026 года**. Отобраны 65 статей Justin Alexander в категории translations по дате публикации. Выполнены последовательная сверка с полными оригиналами, литературная редактура и проверка терминологии по словарю проекта. Для названий циклов сопоставлены ранее опубликованные части.

Редакторские правки внесены в **59 из 65 статей**, в том числе изменены заголовки 20 статей. URL и даты публикации сохранены.

## Основные исправления

| Область | Результат |
| --- | --- |
| «Драконий куш» | «Ограбление драконов» исправлено в заголовке и тексте бала; согласованы Гралханды, Ренейр, Далакар, Занатар, нимблрайты, Очи, Большая Игра и названия мест. |
| Названия циклов | Согласованы «Искусство суждений», «Манифест о рельсоводстве», «Впечатления от OD&D», «Киноимпульсы», «Истории из-за стола», Eternal Lies. |
| Смысловые ошибки | Исправлены противоположный смысл запрета телепортации, high elf как «высокая эльфийка», Blackmoor как человек, bolt hole как «аварийный болт», многочисленные ошибки в Толусе и Night’s Black Agents. |
| Числа и правила | Перепроверены дистанции, КС, таблицы, вероятности, денежные единицы, отрицания и модальные оговорки. 3 dozen страниц исправлено с 30 на 36. |
| Связи между статьями | Восстановлены утраченные содержательные ссылки, оглавления, переходы между частями и названия ссылок; реестры сверены с окончательными MDX. |
| Изображения | Восстановлены две недостающие локальные иллюстрации (Грёза и UCLA); схемы ремикса и Night’s Black Agents возвращены к соответствующим фрагментам. |

## Автоматические проверки и редакторская сверка

Команды translation:terms select/one выполнены с оригиналами. Итоговых терминологических замечаний: **0**. Это результат формальных правил, а не замена сверке смысла: первоначальный автоматический аудит также не выявил описанные выше смысловые ошибки.

Для публикационной проверки использован pnpm translation:publish на этапах validate, preview, apply и check. **62 статьи** прошли итоговый check. Для **3 статей** CLI сообщает известное ограничение обработки JSX; их синтаксис MDX проверен стандартным компилятором, а статические карточки File, наличие файлов, подписи, отсутствие дублей и ссылки проверены отдельно. Реестры для этих статей согласованы вручную. Неподдерживаемый JSX не представлен как успешная автоматическая проверка.

Сборка сайта не запускалась.

## Ограничения и замечания

- В «D&D 5e: нагрузка в стоунах» в самом оригинале определения с >1/3 и >2/3 расходятся с числовым примером, использующим границы 3 и 6 включительно. Авторские пороги сохранены; самостоятельный пересмотр правил не выполнялся.
- Не восстановлены две исходные иллюстрации: первичная иллюстрация Blades in the Dark и портрет Лаэраль в статье о Бале корабелов. Тексты и имеющиеся локальные иллюстрации проверены; ZIP с часами и шрифтами доступен.
- Надписи внутри растровых схем, включая Night’s Black Agents и схемы ремикса «Драконьего куша», остаются английскими. Русские alt-тексты и расположение схем проверены; графическая локализация не выполнялась.
- Проверка касается текстов статей и их технического оформления, а не полной редакторской проверки содержимого всех прикреплённых PDF/ZIP/RTF. Ссылки и наличие локальных файлов проверены.
- Изменения сохранены в проекте. В ходе работы история Git обновлялась параллельно; для подсчёта редакторских правок использовано исходное состояние 9d28bc4e, совпадающее с начальным перечнем. Локализация файла в статье об Эфиопии уже присутствовала при её проверке и не включена в число редакторских правок. Я не выполнял коммит, отправку в удалённый репозиторий или развёртывание сайта.

## Результат по статьям

| Статья | Правки | Сверка | Техническая проверка |
| --- | --- | --- | --- |
| [101 диковинный предмет — часть 1](https://cyborgsandmages.com/posts/translations/alexandrian-101-curious-items-part-1) | Внесены | Полная | check пройден |
| [D&D 5e: нагрузка в стоунах](https://cyborgsandmages.com/posts/translations/alexandrian-5e-encumbrance-by-stone) | Внесены | Полная | check пройден |
| [Искусство суждений — глава 10: расположение проверки](https://cyborgsandmages.com/posts/translations/alexandrian-art-of-rulings-10-fortune-positioning) | Внесены | Полная | check пройден |
| [Искусство суждений — глава 14: групповые действия](https://cyborgsandmages.com/posts/translations/alexandrian-art-of-rulings-14-group-actions) | Внесены | Полная | check пройден |
| [Искусство суждений — дополнение: продлённый бросок на «Звезде Смерти»](https://cyborgsandmages.com/posts/translations/alexandrian-art-of-rulings-addendum-let-it-ride-on-the-death-star) | Внесены | Полная | check пройден |
| [Искусство суждений — глава 9: описание исхода](https://cyborgsandmages.com/posts/translations/alexandrian-art-of-rulings-part-9-narrating-outcome) | Внесены | Полная | check пройден |
| [Blades in the Dark: часы прогресса](https://cyborgsandmages.com/posts/translations/alexandrian-blades-in-the-dark-progress-clocks) | Внесены | Полная | check пройден |
| [Впечатления от OD&D: изгнание нежити в Блэкмуре](https://cyborgsandmages.com/posts/translations/alexandrian-check-this-out-turn-undead-in-blackmoor) | Внесены | Полная | check пройден |
| [«Драконий куш»: ночь в поместье «Тролльего черепа»](https://cyborgsandmages.com/posts/translations/alexandrian-dragon-heist-a-night-in-trollskull-manor) | Внесены | Полная | check пройден |
| [Ремикс «Драконьего куша» — часть 2: вилла Гралхандов](https://cyborgsandmages.com/posts/translations/alexandrian-dragon-heist-remix-part-2-gralhund-villa) | Внесены | Полная | check пройден |
| [Ремикс «Драконьего куша» — часть 7: как работает ремикс](https://cyborgsandmages.com/posts/translations/alexandrian-dragon-heist-remix-part-7-how-the-remix-works) | Внесены | Полная | check пройден |
| [Eclipse Phase: Ego Hunter — заметки для подготовки](https://cyborgsandmages.com/posts/translations/alexandrian-eclipse-phase-ego-hunter-prep-notes) | Внесены | Полная | check пройден |
| [Eternal Lies: дополнение «Отели»](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-addendum-hotels) | Подтверждённых ошибок нет | Полная | check пройден |
| [Eternal Lies: дополнение «Местные газеты»](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-addendum-local-newspapers) | Подтверждённых ошибок нет | Полная | check пройден |
| [Eternal Lies: Бангкок](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-bangkok) | Внесены | Полная | check пройден |
| [Eternal Lies: книги лос-анджелесского культа — библиотека Эчаваррии, часть 1](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-books-of-the-los-angeles-cult-cults-library-part-1) | Внесены | Полная | check пройден |
| [Eternal Lies: книги лос-анджелесского культа — собрание UCLA](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-books-of-the-los-angeles-cult-ucla-lot) | Внесены | Полная | check пройден |
| [Eternal Lies: Эфиопия](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-ethiopia) | Подтверждённых ошибок нет | Полная | MDX + ручная проверка File |
| [Eternal Lies: Мальта](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-malta) | Внесены | Полная | check пройден |
| [Eternal Lies: исследования Савитри](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-savitrees-research) | Внесены | Полная | check пройден |
| [Eternal Lies: долина Северна](https://cyborgsandmages.com/posts/translations/alexandrian-eternal-lies-severn-valley) | Внесены | Полная | MDX + ручная проверка File |
| [Фэнтезийные имена](https://cyborgsandmages.com/posts/translations/alexandrian-fantasy-names) | Внесены | Полная | check пройден |
| [Feng Shui: как пользоваться счётчиком моментов](https://cyborgsandmages.com/posts/translations/alexandrian-feng-shui-using-the-shot-counter) | Внесены | Полная | check пройден |
| [Киноимпульсы: повестки и импульсы за пределами НРИ](https://cyborgsandmages.com/posts/translations/alexandrian-film-banging-agendas-and-bangs) | Внесены | Полная | check пройден |
| [Киноимпульсы: «Чужой»](https://cyborgsandmages.com/posts/translations/alexandrian-film-banging-alien) | Подтверждённых ошибок нет | Полная | check пройден |
| [Киноимпульсы: «Матрица»](https://cyborgsandmages.com/posts/translations/alexandrian-film-banging-the-matrix) | Внесены | Полная | check пройден |
| [Инструменты гекскраула: следы](https://cyborgsandmages.com/posts/translations/alexandrian-hexcrawl-tool-tracks) | Внесены | Полная | check пройден |
| [Домашние правила Джастина для OD&D](https://cyborgsandmages.com/posts/translations/alexandrian-justins-house-rules-for-odd) | Внесены | Полная | check пройден |
| [Лаборатория Зверя](https://cyborgsandmages.com/posts/translations/alexandrian-laboratory-of-the-beast) | Внесены | Полная | check пройден |
| [Legends & Labyrinths: система справок на полях](https://cyborgsandmages.com/posts/translations/alexandrian-legends-labyrinths-sidebar-reference-system-srs) | Внесены | Полная | check пройден |
| [Нуменера: добро пожаловать в Девятый мир](https://cyborgsandmages.com/posts/translations/alexandrian-numenera-welcome-to-the-ninth-world) | Внесены | Полная | check пройден |
| [OD&D в Пещерах Фракии — часть 1: создание персонажей](https://cyborgsandmages.com/posts/translations/alexandrian-odd-caverns-thracia-part-1-character-creation) | Внесены | Полная | check пройден |
| [Плейтест четвёртой редакции D&D](https://cyborgsandmages.com/posts/translations/alexandrian-playtesting-4th-edition) | Внесены | Полная | check пройден |
| [Ремикс Толуса: заговор «Мратрах»](https://cyborgsandmages.com/posts/translations/alexandrian-ptolus-remix-the-mrathrach-agenda) | Внесены | Полная | check пройден |
| [Мысль дня: альфа-игрок в кооперативных играх](https://cyborgsandmages.com/posts/translations/alexandrian-quarterbacking-in-co-op-games) | Внесены | Полная | check пройден |
| [Случайный совет для Мастера: как собирать результаты инициативы](https://cyborgsandmages.com/posts/translations/alexandrian-random-gm-tip-collecting-initiative) | Внесены | Полная | check пройден |
| [Случайный совет для Мастера: как придумывать улики](https://cyborgsandmages.com/posts/translations/alexandrian-random-gm-tips-making-clues) | Внесены | Полная | check пройден |
| [Впечатления от OD&D: машины Арнесона](https://cyborgsandmages.com/posts/translations/alexandrian-reactions-to-odd-arnesons-machines) | Подтверждённых ошибок нет | Полная | check пройден |
| [Впечатления от OD&D: вероятность случайной встречи](https://cyborgsandmages.com/posts/translations/alexandrian-reactions-to-odd-encounter-probability) | Внесены | Полная | check пройден |
| [Впечатления от OD&D: главные характеристики](https://cyborgsandmages.com/posts/translations/alexandrian-reactions-to-odd-prime-requisites) | Внесены | Полная | check пройден |
| [Впечатления от OD&D: праигра](https://cyborgsandmages.com/posts/translations/alexandrian-reactions-to-odd-the-ur-game) | Подтверждённых ошибок нет | Полная | check пройден |
| [Ремикс «Авернуса» — часть 5B-B: стриткраул в Эльтуреле](https://cyborgsandmages.com/posts/translations/alexandrian-remixing-avernus-part-5b-b-streetcrawl-in-elturel) | Внесены | Полная | check пройден |
| [Обзор «Клада Королевы драконов»](https://cyborgsandmages.com/posts/translations/alexandrian-review-hoard-of-the-dragon-queen) | Внесены | Полная | check пройден |
| [Обзор: Night’s Black Agents](https://cyborgsandmages.com/posts/translations/alexandrian-review-nights-black-agents) | Внесены | Полная | check пройден |
| [Решения на практике: проверки восприятия](https://cyborgsandmages.com/posts/translations/alexandrian-rulings-in-practice-perception-tests) | Внесены | Полная | check пройден |
| [Решения на практике: проверки рассудка](https://cyborgsandmages.com/posts/translations/alexandrian-rulings-in-practice-sanity-checks) | Внесены | Полная | check пройден |
| [Решения на практике: социальные навыки](https://cyborgsandmages.com/posts/translations/alexandrian-rulings-in-practice-social-skills) | Внесены | Полная | check пройден |
| [Ведение кампании — «Драконий куш»: бал в Доме корабелов](https://cyborgsandmages.com/posts/translations/alexandrian-running-the-campaign-dragon-heist-a-party-at-shipwrights-house) | Внесены | Полная | check пройден |
| [Ведение кампании — «Драконий куш»: создание персонажей](https://cyborgsandmages.com/posts/translations/alexandrian-running-the-campaign-dragon-heist-creating-the-characters) | Внесены | Полная | check пройден |
| [Несколько кратких мыслей о структурах кампаний](https://cyborgsandmages.com/posts/translations/alexandrian-some-brief-thoughts-on-campaign-structures) | Внесены | Полная | check пройден |
| [Истории из-за стола: неуклюжие приключения во Фрипорте](https://cyborgsandmages.com/posts/translations/alexandrian-tales-from-the-table-bumbling-in-freeport) | Внесены | Полная | check пройден |
| [Истории из-за стола: в глубинах Кунбарала](https://cyborgsandmages.com/posts/translations/alexandrian-tales-from-the-table-in-the-depths-of-khunbaral) | Внесены | Полная | check пройден |
| [Истории из-за стола: неожиданные успехи](https://cyborgsandmages.com/posts/translations/alexandrian-tales-from-the-table-unexpected-successes) | Внесены | Полная | check пройден |
| [Искусства Грёзы](https://cyborgsandmages.com/posts/translations/alexandrian-the-dreaming-arts) | Внесены | Полная | check пройден |
| [Манифест о рельсоводстве — часть 3: полутень проблем](https://cyborgsandmages.com/posts/translations/alexandrian-the-railroading-manifesto-part-3-penumbra-of-problems) | Внесены | Полная | check пройден |
| [Манифест о рельсоводстве — часть 5: другие ограничители](https://cyborgsandmages.com/posts/translations/alexandrian-the-railroading-manifesto-part-5-more-chokers) | Внесены | Полная | check пройден |
| [The Strange — «Гамбит фиолетовой спирали»](https://cyborgsandmages.com/posts/translations/alexandrian-the-strange-violet-spiral-gambit) | Внесены | Полная | check пройден |
| [Гробница ужасов](https://cyborgsandmages.com/posts/translations/alexandrian-the-tomb-of-horrors) | Внесены | Полная | MDX + ручная проверка File |
| [Размышляя о боевом духе](https://cyborgsandmages.com/posts/translations/alexandrian-thinking-about-morale) | Внесены | Полная | check пройден |
| [Размышления о городском исследовании — часть 7: города-государства Judges Guild](https://cyborgsandmages.com/posts/translations/alexandrian-thinking-about-urbancrawls-part-7-city-states-of-the-judges-guild) | Внесены | Полная | check пройден |
| [Мысль дня: двери из синей стали в Толусе](https://cyborgsandmages.com/posts/translations/alexandrian-thought-of-the-day-blue-doors-of-ptolus) | Внесены | Полная | check пройден |
| [Мысль дня: история разработки механик НРИ](https://cyborgsandmages.com/posts/translations/alexandrian-thought-of-the-day-history-of-rpg-mechanical-design) | Внесены | Полная | check пройден |
| [Мысль дня: как менялись спасброски](https://cyborgsandmages.com/posts/translations/alexandrian-thought-of-the-day-the-design-history-of-saving-throws) | Внесены | Полная | check пройден |
| [Непроверенное правило d20: проверки за лидером](https://cyborgsandmages.com/posts/translations/alexandrian-untested-d20-piggybacking) | Внесены | Полная | check пройден |
| [Непроверенное правило: местный рынок магических предметов](https://cyborgsandmages.com/posts/translations/alexandrian-untested-the-local-magic-market) | Внесены | Полная | check пройден |

## Подробные редакторские замечания

### 101 диковинный предмет — часть 1

`src/content/posts/translations/alexandrian-101-curious-items-part-1.mdx`

- Все25 предметов и вводные абзацы сверены. Уточнены разряженные палочки и случайное направление стрелки компаса, добавлены английские названия Paladin/detect magic при первом упоминании, восстановлена ссылка на часть2.

### D&D 5e: нагрузка в стоунах

`src/content/posts/translations/alexandrian-5e-encumbrance-by-stone.mdx`

- Восстановлена утраченная ссылка на часть 2; исправлена формулировка единицы переносимого веса, добавлен оригинал encumbrance. Обе таблицы веса и таблица Силы 1–30 сверены.

### Искусство суждений — глава 10: расположение проверки

`src/content/posts/translations/alexandrian-art-of-rulings-10-fortune-positioning.mdx`

- Название согласовано: Искусство суждений — глава10
- blade runner: бегущий с клинком→бегущий по лезвию
- Восстановлены десятилетия в истории терминологии и выстрел в голову в примере
- Восстановлены содержательные ссылки, навигация1/11
- Обе иллюстрации просмотрены, добавлены alt; обложка Apocalypse World перенесена к связанному тексту

### Искусство суждений — глава 14: групповые действия

`src/content/posts/translations/alexandrian-art-of-rulings-14-group-actions.mdx`

- Название и навигация согласованы с циклом
- Исправлена запятая казалось бы
- Вероятности и четыре типа действий сверены; смысловых расхождений не обнаружено

### Искусство суждений — дополнение: продлённый бросок на «Звезде Смерти»

`src/content/posts/translations/alexandrian-art-of-rulings-addendum-let-it-ride-on-the-death-star.mdx`

- Название цикла согласовано
- Термин продлённый бросок соответствует главе8
- Вся сцена и действие сохраняющихся результатов сверены; расхождений не обнаружено

### Искусство суждений — глава 9: описание исхода

`src/content/posts/translations/alexandrian-art-of-rulings-part-9-narrating-outcome.mdx`

- Название согласовано с циклом и главой6
- IC: интегральная схема→программы противодействия вторжению
- Калька пронести мысли→сохранить соображения
- Первое упоминание класса Barbarian на английском курсивом

### Blades in the Dark: часы прогресса

`src/content/posts/translations/alexandrian-blades-in-the-dark-progress-clocks.mdx`

- Полный текст сверён: вероятности/число сегментов/символы шрифта/лицензия верны. Согласовано название «Искусство суждений», восстановлена ссылка на существующую часть1. Основная иллюстрация исходника отсутствует в MDX и среди файлов с данным slug; байты изображений не добавлялись.

### Впечатления от OD&D: изгнание нежити в Блэкмуре

`src/content/posts/translations/alexandrian-check-this-out-turn-undead-in-blackmoor.mdx`

- Исправлен смысл: речь о фактической игре группы Блэкмура, а не о человеке по имени Блэкмур.

### «Драконий куш»: ночь в поместье «Тролльего черепа»

`src/content/posts/translations/alexandrian-dragon-heist-a-night-in-trollskull-manor.mdx`

- Ренейр согласован с циклом; вероятность события изложена однозначно: 1 на 1d6; 5–10 минут переданы как диапазон.
- Восстановлены переходы к частям 2–6 и меню, ссылка на ремикс; добавлено первое английское название длительного отдыха.

### Ремикс «Драконьего куша» — часть 2: вилла Гралхандов

`src/content/posts/translations/alexandrian-dragon-heist-remix-part-2-gralhund-villa.mdx`

- Гралханды, Далакар, Занатар, нимблрайт, Око и форпосты согласованы с частью 1. В описании исправлено число наблюдающих фракций: 3.
- Устранены возврат Камня вместо завладения, результат ровно 16 вместо успешной проверки с КС 16, преувеличение «легендарная жила» и несогласованное местоимение Ока.
- Сверены обе таблицы противников, раунды, численность, номера помещений и ход налёта. Восстановлена ссылка на списки противников.

### Ремикс «Драконьего куша» — часть 7: как работает ремикс

`src/content/posts/translations/alexandrian-dragon-heist-remix-part-7-how-the-remix-works.mdx`

- Согласованы имена, названия фракций, Очей, Ярмарки, крипт и цикла «Ведение кампании».
- Восстановлены 25 ссылок оглавления, ссылки в практическом разборе и исходная нумерация рабочих разделов 0.0–6.1.
- Три структурные схемы возвращены к соответствующим абзацам, добавлены русские alt-тексты; сохранены авторские числа и оговорки.

### Eclipse Phase: Ego Hunter — заметки для подготовки

`src/content/posts/translations/alexandrian-eclipse-phase-ego-hunter-prep-notes.mdx`

- Полная сверка не обнаружила смысловых пропусков; добавлены beta forks и stat blocks при первом употреблении специальных терминов.

### Eternal Lies: дополнение «Отели»

`src/content/posts/translations/alexandrian-eternal-lies-addendum-hotels.mdx`

- Содержательная, литературная и терминологическая проверка не выявила подтверждённых ошибок.

### Eternal Lies: дополнение «Местные газеты»

`src/content/posts/translations/alexandrian-eternal-lies-addendum-local-newspapers.mdx`

- Смысл, структура, факты и ссылки переданы корректно.

### Eternal Lies: Бангкок

`src/content/posts/translations/alexandrian-eternal-lies-bangkok.mdx`

- Уточнена оценка bland pap: пресный, а не безвкусный. У первого упоминания fireball добавлен английский термин. Остальной текст сверён полностью.

### Eternal Lies: книги лос-анджелесского культа — библиотека Эчаваррии, часть 1

`src/content/posts/translations/alexandrian-eternal-lies-books-of-the-los-angeles-cult-cults-library-part-1.mdx`

- Название цикла Eternal Lies; первый Cthulhu Mythos; проверки на 1/2 пункта вместо обязательной потери; восстановлено языческое поклонение Ахту. Два варианта описания первого сборника намеренно сохранены — так устроен оригинал.

### Eternal Lies: книги лос-анджелесского культа — собрание UCLA

`src/content/posts/translations/alexandrian-eternal-lies-books-of-the-los-angeles-cult-ucla-lot.mdx`

- Название цикла Eternal Lies; 3 dozen исправлено с 30 на 36; унифицированы Зев Пасти и Разлом Зева; направление from the world восстановлено как из мира; исправлены параметры проверок Стабильности; английские термины при первом упоминании; восстановлены потерянные ссылки на PDF и библиотеку; шесть иллюстраций возвращены к соответствующим описаниям. Fishing the River of Songs в одном абзаце оригинала — очевидная описка; название согласовано с заголовком Stars.

### Eternal Lies: Эфиопия

`src/content/posts/translations/alexandrian-eternal-lies-ethiopia.mdx`

- Шкала жары 0–6, величины, частота помощи, три условия восстановления и сопутствующие пояснения сверены полностью; подтверждённых ошибок нет.

### Eternal Lies: Мальта

`src/content/posts/translations/alexandrian-eternal-lies-malta.mdx`

- Разлом Зева согласован с базовым ремиксом; к заклинанию добавлено оригинальное название. Остальной текст сверён полностью.

### Eternal Lies: исследования Савитри

`src/content/posts/translations/alexandrian-eternal-lies-savitrees-research.mdx`

- Эчаваррия, Зев Пасти, долина Северна; единая терминология Стабильности, специального резерва, беглого просмотра; исправлены кальки toe in the water и different monster; восстановлена содержательная ссылка на объяснение финальных открытий; оригиналы названий способностей при первом упоминании.

### Eternal Lies: долина Северна

`src/content/posts/translations/alexandrian-eternal-lies-severn-valley.mdx`

- Основной текст полностью переработан после поабзацной сверки: многочисленные машинные кальки, неверные субъект и причинность, Birch как фамилия, имена, единое название долины и Эмпориума; восстановлены пропущенные сведения о статуе за 40 CAD, отсылка Trials and Tribble-ations, название The Last Revelation of Glaaki, источники и финальный переход к Эфиопии. Сохранены все разделы, примеры, варианты развития, числа и авторские оговорки. Добавлены File к уже имеющимся локальным PDF/ZIP.

### Фэнтезийные имена

`src/content/posts/translations/alexandrian-fantasy-names.mdx`

- Вводные абзацы, цитата и весь список имён сверены. Ошибочный заголовок «Совет по итогам игры» заменён на «Совет по плейтесту»; список сохранён без потерь.

### Feng Shui: как пользоваться счётчиком моментов

`src/content/posts/translations/alexandrian-feng-shui-using-the-shot-counter.mdx`

- Весь текст сверён. Исправлен противоположный смысл о цветах: разные формы жетонов позволяют повторно использовать цвета, занятые ИП; восстановлены содержательные ссылки.

### Киноимпульсы: повестки и импульсы за пределами НРИ

`src/content/posts/translations/alexandrian-film-banging-agendas-and-bangs.mdx`

- Название цикла унифицировано как «Киноимпульсы» по двум другим частям и оглавлению «Искусства темпа».
- Технические термины bang/agenda приведены к «импульс/повестка» по ранее опубликованному «Искусству темпа».
- Восстановлена внутренняя ссылка на теорию кадрирования вместо неверной исходной ссылки на bangs; неверный URL следующей части 32605 заменён внутренней ссылкой на существующую статью 32626.

### Киноимпульсы: «Чужой»

`src/content/posts/translations/alexandrian-film-banging-alien.mdx`

- Полная сверка всех пяти сцен с архивом originals; подтверждённых ошибок перевода не найдено, MDX не изменялся.

### Киноимпульсы: «Матрица»

`src/content/posts/translations/alexandrian-film-banging-the-matrix.mdx`

- Убрана калька «Можно спорить, что»: в оригинале one could argue that означает «Можно утверждать».
- Уточнена физическая власть Нео над Матрицей; фраза перечитана после правки.

### Инструменты гекскраула: следы

`src/content/posts/translations/alexandrian-hexcrawl-tool-tracks.mdx`

- Восстановлены потерянные содержательные ссылки на основной цикл, дозорные действия и систему встреч.
- Труп бандита вместо двусмысленного тела тяжело раненного бандита: в оригинале прямо dead body.
- Рейнджер по словарю, английское название класса при первом упоминании.
- Английские названия Tracker, fireball и проверок навыков при первом упоминании.
- Заключительная навигация восстановлена ссылкой и согласована с опубликованным названием Гекскраул в D&D 5e.
- Полностью сопоставлены вступление, все виды и четыре масштаба следов, примеры существ и признаки. Пропусков основного текста нет.

### Домашние правила Джастина для OD&D

`src/content/posts/translations/alexandrian-justins-house-rules-for-odd.mdx`

- Восстановлены девять содержательных гиперссылок оригинала. Гекскроул исправлен на гекскраул. Название цикла и prime requisite согласованы с соседними статьями. Исправлено «щит можно пожертвовать» на творительный падеж. Melee attack переведено как атака в ближнем бою вместо двусмысленного рукопашная. Добавлены оригинальные обозначения процедур/КЗ.

### Лаборатория Зверя

`src/content/posts/translations/alexandrian-laboratory-of-the-beast.mdx`

- Полный текст и численные правила дверей/проклятий сверены. Добавлены Cleric/remove curse при первом содержательном упоминании; согласованы подписи двух перекрёстных ссылок с названиями переводов.

### Legends & Labyrinths: система справок на полях

`src/content/posts/translations/alexandrian-legends-labyrinths-sidebar-reference-system-srs.mdx`

- Все три версии заклинания и справки сверены, численные параметры сохранены. Заголовок/вводный термин исправлены на «система справок на полях», добавлен entangle, восстановлена ссылка на Rule Supplements (сам целевой старый ресурс недоступен инструменту).

### Нуменера: добро пожаловать в Девятый мир

`src/content/posts/translations/alexandrian-numenera-welcome-to-the-ninth-world.mdx`

- Полная сверка с сохранённым HTML. Смысловых пропусков не обнаружено. Исправлена иерархия заголовков пяти пунктов и русское согласование фразы о личном опыте игры. Название «Нуменера» согласуется с ранее опубликованной статьёй о фрактальных персонажах.

### OD&D в Пещерах Фракии — часть 1: создание персонажей

`src/content/posts/translations/alexandrian-odd-caverns-thracia-part-1-character-creation.mdx`

- Цикл «Реакции» приведён к «Впечатлениям». Prime requisite единообразно «главная характеристика». Клирики исправлены на словарных клериков; воины согласованы с соседними статьями; оригинальные классы добавлены курсивом при первом упоминании. Смягчено ошибочное усиление seemed to confirm; убраны кальки про круг и стеклянные челюсти. После замен исправлены предлог и согласование.

### Плейтест четвёртой редакции D&D

`src/content/posts/translations/alexandrian-playtesting-4th-edition.mdx`

- Все упоминания Keep on the Shadowfell приведены к ранее принятому в статье о ксандрировании названию «Крепость Царства Теней»; падежи перечитаны.
- either/or больше не превращает неопределённую авторскую догадку о причине недовольства игроков в утверждение о двух разных группах игроков.
- within 5/6 squares передано как не дальше пяти/шести клеток вместо формулировки о ровно пяти/шести клетках; adjacent уточнено как соседняя клетка.
- nova передано как разовый расход всех сильнейших способностей, а не как отдельный вид «способностей сверхновой».
- Huge у гуулворга сохранено как категория Огромного размера, а не просто качественное прилагательное огромный.
- not actually true передано «на самом деле это неверно» вместо смягчающего «не совсем так».
- Уточнена естественная формулировка выбора цели дурного глаза; убраны тяжёлая конструкция сравнения редакций и неправильный порядок «если я захотел бы».

### Ремикс Толуса: заговор «Мратрах»

`src/content/posts/translations/alexandrian-ptolus-remix-the-mrathrach-agenda.mdx`

- Полная последовательная сверка всех20 зон, таблицы охраны и раздаток. Исправлены запрет телепортации (прежний текст утверждал обратное), cot/privy/johns/bolt hole/fencing, повреждённые денежные единицы, усиленная охрана, дробящий урон удалён как отсутствующий в оригинале; урон ковра теперь действует каждый раунд, а не только после погружения; восстановлены ссылки на части2–5, заголовки зон и русская грамматика. Исправлен системный тег на D&D5e, поскольку эти заметки адаптированы к5e. Название «замысел мратрахов» исправлено на «заговор „Мратрах“».

### Мысль дня: альфа-игрок в кооперативных играх

`src/content/posts/translations/alexandrian-quarterbacking-in-co-op-games.mdx`

- «Альфа-квотербек» приведён к «альфа-игроку» по заголовку, оригинальный термин сохранён при первом упоминании.
- Отсутствие мотивации скрывать сведения больше не передано как отсутствие препятствий делиться ими.
- Восстановлена категоричность авторского суждения об игре с предателем (not actually co-op).
- Слово expertise здесь обозначает опыт игрока и не является умением D&D «Экспертиза»; автоматическую подборку применял по контексту.

### Случайный совет для Мастера: как собирать результаты инициативы

`src/content/posts/translations/alexandrian-random-gm-tip-collecting-initiative.mdx`

- Название согласовано с ранее опубликованным циклом «Случайный совет для Мастера»; уточнено, что собираются результаты инициативы.
- Восстановлена ссылка автора на ранее описанный приём.
- never change больше не смягчено до «почти никогда»; проверены порядок опроса, Numenera и отложенные броски.

### Случайный совет для Мастера: как придумывать улики

`src/content/posts/translations/alexandrian-random-gm-tips-making-clues.mdx`

- Название согласовано с циклом «Случайный совет для Мастера».
- Восстановлены потерянные ссылки на списки откровений, узловое построение, «Тайную жизнь узлов», сбор информации, игровые системы, газеты, ремикс и следующую часть.
- can work не усиливается до безусловного «работает».
- В примере с пиццей уточнено, что имя стоит на наклейке доставки.

### Впечатления от OD&D: машины Арнесона

`src/content/posts/translations/alexandrian-reactions-to-odd-arnesons-machines.mdx`

- Полностью сверены перечисления, диапазоны и гипотезы о машинах; содержательных ошибок не выявлено, файл не менялся.

### Впечатления от OD&D: вероятность случайной встречи

`src/content/posts/translations/alexandrian-reactions-to-odd-encounter-probability.mdx`

- Название и ссылка на цикл приведены к «Впечатления от OD&D». Добавлены английские обозначения процедур при первом упоминании. Все числа и таблицы сверены.

### Впечатления от OD&D: главные характеристики

`src/content/posts/translations/alexandrian-reactions-to-odd-prime-requisites.mdx`

- Добавлено английское название паладина при первом упоминании класса. Все численные требования и таблица опыта сверены.

### Впечатления от OD&D: праигра

`src/content/posts/translations/alexandrian-reactions-to-odd-the-ur-game.mdx`

- Полная сверка боевых цитат, рассуждений и ссылок; содержательных ошибок не выявлено, файл не менялся.

### Ремикс «Авернуса» — часть 5B-B: стриткраул в Эльтуреле

`src/content/posts/translations/alexandrian-remixing-avernus-part-5b-b-streetcrawl-in-elturel.mdx`

- Полный текст и все процедурные шаги сверены. Название «Ремикс „Авернуса“», стриткраул/поинткраул согласованы с соседями; гекскраул — со словарём. Уточнено определение начальной позиции по кости с наименьшим значением; вероятности «1 к4» заменены на однозначные «1 из4»; восстановлены потерянные ссылки на другие статьи и термин GMPC.

### Обзор «Клада Королевы драконов»

`src/content/posts/translations/alexandrian-review-hoard-of-the-dragon-queen.mdx`

- Весь обзор сверён. Уточнены кальки «железная дорога»/«ошибки непрерывности», восстановлены ссылки на узловую структуру и систему оценок. Авторские оценки и спорные фактические утверждения оригинала не подменялись.

### Обзор: Night’s Black Agents

`src/content/posts/translations/alexandrian-review-nights-black-agents.mdx`

- Полный обзор сверён по абзацам. Исправлен41 сырой машинный абзац; Conspyramid больше не теряется в «Заговоре», Heat согласован как Жар, переведены Human Terrain/asset interviews/Tag-Team, уничтожение серверов больше не «заражение», восстановлен смысл stay lateral и however. Отредактированы режимы Burn/Dust/Mirror/Stakes, грамматика/тон; восстановлены все содержательные ссылки и дополнительное чтение. Все7 иллюстраций просмотрены; им добавлен осмысленный alt, схемы и иллюстрации возвращены к соответствующим разделам. Надписи внутри растровых схем сохранены на английском.

### Решения на практике: проверки восприятия

`src/content/posts/translations/alexandrian-rulings-in-practice-perception-tests.mdx`

- Исправлены4 неверных целевых ссылки: ставки→глава13, сложность→глава5, усмотрение→глава4, uncertain tasks→глава12
- optional resources/limited-use abilities: убрана неверная калька
- Восстановлена оговорка про момент назначения броска у двери
- Восстановлена вопросительная модальность последней рекомендации
- Тавтология замечают увиденное и тяжёлый буквальный оборот отсутствие истины устранены

### Решения на практике: проверки рассудка

`src/content/posts/translations/alexandrian-rulings-in-practice-sanity-checks.mdx`

- Полная сверка текста, всех трёх систем рассудка и финального рассуждения о Мифах.
- Исправлено согласование «с довольно большим запасом Рассудка».
- Сохранено исходное отсутствие обычного способа восстановления, вместо ошибочного оттенка «почти невозможно».
- Восстановлены содержательные ссылки и оригинальные названия пяти шкал Unknown Armies; fortune at the beginning согласовано как проверка в начале.
- Идиоматическое again передано как «почему, напомните», без добавления повторного приступа безумия.
- Словарь: expertise здесь общий опыт/умения, не особенность класса D&D «Экспертиза».

### Решения на практике: социальные навыки

`src/content/posts/translations/alexandrian-rulings-in-practice-social-skills.mdx`

- Полная сверка всех абзацев, примеров, цитаты из Infinity и диалогов.
- Согласованы названия приёмов: продлённый бросок, проверка в середине; morale penalty связано с боевым духом.
- Уточнены исходные английские названия навыков и механик при первом упоминании, включая класс Barbarian и заклинание dominate person.
- Сглажены кальки в идиоме long knives, описании принадлежности персонажа игроку и двухэтапного разрешения.

### Ведение кампании — «Драконий куш»: бал в Доме корабелов

`src/content/posts/translations/alexandrian-running-the-campaign-dragon-heist-a-party-at-shipwrights-house.mdx`

- «Ограбление драконов» заменено на «Драконий куш» в заголовке и основном тексте; название статьи о планировании приёма согласовано с существующей публикацией.
- Исправлено направление подчинения: лусканцы, на которых работал Зорд. Убрана добавленная торговая гильдия охотников.
- Ренейр, нимблрайты, Ярмарка морской девы и Проводы флота согласованы; восстановлены содержательные ссылки.

### Ведение кампании — «Драконий куш»: создание персонажей

`src/content/posts/translations/alexandrian-running-the-campaign-dragon-heist-creating-the-characters.mdx`

- High elf больше не переведён как «высокая эльфийка»: «высшая эльфийка».
- Восстановлены модальные оговорки «не менее чем в 95 случаях» и «думаю, Сара обнаружила». Устранена калька «физика персонажа».

### Несколько кратких мыслей о структурах кампаний

`src/content/posts/translations/alexandrian-some-brief-thoughts-on-campaign-structures.mdx`

- Исправлена грамматически неверная фраза, где «подготовка песочницы» одновременно «ведётся и даёт опыт»: разведены подготовка, ведение и игровой опыт.
- Восстановлены потерянные ссылки на структуры сценариев, гекскраул, Smart Prep, «Спуск в Авернус», ремикс, Choose Your Own Adventure и узловое построение.
- Проверены четыре структуры, две оси подготовки, пример AC/DC и авторские оговорки.

### Истории из-за стола: неуклюжие приключения во Фрипорте

`src/content/posts/translations/alexandrian-tales-from-the-table-bumbling-in-freeport.mdx`

- Полная сверка всех эпизодов с оригиналом; добавлено английское название класса Wizard при первом содержательном упоминании.

### Истории из-за стола: в глубинах Кунбарала

`src/content/posts/translations/alexandrian-tales-from-the-table-in-the-depths-of-khunbaral.mdx`

- «Байки из-за стола» приведены к названию цикла «Истории из-за стола».
- Единообразие shadowdancers: «танцоры теней» в обеих частях текста.
- Добавлены английские названия пяти классов при первом упоминании и расшифровка Показателя Опасности.
- Устранены кальки в описании огневого блицкрига, финального авторского комментария и сравнении с ножом и маслом.

### Истории из-за стола: неожиданные успехи

`src/content/posts/translations/alexandrian-tales-from-the-table-unexpected-successes.mdx`

- Исправлено сужение исходного not ... when до «до того, как»: теперь письма могли быть написаны не в период руководства Крассека.
- Исправлено время события: утрачен несколько столетий назад именно экземпляр книги, а не только вера в его утрату.
- Оригиналы навыков Search/Craft/Knowledge добавлены при первом упоминании; проверены КС16, КС22, 3000 зм, 4d20 и 01.
- Восстановлены ссылки на кампанию Толуса и мини-приключение; заголовок «Неожиданные успехи» во множественном числе, как в оригинале.

### Искусства Грёзы

`src/content/posts/translations/alexandrian-the-dreaming-arts.mdx`

- Исправлен падеж «довериться Песне Грёзы». Восстановлена иллюстрация из локального originals.
- Последовательно сверены лор, три пути и правила навыка. Противоречие trained-only / without any training сохранено как в оригинале. Ранее добавленный лицензионный блок не редактировался.

### Манифест о рельсоводстве — часть 3: полутень проблем

`src/content/posts/translations/alexandrian-the-railroading-manifesto-part-3-penumbra-of-problems.mdx`

- Полная сверка всех разделов и аргумента о песочнице.
- Название согласовано как «Манифест о рельсоводстве — часть 3: полутень проблем»; ссылка на часть4 подписана «Ограничители».
- Смысл precariously balanced восстановлен: хрупкий баланс вместо ошибочного «тщательно сбалансированные».
- Player agency уточнена как свобода действий игроков.
- Восстановлены ссылки на игровые структуры, подготовку ситуаций, «Искусство суждений» и следующую часть; устранены кальки.

### Манифест о рельсоводстве — часть 5: другие ограничители

`src/content/posts/translations/alexandrian-the-railroading-manifesto-part-5-more-chokers.mdx`

- Название цикла: Манифест о рельсоводстве, согласовано с частью 1.
- Ограничение способов решения — точнее, чем двусмысленное ограничение решений.
- Информационные стрелки — литературная правка заголовка.
- Все абзацы, примеры, шесть гексов, ограничения ресурсов, сроки, награды, события, 90 сессий и заключение сверены. Содержательных пропусков нет.

### The Strange — «Гамбит фиолетовой спирали»

`src/content/posts/translations/alexandrian-the-strange-violet-spiral-gambit.mdx`

- Violet spiral перенесён к первому упоминанию; sorcerous assets передано как подспорье, чтобы не смешивать с механикой преимущества D&D; Список откровений согласован с термином revelations list. Проверены все узлы и указания источников улик.

### Гробница ужасов

`src/content/posts/translations/alexandrian-the-tomb-of-horrors.mdx`

- Убраны буквальные «синергия»/«ролевое настроение», сохранён смысл. Для уже скачанных RTF и ZIP добавлены компоненты File. Сверены шахты, глубины, ловушки, КС, урон, раздатки и ссылки на карты.

### Размышляя о боевом духе

`src/content/posts/translations/alexandrian-thinking-about-morale.mdx`

- Испытания Воли заменены на спасброски Воли с английским названием при первом упоминании. Имя Малишевски согласовано с Домашними правилами Джастина. Название цикла унифицировано. После терминологических замен перечитана фраза и исправлено «обычное» на «обычный».

### Размышления о городском исследовании — часть 7: города-государства Judges Guild

`src/content/posts/translations/alexandrian-thinking-about-urbancrawls-part-7-city-states-of-the-judges-guild.mdx`

- Недавнее возрождение издательства вместо не подтверждённого оригиналом возрождения интереса к нему.
- Название уже согласовано с опубликованным началом цикла: Размышления о городском исследовании. Сверены все разделы о четырёх изданиях и заключение; вероятность 38%, процедура 1к6 и процентного броска, длительности ходов, 20%/10%, 10–60 футов, 80 страниц, 1–2 уровня, нормы слухов и взаимодействий сохранены. Подтверждённых технических ошибок нет.

### Мысль дня: двери из синей стали в Толусе

`src/content/posts/translations/alexandrian-thought-of-the-day-blue-doors-of-ptolus.mdx`

- resistant to knock больше не переведено как абсолютное «не поддаются»: двери сопротивляются воздействию заклинания.
- Проверены противопоставление исследования по комнатам/подземной дикой местности и внутримировые точки перехода.

### Мысль дня: история разработки механик НРИ

`src/content/posts/translations/alexandrian-thought-of-the-day-history-of-rpg-mechanical-design.mdx`

- Устранены калька «видна одна дуга» и неудачное «ранние зачинщики».
- Проверены шесть стадий, временная шкала 1970–1990-х, имена систем и заключение о d20/STG.

### Мысль дня: как менялись спасброски

`src/content/posts/translations/alexandrian-thought-of-the-day-the-design-history-of-saving-throws.mdx`

- Исправлено объяснение механики 4e: бросок передаётся от защитника атакующему, а не «меняются местами бросающая и защищающаяся стороны».
- Добавлен оригинал fighter при первом содержательном упоминании класса. Все исторические сравнения и авторская степень уверенности сверены.

### Непроверенное правило d20: проверки за лидером

`src/content/posts/translations/alexandrian-untested-d20-piggybacking.mdx`

- Название цикла Untested согласовано с преобладающим «Непроверенное правило»; остальной текст, вероятности и этапы групповой проверки полностью сверены.

### Непроверенное правило: местный рынок магических предметов

`src/content/posts/translations/alexandrian-untested-the-local-magic-market.mdx`

- Исправлено pawnshops: владельцы ломбардов вместо ростовщиков. Уточнена естественная формулировка обращения с процедурой. Все расчёты рынка сверены.

