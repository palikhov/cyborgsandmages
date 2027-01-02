# Система тегов для `src/content/posts`

Цель: поддерживать единый словарь из 337 смысловых тегов. Авторские теги переводов ведутся отдельно и не входят в тематический лимит.

## Правила

- Использовать канонические теги из списка ниже. Добавлять узкую тему, когда она существенно раскрывается в статье или описывает её основной материал. Например, для статьи о размещении улик подходят `Улики`, а для статьи о структуре расследования — `Детективные приключения`.
- Общий и узкий теги могут сочетаться, когда каждый помогает читателю найти статью. Например, `Столкновения` и `Случайные встречи`.
- Для переводов обычно выбирать 5–7 смысловых тегов по тексту. Теги перевода, автора и системы добавляются отдельно. Общий предел — 10 тегов. Для узкой темы достаточно меньшего числа. Для остальных публикаций обычно использовать 3–6 тегов.
- Первый тег может описывать тип материала: `Перевод`, `Обзор`, `Ресурсы`, `Новости`, `Мысли вслух`, `Дневник разработки`, `Руководство`.
- Для системы/редакции использовать один главный тег: `D&D 5e`, `D&D 2024`, `D&D 3.x`, `AD&D и BECMI`, `OSR`, `Core d20 RPG`, `E5E`, `Tales of Valiant`.
- Для авторов и источников всегда оставлять тег и добавлять в этот список канонических тегов.
- Только у публикаций из `src/content/posts/translations/` обязателен авторский тег. В переводе должен быть ровно один тег из раздела «Авторские теги переводов», и он должен соответствовать значению `author` по таблице ниже.
- Для нового автора перевода создай один уникальный канонический тег, добавь его в раздел «Авторские теги переводов» и зарегистрируй соответствие `author` -> тег. Один автор не должен иметь несколько авторских тегов, а один авторский тег не должен обозначать разных авторов; варианты написания одного имени регистрируй как дополнительные строки с тем же тегом.
- В публикациях вне `translations` авторские теги не используй. Теги сайтов и издательств из раздела «Источники» не считаются авторскими.
- Узкие сущности вроде конкретного заклинания, CR, города, сезона или имени NPC лучше не делать отдельными тегами, если они не образуют заметную серию. Утверждённые исключения перечислены в разделах сеттингов.
- Разделы «Эберрон: …» действуют только в `src/content/posts/eberron/`, а «Забытые Королевства: …» только в `src/content/posts/forgotten-realms/`. Область применения задаёт каталог файла. Общие теги `Eberron`, `Забытые Королевства`, `Кормир`, `Глубоководье`, `Лунное море` сохраняют прежнюю область применения.
- Специальный тег места, народа, божества, организации, события, персонажа или явления назначается только при содержательном раскрытии сущности: истории, устройства, биографии, действий, отношений, владений или деятельности. Простого упоминания, списка имён или примера недостаточно. Для персонажа может учитываться существенный разбор организации под его руководством.
- Все специальные теги входят в общий предел 10 тегов на статью; для них не требуется отдельная квота. Общий и специальный теги допустимо сочетать, например `Пантеоны и божества` и `Шар`, `Организации` и `Зентарим`.
- Используй русские канонические теги `Забытые Королевства`, `Кормир`, `Глубоководье`. Английские названия служат алиасами. Исправленные написания специальных тегов: `Амберли`, `Мэншун`.
- При нормализации в категории `forgotten-realms` сохраняй `Зентарим` и `Орден Латной Перчатки` как специальные теги. В других категориях нормализуй их в `Организации`. Не назначай теги автоматически по совпадению слова.

- Для `Драконьи метки` нужен разбор самих меток, их носителей или институтов Домов. Названия колонки Кита Бейкера недостаточно. Дому посвящён отдельный тег, если описаны его история, службы, устройство или методы работы. Для `Шарн` подходят, например, городской транспорт и жизнь городской верхушки. Пример кампании в городе и шарны Торила сюда не относятся.
- При заполненном списке оставляй обязательные теги и главные темы. Замени менее информативный общий тег, если узкое понятие точнее описывает материал. Сохраняй один тег системы.

## Канонические теги

### Тип материала

1. `Перевод`
2. `Обзор`
3. `Ресурсы`
4. `Новости`
5. `Мысли вслух`
6. `Дневник разработки`
7. `Руководство`

### Игровые системы

8. `D&D 5e`
9. `D&D 2024`
10. `D&D 3.x`
11. `AD&D и BECMI`
12. `OSR`
13. `Core d20 RPG`
14. `E5E`
15. `Tales of Valiant`
16. `Traveler`

### Авторские теги переводов

- `Киборги и Чародеи`

- `Йон Винтер`

- `Джонатан М. Ричардз`

- `Стивен Куртц`

- `Кевин Кроуфорд`

- `Аарон Маркс`

- `Isphus`

- `Ed Larmore`

- `Gundobad`

- `Роджер Мур`
- `Амбер Э. Скотт`
- `Бен Робинсон`
- `Джеймс Малижевски`
- `Мэтт Данн`
- `Скотт Тернбулл`
- `Эд Гринвуд`
- `Эрин Велш`
- `Alexander Macris`
- `Alexandrian`
- `Alexis Smolensk`
- `Alphastream`
- `Amaril`
- `Angry GM`
- `Angela Murray`
- `Anne Hunter`
- `Anthony Huso`
- `Arbrethil`
- `Arnold K`
- `auguryignored`
- `Bartoneus`
- `Basheer Ghouse`
- `Bayli Anderson`
- `Bearded-Devil`
- `Ben L.`
- `Ben Robbins`
- `Beth Ball`
- `Billiam Bannock`
- `Bradford C. Walker`
- `Brandes Stoddard`
- `Bret Devereaux`
- `Brittany Ferrendi`
- `Bruce Heard`
- `C. Stapleford`
- `Charles Ryan`
- `Chris Curran`
- `Chris Harrison`
- `Chris Kutalik`
- `Chris McDowall`
- `Chris Perkins, Greg Bilsland`
- `Chris Sampson`
- `Chris Sniezak`
- `Craig Dedrick`
- `Connor W.`
- `Creighton Broadhurst`
- `Dan Cope`
- `Daniel Maragni`
- `David Hartlage`
- `David J Prokopetz`
- `Delta`
- `DragnaCarta`
- `Dump Stat`
- `Dwiz`
- `Echohawk`
- `elmcat`
- `Eric Diaz`
- `Erik Scott de Bie`
- `Erin D. Smale`
- `Erin M. Evans`
- `Flutes`
- `Forlorn Encystment`
- `Gareth Ryder-Hanrahan`
- `Gary Gygax`
- `Glenn Blacow`
- `Graham Robert Scott`
- `Gus L`
- `Guy Milner`
- `Harry Menear`
- `Icebrick1`
- `Courtney Campbell`
- `Iestwyn`
- `Imperium Romanum`
- `J. Clements`
- `J.T. Evans`
- `Jacob Huebsch`
- `James Haeck`
- `Jason Morgan`
- `Dungeons and Suffering`
- `Paradigm Concepts`
- `Omer Golan-Joel`
- `Level Up Design Team и Randall Right`
- `u/whyismywatchstopped`
- `Rob Bricken`
- `Bruce Nesmith`
- `Hannah Rose`
- `Nicky Rea, Wes Nicholson`
- `Christopher Chinn`
- `Keith Hann`
- `Stephen Payne`
- `Level Up Design Team`
- `Greyhawk Rebooted`
- `Celeste Conowitch, Jeff Lee, Sarah Madsen, Ben McFarland, Kelly Pawlik, Brian Suskind`
- `Євген Мокеєв`
- `John Carney`
- `Paul Wolfe`
- `Luke Gearing`
- `pointyman2000`
- `Lawrence M. Kapture`
- `DM Shade`
- `Matt Mercer`
- `Neal Litherland`
- `Sabazius`
- `Panayiotis Lines`
- `Mike Bernier`
- `Gary Gygax и Dave Arneson`
- `Jacob Hurst, Evan Peterson, Donnie Garcia`
- `Gary Holian, Erik Mona, Sean K Reynolds, Frederick Weining`
- `Dan Dillon, Chris Harris, Jeff Lee`
- `Laura Gray`
- `Mage Hand Press`
- `Антон «Palant» Палихов`
- `Алексей Живцов aka HellFell`
- `Camdon Wright`
- `xanth-the-wizard`
- `Lewis Pulsipher`
- `Brent Dedeaux`
- `Newton Ewell`
- `Dale "Slade" Henson`
- `Arthur Severance, Jon Lamkin, Derek Gray`
- `D&D Adventurers League`
- `Автор публикации в r/dndnext`
- `Wizards of the Coast`
- `Ian Chapman`
- `Rolang`
- `Exoknight`
- `Red Dice Diaries`
- `DC (DungeonCommandr)`
- `Sarah Madsen`
- `Tabletop RPGs`
- `Josh McCrowell`
- `Shonn Everett`
- `Ben Milton, Steven Lumpkin, David Perry`
- `Michael Lambert`
- `Christopher Perkins`
- `David “Zeb” Cook`
- `L. Richard Baker III`
- `Steven E. Schend`
- `Marcus L. Rowland`
- `Jay Dragon`
- `Jared Rascher`
- `Jeff Grubb`
- `Jeff McAleer`
- `Jeff Rients`
- `Jens D.`
- `Jim Parkin`
- `Joe`
- `Joe Inkwell Ideas`
- `Joel H`
- `Joseph Manola`
- `John`
- `John Bell`
- `John Clements & Belinda Hertz`
- `John Large`
- `John Laviolette`
- `Jon Peterson`
- `Jonathan Ball`
- `Jonathan Jacobs`
- `Josh Storey`
- `Joshua Macy`
- `Katrine Wind`
- `Keith Ammann`
- `Keith Baker`
- `Kelly Pawlik`
- `Kenneth Hodges`
- `KibblesTasty`
- `kobo1d`
- `Kobold Press`
- `ktrey`
- `Light`
- `Lilith / Majin Evelyn`
- `Lordmatteus`
- `LS`
- `lorekeeper0`
- `Lori Caskey-Sigety`
- `M.T.Black`
- `Magician`
- `Malcon the Firebringer`
- `Mark A. Hart`
- `Mark Kernow`
- `Martin Ralya`
- `Dr. Nik`
- `Matthew Finch`
- `Melan`
- `Michael Prescott`
- `Michael "Chgowiz" Shorten`
- `Mike Mearls`
- `Monte Cook`
- `Murkdice`
- `Necropraxis`
- `Nick`
- `Odd Skull`
- `Old Dungeon Master`
- `Opal`
- `Orkish Odyssey`
- `pandaniel`
- `Patchwork Paladin`
- `Patrick Benson`
- `Phenomen`
- `Phil Vecchione`
- `Randall Stukey`
- `Raven Crowking`
- `Ravenswing`
- `Riley Silverman`
- `RJ`
- `Robert Conley`
- `Robin Laws`
- `Ronny`
- `Ruprecht`
- `S. John Ross`
- `Sam Sorensen`
- `Scrivener of Doom`
- `Sean K. Reynolds and Owen K.C. Stephens`
- `Sean McGovern`
- `Sean Manning`
- `Senda Linaugh`
- `Serban Ionita`
- `Shawn Merwin`
- `Skerples`
- `Sly Flourish`
- `Sofinho`
- `Steamtunnel`
- `steamtunnel.blogspot.com`
- `Stephen Bandstra`
- `Steve D`
- `technicshistory`
- `The Dragon’s Flagon`
- `The Robgoblin`
- `The Usual Tongues`
- `Tiffany Reynolds`
- `Tomás Giménez Rioja`
- `Troy E. Taylor`
- `Unknown`
- `W. F. Smith`
- `Wallace Cleaves`
- `Walt Ciechanowski`
- `Wayne E. Lee`
- `Xaosseed`
- `Мартин Кристофер`

### Соответствие авторов переводов тегам

| Значение `author` | Авторский тег |
| --- | --- |
| `Киборги и Чародеи` | `Киборги и Чародеи` |
| `Jon Winter` | `Йон Винтер` |
| `Johnathan M. Richards` | `Джонатан М. Ричардз` |
| `Steven Kurtz` | `Стивен Куртц` |
| `Kevin Crawford` | `Кевин Кроуфорд` |
| `Aaron Marks` | `Аарон Маркс` |
| `Isphus` | `Isphus` |
| `Ed Larmore` | `Ed Larmore` |
| `Gundobad` | `Gundobad` |
| `Амбер Э. Скотт` | `Амбер Э. Скотт` |
| `Бен Робинсон` | `Бен Робинсон` |
| `Джеймс Малижевски` | `Джеймс Малижевски` |
| `Мэтт Данн` | `Мэтт Данн` |
| `Скотт Тернбулл` | `Скотт Тернбулл` |
| `Эрин Велш` | `Эрин Велш` |
| `Alexander Macris` | `Alexander Macris` |
| `Alexis Smolensk` | `Alexis Smolensk` |
| `Alphastream` | `Alphastream` |
| `Teos Abadía` | `Alphastream` |
| `Amaril` | `Amaril` |
| `Angry GM` | `Angry GM` |
| `Angela Murray` | `Angela Murray` |
| `Anne Hunter` | `Anne Hunter` |
| `Anthony Huso` | `Anthony Huso` |
| `Arbrethil` | `Arbrethil` |
| `Arnold K` | `Arnold K` |
| `auguryignored` | `auguryignored` |
| `Bartoneus` | `Bartoneus` |
| `Basheer Ghouse` | `Basheer Ghouse` |
| `Bayli Anderson` | `Bayli Anderson` |
| `Bearded-Devil` | `Bearded-Devil` |
| `Ben L.` | `Ben L.` |
| `Ben Robbins` | `Ben Robbins` |
| `Beth Ball` | `Beth Ball` |
| `Billiam Bannock` | `Billiam Bannock` |
| `Bradford C. Walker` | `Bradford C. Walker` |
| `Brandes Stoddard` | `Brandes Stoddard` |
| `Bret Devereaux` | `Bret Devereaux` |
| `Brittany Ferrendi` | `Brittany Ferrendi` |
| `Bruce Heard` | `Bruce Heard` |
| `C. Stapleford` | `C. Stapleford` |
| `Charles Ryan` | `Charles Ryan` |
| `Chris Curran` | `Chris Curran` |
| `Chris Harrison` | `Chris Harrison` |
| `Chris Kutalik` | `Chris Kutalik` |
| `Chris McDowall` | `Chris McDowall` |
| `Chris Perkins, Greg Bilsland` | `Chris Perkins, Greg Bilsland` |
| `Chris Sampson` | `Chris Sampson` |
| `Chris Sniezak` | `Chris Sniezak` |
| `Christopher Sniezak` | `Chris Sniezak` |
| `Craig Dedrick` | `Craig Dedrick` |
| `Connor W.` | `Connor W.` |
| `Courtney Campbell` | `Courtney Campbell` |
| `Creighton Broadhurst` | `Creighton Broadhurst` |
| `Dan Cope` | `Dan Cope` |
| `Daniel Maragni` | `Daniel Maragni` |
| `David Hartlage` | `David Hartlage` |
| `David J Prokopetz` | `David J Prokopetz` |
| `DM David` | `David Hartlage` |
| `Delta` | `Delta` |
| `Dan Collins` | `Delta` |
| `DragnaCarta` | `DragnaCarta` |
| `Dump Stat` | `Dump Stat` |
| `Dwiz` | `Dwiz` |
| `Echohawk` | `Echohawk` |
| `elmcat` | `elmcat` |
| `Ed Greenwood` | `Эд Гринвуд` |
| `Eric Diaz` | `Eric Diaz` |
| `Erik Scott de Bie` | `Erik Scott de Bie` |
| `Erin D. Smale` | `Erin D. Smale` |
| `Erin M. Evans` | `Erin M. Evans` |
| `Flutes` | `Flutes` |
| `Forlorn Encystment` | `Forlorn Encystment` |
| `Gareth Ryder-Hanrahan` | `Gareth Ryder-Hanrahan` |
| `Gary Gygax` | `Gary Gygax` |
| `Glenn Blacow` | `Glenn Blacow` |
| `Graham Robert Scott` | `Graham Robert Scott` |
| `Gus L` | `Gus L` |
| `Guy Milner` | `Guy Milner` |
| `hackandslash` | `Courtney Campbell` |
| `hackslashmaster` | `Courtney Campbell` |
| `Harry Menear` | `Harry Menear` |
| `Icebrick1` | `Icebrick1` |
| `Iestwyn` | `Iestwyn` |
| `Imperium Romanum` | `Imperium Romanum` |
| `J. Clements` | `J. Clements` |
| `J.T. Evans` | `J.T. Evans` |
| `Jacob Huebsch` | `Jacob Huebsch` |
| `James Haeck` | `James Haeck` |
| `Jason Morgan` | `Jason Morgan` |
| `Dungeons and Suffering` | `Dungeons and Suffering` |
| `Paradigm Concepts` | `Paradigm Concepts` |
| `Omer Golan-Joel` | `Omer Golan-Joel` |
| `Level Up Design Team и Randall Right` | `Level Up Design Team и Randall Right` |
| `u/whyismywatchstopped` | `u/whyismywatchstopped` |
| `Rob Bricken` | `Rob Bricken` |
| `Bruce Nesmith` | `Bruce Nesmith` |
| `Hannah Rose` | `Hannah Rose` |
| `Nicky Rea, Wes Nicholson` | `Nicky Rea, Wes Nicholson` |
| `Christopher Chinn` | `Christopher Chinn` |
| `Keith Hann` | `Keith Hann` |
| `Stephen Payne` | `Stephen Payne` |
| `Level Up Design Team` | `Level Up Design Team` |
| `Greyhawk Rebooted` | `Greyhawk Rebooted` |
| `Celeste Conowitch, Jeff Lee, Sarah Madsen, Ben McFarland, Kelly Pawlik, Brian Suskind` | `Celeste Conowitch, Jeff Lee, Sarah Madsen, Ben McFarland, Kelly Pawlik, Brian Suskind` |
| `Євген Мокеєв` | `Євген Мокеєв` |
| `John Carney` | `John Carney` |
| `Paul Wolfe` | `Paul Wolfe` |
| `Luke Gearing` | `Luke Gearing` |
| `pointyman2000` | `pointyman2000` |
| `Lawrence M. Kapture` | `Lawrence M. Kapture` |
| `DM Shade` | `DM Shade` |
| `Matt Mercer` | `Matt Mercer` |
| `Neal Litherland` | `Neal Litherland` |
| `Sabazius` | `Sabazius` |
| `Panayiotis Lines` | `Panayiotis Lines` |
| `Mike Bernier` | `Mike Bernier` |
| `Имя автора в архиве не указано` | `Unknown` |
| `Gary Gygax и Dave Arneson` | `Gary Gygax и Dave Arneson` |
| `Jacob Hurst, Evan Peterson, Donnie Garcia` | `Jacob Hurst, Evan Peterson, Donnie Garcia` |
| `Gary Holian, Erik Mona, Sean K Reynolds, Frederick Weining` | `Gary Holian, Erik Mona, Sean K Reynolds, Frederick Weining` |
| `Dan Dillon, Chris Harris, Jeff Lee` | `Dan Dillon, Chris Harris, Jeff Lee` |
| `Laura Gray` | `Laura Gray` |
| `Mage Hand Press` | `Mage Hand Press` |
| `Антон «Palant» Палихов` | `Антон «Palant» Палихов` |
| `Алексей Живцов aka HellFell` | `Алексей Живцов aka HellFell` |
| `Camdon Wright` | `Camdon Wright` |
| `xanth-the-wizard` | `xanth-the-wizard` |
| `Lewis Pulsipher` | `Lewis Pulsipher` |
| `Brent Dedeaux` | `Brent Dedeaux` |
| `Newton Ewell` | `Newton Ewell` |
| `Dale "Slade" Henson` | `Dale "Slade" Henson` |
| `Arthur Severance, Jon Lamkin, Derek Gray` | `Arthur Severance, Jon Lamkin, Derek Gray` |
| `D&D Adventurers League` | `D&D Adventurers League` |
| `Автор публикации в r/dndnext` | `Автор публикации в r/dndnext` |
| `Wizards of the Coast` | `Wizards of the Coast` |
| `Ian Chapman` | `Ian Chapman` |
| `Rolang` | `Rolang` |
| `Wizards of the Coast (таблица целей), авторы остальных таблиц не указаны` | `Wizards of the Coast` |
| `Exoknight` | `Exoknight` |
| `Red Dice Diaries` | `Red Dice Diaries` |
| `DC (DungeonCommandr)` | `DC (DungeonCommandr)` |
| `Sarah Madsen` | `Sarah Madsen` |
| `Tabletop RPGs` | `Tabletop RPGs` |
| `Josh` | `Josh McCrowell` |
| `Shonn Everett` | `Shonn Everett` |
| `Ben Milton, Steven Lumpkin, David Perry` | `Ben Milton, Steven Lumpkin, David Perry` |
| `Michael Lambert` | `Michael Lambert` |
| `Christopher Perkins` | `Christopher Perkins` |
| `David “Zeb” Cook` | `David “Zeb” Cook` |
| `L. Richard Baker III` | `L. Richard Baker III` |
| `Steven E. Schend` | `Steven E. Schend` |
| `Marcus L. Rowland` | `Marcus L. Rowland` |
| `Jay Dragon` | `Jay Dragon` |
| `Jared Rascher` | `Jared Rascher` |
| `Jeff Grubb` | `Jeff Grubb` |
| `Jeff McAleer` | `Jeff McAleer` |
| `Jeff Rients` | `Jeff Rients` |
| `Jens D.` | `Jens D.` |
| `Jim Parkin` | `Jim Parkin` |
| `Joe` | `Joe` |
| `Joe Inkwell Ideas` | `Joe Inkwell Ideas` |
| `Joe Wetzel` | `Joe Inkwell Ideas` |
| `Joel H` | `Joel H` |
| `Joseph Manola` | `Joseph Manola` |
| `John` | `John` |
| `John Bell` | `John Bell` |
| `John Clements` | `J. Clements` |
| `John Clements & Belinda Hertz` | `John Clements & Belinda Hertz` |
| `John Large` | `John Large` |
| `John Laviolette` | `John Laviolette` |
| `Jon Peterson` | `Jon Peterson` |
| `Jonathan Ball` | `Jonathan Ball` |
| `Jonathan Jacobs` | `Jonathan Jacobs` |
| `Josh Storey` | `Josh Storey` |
| `Joshua Macy` | `Joshua Macy` |
| `Katrine Wind` | `Katrine Wind` |
| `Justin Alexander` | `Alexandrian` |
| `Roger Moore` | `Роджер Мур` |
| `Keith Ammann` | `Keith Ammann` |
| `Keith Baker` | `Keith Baker` |
| `Kelly Pawlik` | `Kelly Pawlik` |
| `Kenneth Hodges` | `Kenneth Hodges` |
| `KibblesTasty` | `KibblesTasty` |
| `kobo1d` | `kobo1d` |
| `Kobold Press` | `Kobold Press` |
| `ktrey` | `ktrey` |
| `Light` | `Light` |
| `Lilith / Majin Evelyn` | `Lilith / Majin Evelyn` |
| `Lordmatteus` | `Lordmatteus` |
| `LS` | `LS` |
| `lorekeeper0` | `lorekeeper0` |
| `Lori Caskey-Sigety` | `Lori Caskey-Sigety` |
| `M.T.Black` | `M.T.Black` |
| `Magician` | `Magician` |
| `Malcon the Firebringer` | `Malcon the Firebringer` |
| `Mark A. Hart` | `Mark A. Hart` |
| `Mark Kernow` | `Mark Kernow` |
| `Martin Ralya` | `Martin Ralya` |
| `Martin-TT` | `Martin Ralya` |
| `Dr. Nik` | `Dr. Nik` |
| `Matthew Finch` | `Matthew Finch` |
| `Melan` | `Melan` |
| `Michael Prescott` | `Michael Prescott` |
| `Michael "Chgowiz" Shorten` | `Michael "Chgowiz" Shorten` |
| `Mike Mearls` | `Mike Mearls` |
| `Майкл Мирлз` | `Mike Mearls` |
| `Michael E. Shea` | `Sly Flourish` |
| `Mike Shea` | `Sly Flourish` |
| `Monte Cook` | `Monte Cook` |
| `Murkdice` | `Murkdice` |
| `Necropraxis` | `Necropraxis` |
| `Nick` | `Nick` |
| `Odd Skull` | `Odd Skull` |
| `Old Dungeon Master` | `Old Dungeon Master` |
| `Opal` | `Opal` |
| `Orkish Odyssey` | `Orkish Odyssey` |
| `pandaniel` | `pandaniel` |
| `Patchwork Paladin` | `Patchwork Paladin` |
| `Patrick Benson` | `Patrick Benson` |
| `Phenomen` | `Phenomen` |
| `Phil Vecchione` | `Phil Vecchione` |
| `Randall Stukey` | `Randall Stukey` |
| `Raven Crowking` | `Raven Crowking` |
| `Ravenswing` | `Ravenswing` |
| `Riley Silverman` | `Riley Silverman` |
| `RJ` | `RJ` |
| `Robert Conley` | `Robert Conley` |
| `Robin D. Laws` | `Robin Laws` |
| `Robin Laws` | `Robin Laws` |
| `Ronny` | `Ronny` |
| `Ruprecht` | `Ruprecht` |
| `S. John Ross` | `S. John Ross` |
| `Sam Sorensen` | `Sam Sorensen` |
| `Scrivener of Doom` | `Scrivener of Doom` |
| `Sean K. Reynolds and Owen K.C. Stephens` | `Sean K. Reynolds and Owen K.C. Stephens` |
| `Sean McGovern` | `Sean McGovern` |
| `Sean Manning` | `Sean Manning` |
| `Senda Linaugh` | `Senda Linaugh` |
| `Serban Ionita` | `Serban Ionita` |
| `Shawn Merwin` | `Shawn Merwin` |
| `Skerples` | `Skerples` |
| `Sofinho - Alone in the Labyrinth` | `Sofinho` |
| `Steamtunnel` | `Steamtunnel` |
| `steamtunnel.blogspot.com` | `steamtunnel.blogspot.com` |
| `Stephen Bandstra` | `Stephen Bandstra` |
| `Steve D` | `Steve D` |
| `The Angry GM` | `Angry GM` |
| `technicshistory` | `technicshistory` |
| `The Dragon’s Flagon` | `The Dragon’s Flagon` |
| `The Robgoblin` | `The Robgoblin` |
| `The Usual Tongues` | `The Usual Tongues` |
| `Tiffany Reynolds` | `Tiffany Reynolds` |
| `Tomás Giménez Rioja` | `Tomás Giménez Rioja` |
| `Troy E. Taylor` | `Troy E. Taylor` |
| `Unknown` | `Unknown` |
| `W. F. Smith` | `W. F. Smith` |
| `Wallace Cleaves` | `Wallace Cleaves` |
| `Walt Ciechanowski` | `Walt Ciechanowski` |
| `Wayne E. Lee` | `Wayne E. Lee` |
| `Xaosseed` | `Xaosseed` |
| `Yora` | `Мартин Кристофер` |
| `Мартин Кристофер` | `Мартин Кристофер` |

### Источники

### Сеттинги и линии материалов

17. `Забытые Королевства`
18. `Eberron`
19. `Marwang`
20. `Ravenloft`
21. `Кормир`
22. `Глубоководье`
23. `Лунное море`
24. `Adventurers League`
25. `Tyranny of Dragons`
26. `Грейхок`
27. `Тёмное Солнце`
28. `Толус`
29. `Spelljammer`

### Игровые темы

30. `Советы Мастеру`
31. `Советы игроку`
32. `Правила`
33. `Homebrew`
34. `Теория НРИ`
35. `Кампания`
36. `Приключения`
37. `Миростроение`
38. `Сражение`
39. `Тактика`
40. `Столкновения`
41. `Массовые сражения`
42. `Бестиарий`
43. `Статблоки`
44. `Классы`
45. `Расы`
46. `Заклинания`
47. `Магические предметы`
48. `Снаряжение`
49. `Экономика`
50. `Исследование`
51. `Гекскраул`
52. `Социальные взаимодействия`
53. `Простой`
54. `Город`
55. `Организации`
56. `Подземелье`

### Ведение игры

57. `Подготовка к игре` — Подготовка конкретной игровой встречи: заметки, материалы и план сессии.
58. `Импровизация` — Приёмы создания материала и принятия решений на ходу.
59. `Темп игры` — Ускорение, замедление и ритм сессий, боёв или приключений.
60. `Игровые сцены` — Кадрирование, переходы и построение отдельных сцен.
61. `Решения игроков` — Значимый выбор, его последствия и свобода действий игроков.
62. `Отыгрыш` — Приёмы изображения персонажа и взаимодействия от его лица.
63. `Журналы кампаний` — Ведение журнала, записи событий и разборы на основе записей кампании.
64. `Инструменты Мастера` — Ширмы, памятки, чек-листы и другие рабочие материалы ведущего.
65. `Решения Мастера` — Рулинги и разрешение конкретных действий за столом.
66. `Обучение игре` — Введение новых игроков и ведущих в НРИ и обучение игровым навыкам.
67. `Повествование в НРИ` — История, драматургия и нарративные приёмы в ролевой игре.
68. `Информация за столом` — Передача игрокам сведений, открытых механик и контекста для решений.
69. `Организованная игра` — Правила, проведение и организация игр в рамках открытых программ и клубов.
70. `Нулевая сессия` — Согласование ожиданий, персонажей и условий кампании до начала игры.
71. `Открытый стол` — Организация кампании с меняющимся составом игроков и доступом к игре для новых участников.

### Приключения и кампании

72. `Структура приключений` — Организация сцен, событий и связей в приключении.
73. `Узловая структура` — Проектирование сценариев через узлы и связи между ними.
74. `Песочница` — Подготовка и ведение открытой кампании со свободой маршрута.
75. `Детективные приключения` — Проектирование и ведение расследований.
76. `Улики` — Создание, размещение и обнаружение информации, ведущей к выводам.
77. `Сюжетные зацепки` — Поводы вовлечь героев в приключение и зацепки для новых линий.
78. `НИП` — Создание, описание и ведение неигровых персонажей.
79. `Адаптация приключений` — Переделка опубликованных модулей и перенос между системами или сеттингами.
80. `Подготовка кампании` — Выбор исходных условий и подготовка старта кампании.
81. `Эпизоды кампаний` — Пересказы игровых эпизодов и авторские разборы сыгранных сцен.
82. `Мегаподземелья` — Подготовка, ведение и устройство больших многоуровневых подземелий.
83. `Состояние кампании` — Записи о событиях, изменениях мира и положении дел между сессиями.
84. `Управление владениями` — Правила и практика управления доменами, территориями и твердынями.

### Исследование и локации

85. `Путешествия` — Переходы, маршруты, время и процедуры перемещения.
86. `Выживание` — Истощение, запасы и опасности среды во время выживания.
87. `Навигация` — Ориентирование на местности, прокладывание маршрута и потеря пути.
88. `Карты` — Картография и использование карт во время игры.
89. `Проектирование подземелий` — Планировка, связи, уровни и комнаты подземелий.
90. `Ловушки` — Создание, обнаружение, обезвреживание или подбор ловушек.
91. `Случайные встречи` — Генерация и использование случайных встреч и блуждающих монстров.
92. `Случайные таблицы` — Готовые таблицы и методы генерации случайных результатов.
93. `Городское исследование` — Маршруты и процедуры исследования города в формате citycrawl.
94. `Игровые процедуры` — Повторяемые последовательности действий ведущего и игроков.
95. `Дикая местность` — Организация исследования лесов, гор и иных открытых территорий.
96. `Скрытность и проникновение` — Правила скрытности, обхода охраны и проникновения в игровые локации.
97. `Ключи локаций` — Подготовка и использование описаний комнат, гексов и других локаций.
98. `Воздушные корабли` — Устройство, экипажи и эксплуатация летательных кораблей в атмосфере.
99. `Мореплавание` — Морские пути, суда, флот, жизнь моряков и пиратов.
100. `Погони` — Как строить и проводить сцены преследования и побега.
101. `Поинткраул` — Исследование сети значимых мест и путей между ними.

### Механики и персонажи

102. `Проверки и сложность` — Выбор проверки, класса сложности и условий разрешения действия.
103. `Спасброски` — Механика и применение спасбросков.
104. `Вероятности` — Анализ распределений бросков и шансов исходов.
105. `Создание персонажа` — Процедура и выборы при создании нового героя.
106. `Подклассы` — Архетипы и специализации внутри классов.
107. `Черты` — Черты как опции персонажа, включая подборки и правила.
108. `Навыки` — Списки навыков, их применение и дизайн.
109. `Развитие персонажа` — Рост возможностей героя между уровнями и в ходе кампании.
110. `Награды и опыт` — Опыт, сокровища и другие награды за игровые достижения.
111. `Предыстории персонажей` — Игровые предыстории и включение прошлого героя в кампанию.
112. `Отдых и восстановление` — Короткий и длительный отдых, лечение и восстановление ресурсов.
113. `Заклинания сквозь эпохи` — Сравнение конкретных заклинаний между редакциями.
114. `История классов` — Эволюция классов и их механик между редакциями и игровыми системами.
115. `Псионика` — Псионические способности, классы и правила.
116. `Алхимия и травничество` — Алхимические и травнические процедуры, смеси и товары.
117. `Создание предметов` — Изготовление, зачарование и ремонт предметов.
118. `Здоровье и травмы` — Хиты, ранения, лечение, болезни и последствия тяжёлых травм.

### Бой и противники

119. `Инициатива` — Порядок действий и процедуры инициативы.
120. `Дистанция и укрытие` — Дальность, линии видимости и защита от атак за укрытием.
121. `Мораль и отступление` — Боевой дух, бегство, сдача и отступление.
122. `Тактика монстров` — Способы использовать поведение и боевые приёмы существ.
123. `Создание монстров` — Проектирование существ, подбор характеристик и шаблоны боевых ролей.
124. `Оружие и доспехи` — Правила, характеристики и справки об оружии, щитах и доспехах.
125. `Баланс столкновений` — Оценка сложности встречи, бюджет противников и показатель опасности.
126. `Боевые приёмы` — Манёвры и опции атаки, защиты, контроля или перемещения в бою.
127. `Фортификация и осады` — Строительство укреплений, их оборона и осадные действия.
128. `Нежить` — История, способности и варианты нежити.
129. `Драконы` — Драконы как существа, их свойства, поведение и роль в мире.
130. `Виды монстров` — Серии обзоров отдельных групп монстров и их вариантов.

### Миры и взаимодействия

131. `Поселения` — Устройство и создание населённых пунктов, включая деревни.
132. `Политика и власть` — Власть, управление, элиты и политические отношения.
133. `Культы и религия` — Культы, церкви, обряды и религиозные институты.
134. `Пантеоны и божества` — Боги, пантеоны и отношения между божествами.
135. `Космология` — Устройство планов, миров и мультивселенной.
136. `Торговля и ремесло` — Рынки, торговцы, производство и ремесленные правила.
137. `История НРИ` — Происхождение и развитие игр, изданий и игровых практик.
138. `Дизайн НРИ` — Разработка игровых систем и общие принципы проектирования механик.
139. `Реакции и переговоры` — Броски реакции, переговоры и установление отношения при встрече.
140. `История сеттингов` — Хронология, ключевые события и развитие регионов вымышленных миров.
141. `Культура и обычаи` — Культура, обычаи, повседневность и традиции жителей миров.
142. `Демография` — Численность, распределение и устройство населения.
143. `Исторические реалии` — Исторические источники и модели, применимые к фэнтезийным мирам.
144. `Фэнтезийные жанры` — Разбор жанров и их использование в настольной игре.
145. `Деньги и цены` — Валюты, стоимость товаров, оплата услуг и ценообразование.
146. `Продовольствие и земледелие` — Производство, хранение и доступность пищи в вымышленных и исторических обществах.
147. `Дворянство` — Дворянские семьи, титулы и привилегии, источники дохода и обязанности знати.
148. `Игры и состязания` — Игры в кости, карточные и настольные игры, турниры и спортивные состязания персонажей.
149. `Календари и праздники` — Летоисчисление, распорядок года, праздничные дни и обряды.
150. `Наёмники` — Найм, жалованье, лояльность, устройство и применение наёмных отрядов.
151. `Таверны и постоялые дворы` — Устройство заведений, хозяева, посетители и сцены в общем зале.
152. `Языки и письменность` — Создание, изучение и употребление языков, систем письма и алфавитов.

### Народы и существа

153. `Вампиры` — Вампиризм, порождения вампиров, их общества и охота на них.
154. `Драконорождённые` — Культура, история и игровые варианты драконорождённых.
155. `Дроу` — Общество, происхождение, методы и игровые варианты тёмных эльфов.
156. `Ликантропия` — Проклятие, превращения, жизнь ликантропов и борьба с ними.

### Забытые Королевства: регионы

157. `Агларонд`
158. `Амн`
159. `Анаурох`
160. `Вааса`
161. `Дамара`
162. `Дикий Фронтир`
163. `Долины`
164. `Западное Сердцеземье`
165. `Импилтур`
166. `Калимшан`
167. `Мулхоранд`
168. `Мургом`
169. `Нарфелл`
170. `Острова Муншае`
171. `Побережье Мечей`
172. `Подземье`
173. `Рашемен`
174. `Север`
175. `Сембия`
176. `Серебряные Пределы`
177. `Теск`
178. `Тетир`
179. `Тэй`
180. `Унтер`
181. `Халруаа`
182. `Чессента`
183. `Чондат`
184. `Чульт`
185. `Шаар`
186. `Незерил`
187. `Тенистая Долина`
188. `Эвермит`

### Забытые Королевства: божества

189. `Азут`
190. `Амаунатор`
191. `Амберли`
192. `Асмодей`
193. `Баал`
194. `Бахамут`
195. `Бейн`
196. `Бешаба`
197. `Ваэраун`
198. `Вокин`
199. `Гонд`
200. `Денейр`
201. `Ильматер`
202. `Келемвор`
203. `Латандер`
204. `Ллиира`
205. `Ллос`
206. `Ловиатар`
207. `Малар`
208. `Маск`
209. `Миликки`
210. `Миркул`
211. `Мистра`
212. `Морадин`
213. `Нулл`
214. `Огма`
215. `Ориль`
216. `Саврас`
217. `Селунэ`
218. `Сиаморф`
219. `Сильванус`
220. `Суни`
221. `Талос`
222. `Темпус`
223. `Тиамат`
224. `Тимора`
225. `Тир`
226. `Торм`
227. `Хельм`
228. `Цирик`
229. `Чонти`
230. `Шар`
231. `Эйлистри`
232. `Эльдат`

### Забытые Королевства: города и поселения

233. `Берегост`
234. `Врата Балдура`
235. `Кэндлкип`
236. `Лускан`
237. `Мулмастер`
238. `Невервинтер`
239. `Прокампур`
240. `Сильверимун`
241. `Флан`
242. `Хиллсфар`
243. `Миф Драннор`
244. `Сюзейл`

### Забытые Королевства: подземелья

245. `Подгорье`

### Забытые Королевства: организации

246. `Альянс Лордов`
247. `Арфисты`
248. `Зентарим`
249. `Изумрудный Анклав`
250. `Красные Волшебники Тэя`
251. `Культ Дракона`
252. `Орден Латной Перчатки`

### Забытые Королевства: именные персонажи

253. `Азун IV`
254. `Алаундо`
255. `Алусейр Обарскир`
256. `Алустриэль Сильверхэнд`
257. `Артемис Энтрери`
258. `Асерерак`
259. `Воло`
260. `Дагульт Неверэмбер`
261. `Джарлакс`
262. `Дёрнан`
263. `Дриззт До’Урден`
264. `Карсус`
265. `Келбен Арунсун`
266. `Лаэраль Сильверхэнд`
267. `Минск`
268. `Мэншун`
269. `Пиргерон Паладинсон`
270. `Саммастер`
271. `Сзасс Тэм`
272. `Фзоул Чембрил`
273. `Халастер Блэкклок`
274. `Эльминстер`
275. `Вангердагаст`
276. `Занатар`
277. `Мирт Ростовщик`
278. `Симбул`
279. `Филфаэрил Обарскир`
280. `Шторм Сильверхэнд`

### Эберрон: драконьи метки и Дома

281. `Дом Вадалис`
282. `Дом Галланда`
283. `Дом Денейт`
284. `Дом Джораско`
285. `Дом Каннит`
286. `Дом Кундарак`
287. `Дом Лирандар`
288. `Дом Медани`
289. `Дом Ориен`
290. `Дом Сивис`
291. `Дом Тарашк`
292. `Дом Тарканан`
293. `Дом Туранни`
294. `Дом Фиарлан`
295. `Драконьи метки`

### Эберрон: государства и регионы

296. `Аэренал`
297. `Бреландия`
298. `Владения Мрора`
299. `Галифар`
300. `Дакан`
301. `Дроаам`
302. `Зиларго`
303. `К’барра`
304. `Каррнат`
305. `Лхазаарские княжества`
306. `Ондейр`
307. `Равнины Таленты`
308. `Сайр`
309. `Страна Скорби`
310. `Трейн`
311. `Элдинские Просторы`

### Эберрон: города и поселения

312. `Атур`
313. `Порог`
314. `Шарн`

### Эберрон: планы

315. `Дал Куор`
316. `Долурр`
317. `Теланис`

### Эберрон: верования и организации

318. `Аурум`
319. `Владыки Пыли`
320. `Грезящая Тьма`
321. `Кровь Вол`
322. `Серебряное Пламя`
323. `Сонм Владык`
324. `Тёмная Шестёрка`

### Эберрон: народы и существа

325. `Даэлкиры`
326. `Калаштары`
327. `Кованые`
328. `Куори`

### Эберрон: именные персонажи

329. `Кайус III`
330. `Мордейн Ткач Плоти`
331. `Сора Келл`
332. `Хектула`
333. `Эрандис Вол`

### Эберрон: история и магия

334. `Драконье Пророчество`
335. `Драконьи осколки`
336. `Последняя война`
337. `Траур`

## Алиасы для нормализации

### Регистр, язык и написание

- `hexcrawl`, `Hexcrawl`, `гекскраул`, `Гекс`, `hex`, `HEXPLORATIONS` -> `Гекскраул`
- `Forgotten Realms`, `Забытые Королевства`, `Фаэрун` -> `Забытые Королевства`
- `Waterdeep`, `Вотердип`, `Глубоководье` -> `Глубоководье`
- `Cormyr`, `Кормир` -> `Кормир`
- `Лига Авантюристов`, `Adventurers League`, `adventurers-league` -> `Adventurers League`
- `Tyranny of Dragons`, `Hoard of the Dragon Queen`, `Rise of Tiamat`, `Тирания драконов`, `Клад Королевы Драконов`, `Восстание Тиамат` -> `Tyranny of Dragons`
- `cored20` -> `Core d20 RPG`
- `советы`, `Советы мастеру`, `Советы Мастеру`, `GM Advice`, `GM Tips`, `dm-tips`, `Мастеру`, `Начинающему Мастеру` -> `Советы Мастеру`
- `Советы игроку`, `Советы игрокам`, `Советы Игроку`, `Игроку`, `Опции игрока`, `Опции игроков` -> `Советы игроку`
- `homebrew`, `Homebrew`, `Хоумбрю`, `Изменения`, `Измененные заклинания` -> `Homebrew`
- `теория`, `Теория`, `GNS`, `Большая модель`, `Структура игры` -> `Теория НРИ`
- `кампания`, `Кампании`, `campaign`, `campaign activity`, `campaign-activity` -> `Кампания`
- `город`, `Город`, `cityscape` -> `Город`
- `Citycrawl`, `Городской краул` -> `Городское исследование`
- `Сражения`, `сражение`, `combat` -> `Сражение`
- `столкновения` -> `Столкновения`
- `Challenge Rating`, `CR`, `Показатель Опасности` -> `Баланс столкновений`
- `Случайные столкновения`, `random encounters`, `Блуждающие монстры` -> `Случайные встречи`
- `Массовое сражение`, `массовые сражения`, `mass combat`, `battlesystem` -> `Массовые сражения`
- `Bestiary`, `Существа`, `Существо`, `creature`, `Виды существ`, `Категории существ` -> `Бестиарий`
- `Статблок`, `Стат блок`, `statblock`, `Шаблон существа`, `Шаблоны существ` -> `Статблоки`
- `Классовые архетипы`, `Сабклассы`, `Subclasses` -> `Подклассы`
- `Раса`, `Расы`, `Подраса`, `Происхождение`, `эльфы` -> `Расы`
- `Заклинание`, `spell`, `spells`, `Новые заклинания` -> `Заклинания`
- `Волшебные предметы`, `Магические предметы`, `magic items`, `Создание магических предметов`, `Создание волшебных предметов` -> `Магические предметы`
- `Cнаряжение`, `Снаряжение авантюриста`, `Материалы`, `металлы` -> `Снаряжение`
- `Оружие`, `Доспехи`, `Щиты`, `Доспехи и щиты` -> `Оружие и доспехи`
- `Ценообразование`, `Цены`, `Деньги` -> `Деньги и цены`
- `demographics` -> `Демография`
- `Торговля`, `Ремесло` -> `Торговля и ремесло`
- `исследование`, `Exploration` -> `Исследование`
- `дикая местность`, `wilderness` -> `Дикая местность`
- `travel`, `Путешествие`, `Подорожі` -> `Путешествия`
- `Социальное взаимодействие`, `социальные взаимодействия`, `Социальные столкновения`, `Социальное столкновение`, `Социальные механики`, `Убеждение`, `Дипломатия` -> `Социальные взаимодействия`
- `downtime`, `деятельность простоя`, `Деятельность простоя`, `Деятельность во время простоя`, `Простой`, `Свободное время` -> `Простой`
- `Организация`, `Фракции` -> `Организации`
- Только вне категории `forgotten-realms`: `Орден Латной Перчатки`, `Зентарим` -> `Организации`
- Только в категории `forgotten-realms`: `Умберли` -> `Амберли`; `Мансhoон`, `Мансхоон`, `Manshoon` -> `Мэншун`

- `Эберрон` -> `Eberron`

#### Общие темы и сеттинги

- `Vampires` -> `Вампиры`
- `Airships` -> `Воздушные корабли`
- `Greyhawk` -> `Грейхок`
- `Знать` -> `Дворянство`
- `Драконорожденные`, `Dragonborn` -> `Драконорождённые`
- `Drow` -> `Дроу`
- `Игры в мире кампании` -> `Игры и состязания`
- `Календари`, `Праздники` -> `Календари и праздники`
- `Ликантропы`, `Lycanthropy` -> `Ликантропия`
- `Seafaring` -> `Мореплавание`
- `Наемники`, `Mercenaries` -> `Наёмники`
- `Session Zero` -> `Нулевая сессия`
- `Open Table` -> `Открытый стол`
- `Chases` -> `Погони`
- `Pointcrawl` -> `Поинткраул`
- `Таверны`, `Постоялые дворы` -> `Таверны и постоялые дворы`
- `Dark Sun` -> `Тёмное Солнце`
- `Ptolus` -> `Толус`
- `Языки` -> `Языки и письменность`
- `Спеллджаммер` -> `Spelljammer`

#### Только в категории `eberron`

- `Atur` -> `Атур`
- `Aurum` -> `Аурум`
- `Aerenal` -> `Аэренал`
- `Breland` -> `Бреландия`
- `Mror Holds` -> `Владения Мрора`
- `Lords of Dust` -> `Владыки Пыли`
- `Galifar` -> `Галифар`
- `Dreaming Dark` -> `Грезящая Тьма`
- `Dhakaan` -> `Дакан`
- `Dal Quor` -> `Дал Куор`
- `Daelkyr` -> `Даэлкиры`
- `Dolurrh` -> `Долурр`
- `House Vadalis`, `Вадалис` -> `Дом Вадалис`
- `House Ghallanda`, `Галланда` -> `Дом Галланда`
- `House Deneith`, `Денейт` -> `Дом Денейт`
- `House Jorasco`, `Джораско` -> `Дом Джораско`
- `House Cannith`, `Каннит` -> `Дом Каннит`
- `House Kundarak`, `Кундарак` -> `Дом Кундарак`
- `House Lyrandar`, `Лирандар` -> `Дом Лирандар`
- `House Medani`, `Медани` -> `Дом Медани`
- `House Orien`, `Ориен` -> `Дом Ориен`
- `House Sivis`, `Сивис` -> `Дом Сивис`
- `House Tharashk`, `Тарашк` -> `Дом Тарашк`
- `House Tarkanan`, `Тарканан` -> `Дом Тарканан`
- `House Thuranni`, `Туранни` -> `Дом Туранни`
- `House Phiarlan`, `Фиарлан` -> `Дом Фиарлан`
- `Draconic Prophecy` -> `Драконье Пророчество`
- `Dragonmarks` -> `Драконьи метки`
- `Dragonshards` -> `Драконьи осколки`
- `Droaam` -> `Дроаам`
- `Zilargo` -> `Зиларго`
- `Q’barra` -> `К’барра`
- `Kaius III` -> `Кайус III`
- `Kalashtar` -> `Калаштары`
- `Karrnath` -> `Каррнат`
- `Warforged` -> `Кованые`
- `Blood of Vol` -> `Кровь Вол`
- `Quori` -> `Куори`
- `Lhazaar Principalities` -> `Лхазаарские княжества`
- `Mordain the Fleshweaver` -> `Мордейн Ткач Плоти`
- `Aundair` -> `Ондейр`
- `Threshold` -> `Порог`
- `Last War` -> `Последняя война`
- `Talenta Plains` -> `Равнины Таленты`
- `Cyre` -> `Сайр`
- `Silver Flame` -> `Серебряное Пламя`
- `Sovereign Host` -> `Сонм Владык`
- `Sora Kell` -> `Сора Келл`
- `Mournland` -> `Страна Скорби`
- `Thelanis` -> `Теланис`
- `Dark Six` -> `Тёмная Шестёрка`
- `The Mourning` -> `Траур`
- `Thrane` -> `Трейн`
- `Hektula` -> `Хектула`
- `Sharn` -> `Шарн`
- `Eldeen Reaches` -> `Элдинские Просторы`
- `Erandis Vol`, `Леди Иллмарроу`, `Lady Illmarrow` -> `Эрандис Вол`

#### Только в категории `forgotten-realms`

- `Сьюни` -> `Суни`
- `Кельбен Арунсун` -> `Келбен Арунсун`
- `Алусайр Обарскир` -> `Алусейр Обарскир`
- `Дикое Пограничье` -> `Дикий Фронтир`
- `Илматер` -> `Ильматер`
- `Фзул Чембрил` -> `Фзоул Чембрил`
- `Пиргейрон Паладинсон` -> `Пиргерон Паладинсон`
- `Vangerdahast` -> `Вангердагаст`
- `Xanathar`, `Ксанатар` -> `Занатар`
- `Mirt`, `Мирт` -> `Мирт Ростовщик`
- `Myth Drannor` -> `Миф Драннор`
- `Netheril`, `Нетерил` -> `Незерил`
- `Undermountain` -> `Подгорье`
- `The Simbul` -> `Симбул`
- `Suzail` -> `Сюзейл`
- `Shadowdale` -> `Тенистая Долина`
- `Filfaeril`, `Филфаэрил` -> `Филфаэрил Обарскир`
- `Storm Silverhand` -> `Шторм Сильверхэнд`
- `Evermeet` -> `Эвермит`

### Редакции и системы

- `5e`, `D&D`, `D&D 5e` -> `D&D 5e`
- `D&D 2024`, `D&D 5e 2024` -> `D&D 2024`
- `D&D 3.5`, `D&D 3.5e`, `D&D 3e`, `D&D 3.0` -> `D&D 3.x`
- `AD&D 2`, `AD&D 2e`, `AD&D 2ed`, `AD&D 2 ed`, `BECMI`, `OD&D` -> `AD&D и BECMI`
- `Level Up`, `Advanced 5e`, `e5e` -> `E5E`
- `Tales of Valiant`, `ToV` -> `Tales of Valiant`
- `Traveller` -> `Traveler`

### Авторы и источники

- `The Alexandrian`, `Alexandrian` -> `Alexandrian`
- `Angry GM`, `The Angry GM` -> `Angry GM`
- `Ed Greenwood`, `Эд Гринвуд` -> `Эд Гринвуд`
- `Slyflourish`, `Sly Flourish`, `Mike Shea`, `LazyDM` -> `Sly Flourish`
- `Kobold Press`, `Tome of Heroes` -> `Kobold Press`

Алиасы в этом разделе нормализуют старые и входные значения тегов, но не задают соответствие поля `author` авторскому тегу. Для переводов источником истины служит таблица «Соответствие авторов переводов тегам».

## Что убрать как отдельные теги

Эти группы лучше переносить в текст, заголовок или описание, но не держать как отдельные теги:

- номера сезонов: `Сезон 1`, `Сезон 7`, `season-3`;
- конкретные CR: `CR1`, `CR 4`, `CR 9`;
- отдельные заклинания: `Counterspell`, `Animate Dead`, `Парящий диск`;
- отдельные предметы: `Копье`, `Зелье лечения`, `кольцо`;
- одиночные имена и места без серии: `Марванг`, `Зетамар`; для разделов обоих сеттингов действует исключение выше;
- технические следы импорта: `wordpress-crosspost`, `downloads`, `articles`, `MDX`, `Astro`;
- опечатки: `Мыслм вслух`, `Показатель опасноти`, `Cнаряжение`.

