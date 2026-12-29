# Забытые Королевства. Архив Wizards of the Coast

[Очередь](queue.json) · [Журнал](progress.json) · [Итоговая сверка](results/reviews/final.md) · [Ведомость файлов и проверок](results/reviews/final.json) · [Общий глоссарий](../../translation-glossary.md)

В очереди 370 материалов из 12 серий. В репозитории зарегистрировано **369**, дубликатов 0, заблокирован 1. Ожидающих и активных статей нет. После RP-022 приняты ещё 104 материала. Все 370 заголовков внесены в раздел Забытых Королевств общего словаря.

| Что проверено | Итог |
|---|---:|
| Соответствия в таблицах опубликованных переводов с повторами | 64354 |
| Записи раздела глоссария по всем 370 материалам | 21009 |
| Редакторские исправления по сохранённым построчным сравнениям | 2102 |
| Вставки изображений | 508 |
| Разные файлы изображений и карт в public/images | 335 |
| Дополнительная обложка в src/assets | 1 |
| ZIP в публикациях | 66 |
| Файлы внутри этих ZIP | 81 |
| Ссылки на статьи сайта | 120 |
| Ссылки на якоря той же статьи | 367 |
| Внешние адреса без свежей сетевой проверки, кроме оригиналов | 108 |
| Адреса оригиналов без повторного сетевого запроса | 369 |

Доступность 477 различных URL опубликованных статей в сети повторно не подтверждалась. Это 351 внешнее упоминание по парам «статья и адрес» и 369 ссылок на оригиналы. В черновике ES-067 ещё один адрес оригинала. Проверены соответствие снимкам, параметрам x, оглавлениям, соседним выпускам и записи в реестрах. Сетевые ответы, полученные ранее, указаны в отчётах статей.

Для 238 принятых переводов от RL-021 до AL-012 подсчитаны добавленные и заменённые строки редакторских сравнений без даты. До RL-021 у 131 материала нет единого формата сравнения. Их правки описаны в отчётах и не включены в это число. Зафиксировано 8 обновлений обратных ссылок при регистрации. Повторная итоговая проверка не потребовала правок опубликованных текстов.

## Незавершённая статья

**ES-067. Эльминстер говорит. Итоговый сборник.** Windows отказала в записи public/files/downloads/ES_ARCHIVE.zip, в том числе при повторной попытке после AL-012. Три запроса на разрешение копирования без перезаписи отклонены с сообщением approval request failed. Проверенный ZIP занимает 288 740 байт. Две иллюстрации и MDX готовы. Сборник содержит один PDF из 89 страниц. Сопоставлены 66 выпусков, разобраны 35 расхождений. Повторный учёт этих статей исключён. В таблице перевода ещё 25 пар, в том числе 12 новых. Статья не зарегистрирована, недействующей ссылки на вложение в публикациях нет. После восстановления доступа проверить хеш ZIP, скопировать вложение, вернуть MDX и обновить дату, манифест и подборки. Повторить проверку правок, preview и все стадии регистрации в pipeline.

[Отчёт по ES-067](results/ES-067/report.md) · [Подготовленный MDX](results/ES-067/elminster-speaks-wrapup-compilation.mdx) · [Сопоставление 66 выпусков](results/ES-067/es67-comparison.json)

## Итоги по сериям

| Серия и сверка | В очереди | Готово | Блокировки | Пар | Впервые | Строк исправлено | Вставки | ZIP | Внешние URL |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [RU · Return to Undermountain](results/reviews/series-RU.md) | 28 | 28 | 0 | 3446 | 1451 | — | 67 | 66 | 38 |
| [PG · Perilous Gateways](results/reviews/series-PG.md) | 30 | 30 | 0 | 10958 | 3347 | — | 163 | 0 | 33 |
| [RT · Rand’s Travelogue](results/reviews/series-RT.md) | 21 | 21 | 0 | 2821 | 854 | — | 37 | 0 | 3 |
| [BK · Border Kingdoms](results/reviews/series-BK.md) | 32 | 32 | 0 | 5051 | 2047 | — | 35 | 0 | 1 |
| [RL · Realmslore](results/reviews/series-RL.md) | 92 | 92 | 0 | 9682 | 4525 | 270 | 26 | 0 | 6 |
| [MC · Mintiper’s Chapbook](results/reviews/series-MC.md) | 10 | 10 | 0 | 3075 | 1304 | 147 | 17 | 0 | 0 |
| [WN · Wyrms of the North](results/reviews/series-WN.md) | 30 | 30 | 0 | 11992 | 2619 | 945 | 51 | 0 | 13 |
| [RP · Realms Personalities](results/reviews/series-RP.md) | 30 | 30 | 0 | 6582 | 1245 | 269 | 26 | 0 | 11 |
| [RB · Realms by Night](results/reviews/series-RB.md) | 11 | 11 | 0 | 1085 | 410 | 73 | 10 | 0 | 1 |
| [CV · Circle of Vehlarr](results/reviews/series-CV.md) | 7 | 7 | 0 | 1018 | 370 | 54 | 7 | 0 | 0 |
| [ES · Elminster Speaks](results/reviews/series-ES.md) | 67 | 66 | 1 | 5989 | 2410 | 261 | 67 | 0 | 0 |
| [AL · Adventure Locales](results/reviews/series-AL.md) | 12 | 12 | 0 | 2655 | 427 | 83 | 2 | 0 | 10 |

Пары, правки, вставки, вложения и внешние URL приведены для зарегистрированных статей. Первые употребления включают ES-067. Одинаковые URL в разных сериях в общем итоге учтены один раз. Прочерк означает отсутствие сопоставимой построчной статистики, у RL она начинается с RL-021.

## Источники и оговорки

- Использованы отдельные снимки и полные локальные копии HTML, архивов, карт и приложений. Ссылки оригиналов взяты из очереди. Для недостающих страниц использованы ранее полученные снимки Wayback. В RU-001 архивный API подтвердил снимок 20161031221137. Прямой запрос вернул 429, официальный сайт переадресовал на корпоративную страницу. Повторных запросов ради проверки доступности не было.
- В RU-006 недоступен вводный рисунок. Есть план комнаты конкурса и карта расположения. В RU-013 доступна текстовая копия, состав исходной графики не установлен. В RU-028 три собственных приложения сохранены. Два адреса стороннего справочника tsr9538.zip оставлены внешними из-за 404, переадресации и 429. В PG-005 проверены различия двух версий карты, дана ссылка на страницу 11 PDF.
- Восстановлены 23 отдельных снимка RU-001–023. SHA-256 извлечённого текста совпали с ранее записанными значениями. В RL-024 использована извлечённая страница из WAF. В RL-023–025 сохранена исходная нумерация I, II, IV без вымышленной части III.
- Декодированы локальные иллюстрации и карты. В public/images 334 разные контрольные суммы на 335 путей. В PG-002 и PG-021 карта Триэля одинакова, подписи относятся к своим статьям. Обложка RU-001 совпала с первой иллюстрацией. Вставки считаются с повторами, пути включают отдельно открываемые карты. Для опубликованных ZIP проверены наличие, размер, SHA-256 и CRC каждого элемента.
- Число первых употреблений получено по наименьшей позиции среди ID в строке общего словаря после перекрёстных сверок. Метки «Добавлено» отражают момент редакторского решения. Расхождения с текущим распределением возникают при обнаружении более ранних употреблений. Из 21 009 записей 20 997 впервые встречаются в принятых переводах, ещё 12 в ES-067.
- Внешние адреса проверены по сохранённым данным. Наличие рабочей страницы по каждому URL сегодня не гарантируется. Сборка, коммит, push и деплой не выполнялись.

## Контрольные сверки

[after-3](results/reviews/after-3.md) · [after-10](results/reviews/after-10.md) · [after-20](results/reviews/after-20.md) · [after-30](results/reviews/after-30.md) · [after-40](results/reviews/after-40.md) · [after-50](results/reviews/after-50.md) · [after-60](results/reviews/after-60.md) · [after-70](results/reviews/after-70.md) · [after-80](results/reviews/after-80.md) · [after-90](results/reviews/after-90.md) · [after-100](results/reviews/after-100.md) · [after-110](results/reviews/after-110.md) · [after-120](results/reviews/after-120.md) · [after-130](results/reviews/after-130.md) · [after-140](results/reviews/after-140.md) · [after-150](results/reviews/after-150.md) · [after-160](results/reviews/after-160.md) · [after-170](results/reviews/after-170.md) · [after-180](results/reviews/after-180.md) · [after-190](results/reviews/after-190.md) · [after-200](results/reviews/after-200.md) · [after-210](results/reviews/after-210.md) · [after-220](results/reviews/after-220.md) · [after-230](results/reviews/after-230.md) · [after-240](results/reviews/after-240.md) · [after-250](results/reviews/after-250.md) · [after-260](results/reviews/after-260.md) · [after-270](results/reviews/after-270.md) · [after-280](results/reviews/after-280.md) · [after-290](results/reviews/after-290.md) · [after-300](results/reviews/after-300.md) · [after-310](results/reviews/after-310.md) · [after-320](results/reviews/after-320.md) · [after-330](results/reviews/after-330.md) · [after-340](results/reviews/after-340.md) · [after-350](results/reviews/after-350.md) · [after-360](results/reviews/after-360.md) · [preparation-234](results/reviews/preparation-234.md) · [supplement-120](results/reviews/supplement-120.md)

[Восстановление 23 снимков](results/reviews/restored-ru.json) · [Карты RU](results/reviews/maps-RU.json) · [Проверка карт](results/reviews/maps-111.json) · [Восстановление RL](results/reviews/rl-003-016-audit.json)

## Отчёты по материалам

### Return to Undermountain

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 1 | [RU-001](results/RU-001/report.md) | [Возвращение в Подгорье. Введение](../../src/content/posts/forgotten-realms/return-to-undermountain-introduction.mdx) | Готово |
| 2 | [RU-002](results/RU-002/report.md) | [Возвращение в Подгорье. Комната 1. На дне колодца (УС —)](../../src/content/posts/forgotten-realms/undermountain-room-1-the-bottom-of-the-well.mdx) | Готово |
| 3 | [RU-003](results/RU-003/report.md) | [Возвращение в Подгорье. Комната 2. Полоса невезения (УС 2)](../../src/content/posts/forgotten-realms/undermountain-room-2-down-on-their-luck.mdx) | Готово |
| 4 | [RU-004](results/RU-004/report.md) | [Возвращение в Подгорье. Комната 3. Комната антимагии (УС 6)](../../src/content/posts/forgotten-realms/undermountain-room-3-antimagic-room.mdx) | Готово |
| 5 | [RU-005](results/RU-005/report.md) | [Возвращение в Подгорье. Комната 4. Зал зеркал (УС 4)](../../src/content/posts/forgotten-realms/undermountain-room-4-the-hall-of-mirrors.mdx) | Готово |
| 6 | [RU-006](results/RU-006/report.md) | [Возвращение в Подгорье. Конкурс «Призыв к искателям приключений»](../../src/content/posts/forgotten-realms/undermountain-call-to-adventurers-contest.mdx) | Готово |
| 7 | [RU-007](results/RU-007/report.md) | [Возвращение в Подгорье. Комната 5. Коридор с падающими решётками (УС 6)](../../src/content/posts/forgotten-realms/undermountain-room-5-gate-fall-hall.mdx) | Готово |
| 8 | [RU-008](results/RU-008/report.md) | [Возвращение в Подгорье. Комната 6. Ловушка нежизни (УС 7)](../../src/content/posts/forgotten-realms/undermountain-room-6-undeath-trap.mdx) | Готово |
| 9 | [RU-009](results/RU-009/report.md) | [Возвращение в Подгорье. Комната 7. Бассейн с упырями (УС 7)](../../src/content/posts/forgotten-realms/undermountain-room-7-ghoul-pool.mdx) | Готово |
| 10 | [RU-010](results/RU-010/report.md) | [Возвращение в Подгорье. Комната 8. Мрачная статуя (УС 12)](../../src/content/posts/forgotten-realms/undermountain-room-8-the-grim-statue.mdx) | Готово |
| 11 | [RU-011](results/RU-011/report.md) | [Возвращение в Подгорье. Комната 9. Шахматы Побережья Мечей (УС 11)](../../src/content/posts/forgotten-realms/undermountain-room-9-the-lanceboard.mdx) | Готово |
| 12 | [RU-012](results/RU-012/report.md) | [Возвращение в Подгорье. Комната 10. Извилистый путь (УС 10)](../../src/content/posts/forgotten-realms/undermountain-room-10-the-winding-way.mdx) | Готово |
| 13 | [RU-013](results/RU-013/report.md) | [Возвращение в Подгорье. Ловушки](../../src/content/posts/forgotten-realms/return-to-undermountain-traps.mdx) | Готово |
| 14 | [RU-014](results/RU-014/report.md) | [Возвращение в Подгорье. Комната 11. Холодный приём (УС 11)](../../src/content/posts/forgotten-realms/undermountain-room-11-a-cold-welcome.mdx) | Готово |
| 15 | [RU-015](results/RU-015/report.md) | [Возвращение в Подгорье. Комната 12. Три лучшие работы](../../src/content/posts/forgotten-realms/undermountain-room-12-top-three-rooms.mdx) | Готово |
| 16 | [RU-016](results/RU-016/report.md) | [Возвращение в Подгорье. Комната 13. Беда с ограми (УС 10)](../../src/content/posts/forgotten-realms/undermountain-room-13-ogre-trouble.mdx) | Готово |
| 17 | [RU-017](results/RU-017/report.md) | [Возвращение в Подгорье. Комната 14. Морг (УС 10)](../../src/content/posts/forgotten-realms/undermountain-room-14-the-morgue.mdx) | Готово |
| 18 | [RU-018](results/RU-018/report.md) | [Возвращение в Подгорье. Комната 15. Зал Спящих Королей (УС 8)](../../src/content/posts/forgotten-realms/undermountain-room-15-the-hall-of-sleeping-kings.mdx) | Готово |
| 19 | [RU-019](results/RU-019/report.md) | [Возвращение в Подгорье. Комната 16. Лагерь дроу (УС 13)](../../src/content/posts/forgotten-realms/undermountain-room-16-drow-camp.mdx) | Готово |
| 20 | [RU-020](results/RU-020/report.md) | [Возвращение в Подгорье. Генератор описаний комнат подземелья](../../src/content/posts/forgotten-realms/undermountain-dungeon-room-description-generator.mdx) | Готово |
| 21 | [RU-021](results/RU-021/report.md) | [Возвращение в Подгорье. Комната 17. Ледяная тюрьма (УС 14)](../../src/content/posts/forgotten-realms/undermountain-room-17-the-ice-prison.mdx) | Готово |
| 22 | [RU-022](results/RU-022/report.md) | [Возвращение в Подгорье. Комната 18. Нет места лучше дома (УС 3)](../../src/content/posts/forgotten-realms/undermountain-room-18-no-place-like-home.mdx) | Готово |
| 23 | [RU-023](results/RU-023/report.md) | [Возвращение в Подгорье. Комната 19. Ни капли для питья (УС 9)](../../src/content/posts/forgotten-realms/undermountain-room-19-not-a-drop-to-drink.mdx) | Готово |
| 24 | [RU-024](results/RU-024/report.md) | [Возвращение в Подгорье. Комната 20. Либрариум (УС 7)](../../src/content/posts/forgotten-realms/undermountain-room-20-librarium.mdx) | Готово |
| 25 | [RU-025](results/RU-025/report.md) | [Возвращение в Подгорье. Комната 21. Переезд (УС 12)](../../src/content/posts/forgotten-realms/undermountain-room-21-moving-day.mdx) | Готово |
| 26 | [RU-026](results/RU-026/report.md) | [Возвращение в Подгорье. Комната 22. Пещера, часть 1 (УС 2, 12 и 12)](../../src/content/posts/forgotten-realms/undermountain-room-22-cavern-part-1.mdx) | Готово |
| 27 | [RU-027](results/RU-027/report.md) | [Возвращение в Подгорье. Комната 23. Пещера, часть 2 (УС 12 и 13)](../../src/content/posts/forgotten-realms/undermountain-room-23-cavern-part-2.mdx) | Готово |
| 28 | [RU-028](results/RU-028/report.md) | [Возвращение в Подгорье. Наследие дракона](../../src/content/posts/forgotten-realms/undermountain-the-dragons-legacy.mdx) | Готово |

### Perilous Gateways

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 29 | [PG-001](results/PG-001/report.md) | [Опасные врата. Голоса ушедших](../../src/content/posts/forgotten-realms/voices-of-the-lost.mdx) | Готово |
| 30 | [PG-002](results/PG-002/report.md) | [Опасные врата. Извивающийся Змей](../../src/content/posts/forgotten-realms/the-winding-serpent.mdx) | Готово |
| 31 | [PG-003](results/PG-003/report.md) | [Опасные врата. Порталы Лантана](../../src/content/posts/forgotten-realms/portals-of-lantan.mdx) | Готово |
| 32 | [PG-004](results/PG-004/report.md) | [Опасные врата. Порталы Изумрудного Анклава](../../src/content/posts/forgotten-realms/emerald-enclave-portals.mdx) | Готово |
| 33 | [PG-005](results/PG-005/report.md) | [Опасные врата. Тропа слёз](../../src/content/posts/forgotten-realms/the-trail-of-tears.mdx) | Готово |
| 34 | [PG-006](results/PG-006/report.md) | [Опасные врата. Порталы ааракокр](../../src/content/posts/forgotten-realms/aarakocran-portals.mdx) | Готово |
| 35 | [PG-007](results/PG-007/report.md) | [Опасные врата. Порталы в руинах](../../src/content/posts/forgotten-realms/portals-in-ruins.mdx) | Готово |
| 36 | [PG-008](results/PG-008/report.md) | [Опасные врата. Порталы Великого Разлома](../../src/content/posts/forgotten-realms/great-rift-portals.mdx) | Готово |
| 37 | [PG-009](results/PG-009/report.md) | [Опасные врата. Односторонние порталы в Амне](../../src/content/posts/forgotten-realms/one-way-portals-in-amn.mdx) | Готово |
| 38 | [PG-010](results/PG-010/report.md) | [Опасные врата. Порталы Драконьей Лапы](../../src/content/posts/forgotten-realms/the-dragons-claw-portals.mdx) | Готово |
| 39 | [PG-011](results/PG-011/report.md) | [Опасные врата. Порталы ледяных пустошей](../../src/content/posts/forgotten-realms/portals-of-the-frozen-wastes.mdx) | Готово |
| 40 | [PG-012](results/PG-012/report.md) | [Опасные врата. Призрачные порталы](../../src/content/posts/forgotten-realms/ghostly-portals.mdx) | Готово |
| 41 | [PG-013](results/PG-013/report.md) | [Опасные врата. Порталы мастера порталов](../../src/content/posts/forgotten-realms/portal-master-portals.mdx) | Готово |
| 42 | [PG-014](results/PG-014/report.md) | [Опасные врата. Теневая тропа — сеть порталов](../../src/content/posts/forgotten-realms/the-shadow-path.mdx) | Готово |
| 43 | [PG-015](results/PG-015/report.md) | [Опасные врата. Порталы твердынь нежизни](../../src/content/posts/forgotten-realms/strongholds-of-undeath.mdx) | Готово |
| 44 | [PG-016](results/PG-016/report.md) | [Опасные врата. Порталы тёмных эльфов](../../src/content/posts/forgotten-realms/dark-elf-portals.mdx) | Готово |
| 45 | [PG-017](results/PG-017/report.md) | [Опасные врата. Порталы Тэя](../../src/content/posts/forgotten-realms/portals-of-thay.mdx) | Готово |
| 46 | [PG-018](results/PG-018/report.md) | [Опасные врата. Односторонние порталы](../../src/content/posts/forgotten-realms/one-way-portals.mdx) | Готово |
| 47 | [PG-019](results/PG-019/report.md) | [Опасные врата. Порталы Лунного моря](../../src/content/posts/forgotten-realms/portals-of-the-moonsea.mdx) | Готово |
| 48 | [PG-020](results/PG-020/report.md) | [Опасные врата. Порталы рас Фаэруна](../../src/content/posts/forgotten-realms/racial-portals-of-faerun.mdx) | Готово |
| 49 | [PG-021](results/PG-021/report.md) | [Опасные врата. Порталы во времени](../../src/content/posts/forgotten-realms/portals-in-time.mdx) | Готово |
| 50 | [PG-022](results/PG-022/report.md) | [Опасные врата. Порталы Триады](../../src/content/posts/forgotten-realms/portals-of-the-triad.mdx) | Готово |
| 51 | [PG-023](results/PG-023/report.md) | [Опасные врата. Порталы Анауроха](../../src/content/posts/forgotten-realms/portals-of-anauroch.mdx) | Готово |
| 52 | [PG-024](results/PG-024/report.md) | [Опасные врата. Порталы письменного слова](../../src/content/posts/forgotten-realms/portals-of-the-written-word.mdx) | Готово |
| 53 | [PG-025](results/PG-025/report.md) | [Опасные врата. Порталы под властью Чёрной Перчатки](../../src/content/posts/forgotten-realms/portals-under-the-black-gauntlet.mdx) | Готово |
| 54 | [PG-026](results/PG-026/report.md) | [Опасные врата. Дварфийские порталы](../../src/content/posts/forgotten-realms/dwarven-portals.mdx) | Готово |
| 55 | [PG-027](results/PG-027/report.md) | [Опасные врата. Лунные порталы](../../src/content/posts/forgotten-realms/moon-portals.mdx) | Готово |
| 56 | [PG-028](results/PG-028/report.md) | [Опасные врата. Порталы богов урожая](../../src/content/posts/forgotten-realms/portals-of-the-harvest-gods.mdx) | Готово |
| 57 | [PG-029](results/PG-029/report.md) | [Опасные врата. Порталы разбойничьего атамана](../../src/content/posts/forgotten-realms/bandit-lord-portals.mdx) | Готово |
| 58 | [PG-030](results/PG-030/report.md) | [Опасные врата. Порталы Лунных Звёзд](../../src/content/posts/forgotten-realms/portals-of-the-moonstars.mdx) | Готово |

### Rand’s Travelogue

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 59 | [RT-001](results/RT-001/report.md) | [Путевые заметки Ранда. Караваны Западного Сердцеземья](../../src/content/posts/forgotten-realms/caravans-of-the-western-heartlands.mdx) | Готово |
| 60 | [RT-002](results/RT-002/report.md) | [Путевые заметки Ранда. Караваны и торговые компании Сембии](../../src/content/posts/forgotten-realms/caravans-and-trading-companies-in-sembia.mdx) | Готово |
| 61 | [RT-003](results/RT-003/report.md) | [Путевые заметки Ранда. Ещё о Лунном море!](../../src/content/posts/forgotten-realms/more-moonsea.mdx) | Готово |
| 62 | [RT-004](results/RT-004/report.md) | [Путевые заметки Ранда. Ещё о Долинах!](../../src/content/posts/forgotten-realms/more-dalelands.mdx) | Готово |
| 63 | [RT-005](results/RT-005/report.md) | [Путевые заметки Ранда. Ещё об Озере Пара и Побережье Дракона!](../../src/content/posts/forgotten-realms/more-lake-of-steam-and-dragon-coast.mdx) | Готово |
| 64 | [RT-006](results/RT-006/report.md) | [Путевые заметки Ранда. Ещё о Высоком Лесе, Диком Фронтире и Серебряных Пределах!](../../src/content/posts/forgotten-realms/more-high-forest-savage-frontier-and-silver-marches.mdx) | Готово |
| 65 | [RT-007](results/RT-007/report.md) | [Путевые заметки Ранда. Ещё о Древних империях и Сембии!](../../src/content/posts/forgotten-realms/more-old-empires-and-sembia.mdx) | Готово |
| 66 | [RT-008](results/RT-008/report.md) | [Путевые заметки Ранда. Ещё о Сияющем Юге!](../../src/content/posts/forgotten-realms/more-of-the-shining-south.mdx) | Готово |
| 67 | [RT-009](results/RT-009/report.md) | [Путевые заметки Ранда. Ещё о Недоступном Востоке!](../../src/content/posts/forgotten-realms/more-of-the-unapproachable-east.mdx) | Готово |
| 68 | [RT-010](results/RT-010/report.md) | [Путевые заметки Ранда. Ещё о Подземье и Просторе!](../../src/content/posts/forgotten-realms/more-of-the-underdark-and-the-vast.mdx) | Готово |
| 69 | [RT-011](results/RT-011/report.md) | [Путевые заметки Ранда. Ещё о Вилхонском Пределе!](../../src/content/posts/forgotten-realms/more-of-the-vilhon-reach.mdx) | Готово |
| 70 | [RT-012](results/RT-012/report.md) | [Путевые заметки Ранда. Ещё о Вотердипе и Землях Интриг!](../../src/content/posts/forgotten-realms/more-of-waterdeep-and-lands-of-intrigue.mdx) | Готово |
| 71 | [RT-013](results/RT-013/report.md) | [Путевые заметки Ранда. Ещё о Западном Сердцеземье!](../../src/content/posts/forgotten-realms/more-of-the-western-heartlands.mdx) | Готово |
| 72 | [RT-014](results/RT-014/report.md) | [Путевые заметки Ранда. Спецвыпуск. Твердыня Герольдов](../../src/content/posts/forgotten-realms/the-heralds-holdfast.mdx) | Готово |
| 73 | [RT-015](results/RT-015/report.md) | [Путевые заметки Ранда. Ещё об Эвереске](../../src/content/posts/forgotten-realms/more-evereska.mdx) | Готово |
| 74 | [RT-016](results/RT-016/report.md) | [Путевые заметки Ранда. Политика в Серебряных Пределах](../../src/content/posts/forgotten-realms/politics-in-the-silver-marches.mdx) | Готово |
| 75 | [RT-017](results/RT-017/report.md) | [Путевые заметки Ранда. Всякая всячина из Серебряных Пределов](../../src/content/posts/forgotten-realms/odd-and-ends-for-silver-marches.mdx) | Готово |
| 76 | [RT-018](results/RT-018/report.md) | [Путевые заметки Ранда. Ещё о Конклаве Сильверимуна](../../src/content/posts/forgotten-realms/more-of-the-conclave-of-silverymoon.mdx) | Готово |
| 77 | [RT-019](results/RT-019/report.md) | [Путевые заметки Ранда. Спецвыпуск. Организации Серебряных Пределов](../../src/content/posts/forgotten-realms/organizations-of-the-silver-marches.mdx) | Готово |
| 78 | [RT-020](results/RT-020/report.md) | [Путевые заметки Ранда. Монахи Долгой Смерти](../../src/content/posts/forgotten-realms/monks-of-the-long-death.mdx) | Готово |
| 79 | [RT-021](results/RT-021/report.md) | [Путевые заметки Ранда. Лица Серебряных Пределов](../../src/content/posts/forgotten-realms/personalities-of-the-silver-marches.mdx) | Готово |

### Border Kingdoms

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 80 | [BK-001](results/BK-001/report.md) | [Пограничные Королевства. Введение](../../src/content/posts/forgotten-realms/border-kingdoms-introduction.mdx) | Готово |
| 81 | [BK-002](results/BK-002/report.md) | [Пограничные Королевства. Адаэргласт, Земля Магов](../../src/content/posts/forgotten-realms/border-kingdoms-adaerglast-the-land-of-mages.mdx) | Готово |
| 82 | [BK-003](results/BK-003/report.md) | [Пограничные Королевства. Аламонтир](../../src/content/posts/forgotten-realms/border-kingdoms-alamontyr.mdx) | Готово |
| 83 | [BK-004](results/BK-004/report.md) | [Пограничные Королевства. Арнглар](../../src/content/posts/forgotten-realms/border-kingdoms-arnglar.mdx) | Готово |
| 84 | [BK-005](results/BK-005/report.md) | [Пограничные Королевства. Артин](../../src/content/posts/forgotten-realms/border-kingdoms-arthyn.mdx) | Готово |
| 85 | [BK-006](results/BK-006/report.md) | [Пограничные Королевства. Баронство Чёрного Седла](../../src/content/posts/forgotten-realms/border-kingdoms-barony-of-blacksaddle.mdx) | Готово |
| 86 | [BK-007](results/BK-007/report.md) | [Пограничные Королевства. Баронство Великого Дуба](../../src/content/posts/forgotten-realms/border-kingdoms-barony-of-great-oak.mdx) | Готово |
| 87 | [BK-008](results/BK-008/report.md) | [Пограничные Королевства. Бедорн](../../src/content/posts/forgotten-realms/border-kingdoms-bedorn.mdx) | Готово |
| 88 | [BK-009](results/BK-009/report.md) | [Пограничные Королевства. Белдарган](../../src/content/posts/forgotten-realms/border-kingdoms-beldargan.mdx) | Готово |
| 89 | [BK-010](results/BK-010/report.md) | [Пограничные Королевства. Блэкалблейд](../../src/content/posts/forgotten-realms/border-kingdoms-blackalblade.mdx) | Готово |
| 90 | [BK-011](results/BK-011/report.md) | [Пограничные Королевства. Чёрный Амбар](../../src/content/posts/forgotten-realms/border-kingdoms-blackbarn.mdx) | Готово |
| 91 | [BK-012](results/BK-012/report.md) | [Пограничные Королевства. Блоутар](../../src/content/posts/forgotten-realms/border-kingdoms-bloutar.mdx) | Готово |
| 92 | [BK-013](results/BK-013/report.md) | [Пограничные Королевства. Лучный Выстрел](../../src/content/posts/forgotten-realms/border-kingdoms-bowshot.mdx) | Готово |
| 93 | [BK-014](results/BK-014/report.md) | [Пограничные Королевства. Сожжённые Мосты](../../src/content/posts/forgotten-realms/border-kingdoms-burntbridges.mdx) | Готово |
| 94 | [BK-015](results/BK-015/report.md) | [Пограничные Королевства. Пёстрые Врата](../../src/content/posts/forgotten-realms/border-kingdoms-dapplegate.mdx) | Готово |
| 95 | [BK-016](results/BK-016/report.md) | [Пограничные Королевства. Дерлуск](../../src/content/posts/forgotten-realms/border-kingdoms-derlusk.mdx) | Готово |
| 96 | [BK-017](results/BK-017/report.md) | [Пограничные Королевства. Данбриджес](../../src/content/posts/forgotten-realms/border-kingdoms-dunbridges.mdx) | Готово |
| 97 | [BK-018](results/BK-018/report.md) | [Пограничные Королевства. Сумрачный лес](../../src/content/posts/forgotten-realms/border-kingdoms-duskwood.mdx) | Готово |
| 98 | [BK-019](results/BK-019/report.md) | [Пограничные Королевства. Эмрис](../../src/content/posts/forgotten-realms/border-kingdoms-emrys.mdx) | Готово |
| 99 | [BK-020](results/BK-020/report.md) | [Пограничные Королевства. Эстелкер](../../src/content/posts/forgotten-realms/border-kingdoms-estelker.mdx) | Готово |
| 100 | [BK-021](results/BK-021/report.md) | [Пограничные Королевства. Вольное баронство Фелшроун](../../src/content/posts/forgotten-realms/border-kingdoms-free-barony-of-felshroun.mdx) | Готово |
| 101 | [BK-022](results/BK-022/report.md) | [Пограничные Королевства. Галлард](../../src/content/posts/forgotten-realms/border-kingdoms-gallard.mdx) | Готово |
| 102 | [BK-023](results/BK-023/report.md) | [Пограничные Королевства. Великое герцогство Шантал, часть 1](../../src/content/posts/forgotten-realms/border-kingdoms-the-grand-duchy-of-shantal-part-1.mdx) | Готово |
| 103 | [BK-024](results/BK-024/report.md) | [Пограничные Королевства. Великое герцогство Шантал, часть 2](../../src/content/posts/forgotten-realms/border-kingdoms-the-grand-duchy-of-shantal-part-2.mdx) | Готово |
| 104 | [BK-025](results/BK-025/report.md) | [Пограничные Королевства. Великое герцогство Шантал, часть 3](../../src/content/posts/forgotten-realms/border-kingdoms-the-grand-duchy-of-shantal-part-3.mdx) | Готово |
| 105 | [BK-026](results/BK-026/report.md) | [Пограничные Королевства. Хокгарт, часть 1](../../src/content/posts/forgotten-realms/border-kingdoms-hawkgarth.mdx) | Готово |
| 106 | [BK-027](results/BK-027/report.md) | [Пограничные Королевства. Хокгарт, часть 2](../../src/content/posts/forgotten-realms/border-kingdoms-hawkgarth-part-2.mdx) | Готово |
| 107 | [BK-028](results/BK-028/report.md) | [Пограничные Королевства. Верхний Эммерок, часть 1](../../src/content/posts/forgotten-realms/border-kingdoms-high-emmerock-part-1.mdx) | Готово |
| 108 | [BK-029](results/BK-029/report.md) | [Пограничные Королевства. Верхний Эммерок, часть 2](../../src/content/posts/forgotten-realms/border-kingdoms-high-emmerock-part-2.mdx) | Готово |
| 109 | [BK-030](results/BK-030/report.md) | [Пограничные Королевства. Верхний Эммерок, часть 3](../../src/content/posts/forgotten-realms/border-kingdoms-high-emmerock-part-3.mdx) | Готово |
| 110 | [BK-031](results/BK-031/report.md) | [Пограничные Королевства. Ирл](../../src/content/posts/forgotten-realms/border-kingdoms-irl.mdx) | Готово |
| 111 | [BK-032](results/BK-032/report.md) | [Пограничные Королевства. Верхний Мукшар](../../src/content/posts/forgotten-realms/border-kingdoms-high-mukshar.mdx) | Готово |

### Realmslore

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 112 | [RL-001](results/RL-001/report.md) | [Предания Королевств. Как в Сюзейле ввели и отменили налог на окна, часть 1](../../src/content/posts/forgotten-realms/realmslore-the-rise-and-fall-of-the-window-tax-part-1.mdx) | Готово |
| 113 | [RL-002](results/RL-002/report.md) | [Предания Королевств. Как в Сюзейле ввели и отменили налог на окна, часть 2](../../src/content/posts/forgotten-realms/realmslore-the-rise-and-fall-of-the-window-tax-part-2.mdx) | Готово |
| 114 | [RL-003](results/RL-003/report.md) | [Предания Королевств. Сваха из Сембии, часть 1](../../src/content/posts/forgotten-realms/realmslore-the-matchmaker-of-sembia-part-1.mdx) | Готово |
| 115 | [RL-004](results/RL-004/report.md) | [Предания Королевств. Сваха из Сембии, часть 2](../../src/content/posts/forgotten-realms/realmslore-the-matchmaker-of-sembia-part-2.mdx) | Готово |
| 116 | [RL-005](results/RL-005/report.md) | [Предания Королевств. Сваха из Сембии, часть 3](../../src/content/posts/forgotten-realms/realmslore-the-matchmaker-of-sembia-part-3.mdx) | Готово |
| 117 | [RL-006](results/RL-006/report.md) | [Предания Королевств. Сваха из Сембии, часть 4](../../src/content/posts/forgotten-realms/realmslore-the-matchmaker-of-sembia-part-4.mdx) | Готово |
| 118 | [RL-007](results/RL-007/report.md) | [Предания Королевств. Глашатаи Вотердипа, часть 1](../../src/content/posts/forgotten-realms/realmslore-broadcryers-of-waterdeep-part-1.mdx) | Готово |
| 119 | [RL-008](results/RL-008/report.md) | [Предания Королевств. Глашатаи Вотердипа, часть 2](../../src/content/posts/forgotten-realms/realmslore-broadcryers-of-waterdeep-part-2.mdx) | Готово |
| 120 | [RL-009](results/RL-009/report.md) | [Предания Королевств. Глашатаи Вотердипа, часть 3](../../src/content/posts/forgotten-realms/realmslore-broadcryers-of-waterdeep-part-3.mdx) | Готово |
| 121 | [RL-010](results/RL-010/report.md) | [Предания Королевств. Глашатаи Вотердипа, часть 4](../../src/content/posts/forgotten-realms/realmslore-broadcryers-of-waterdeep-part-4.mdx) | Готово |
| 122 | [RL-011](results/RL-011/report.md) | [Предания Королевств. Малые печатни Вотердипа, часть 1](../../src/content/posts/forgotten-realms/realmslore-small-presses-of-waterdeep-part-1.mdx) | Готово |
| 123 | [RL-012](results/RL-012/report.md) | [Предания Королевств. Малые печатни Вотердипа, часть 2](../../src/content/posts/forgotten-realms/realmslore-small-presses-of-waterdeep-part-2.mdx) | Готово |
| 124 | [RL-013](results/RL-013/report.md) | [Предания Королевств. Малые печатни Вотердипа, часть 3](../../src/content/posts/forgotten-realms/realmslore-small-presses-of-waterdeep-part-3.mdx) | Готово |
| 125 | [RL-014](results/RL-014/report.md) | [Предания Королевств. Малые печатни Вотердипа, часть 4](../../src/content/posts/forgotten-realms/realmslore-small-presses-of-waterdeep-part-4.mdx) | Готово |
| 126 | [RL-015](results/RL-015/report.md) | [Предания Королевств. Рассветное Древо, часть 1](../../src/content/posts/forgotten-realms/realmslore-dawntree-part-1.mdx) | Готово |
| 127 | [RL-016](results/RL-016/report.md) | [Предания Королевств. Рассветное Древо, часть 2](../../src/content/posts/forgotten-realms/realmslore-dawntree-part-2.mdx) | Готово |
| 128 | [RL-017](results/RL-017/report.md) | [Предания Королевств. Рассветное Древо, часть 3](../../src/content/posts/forgotten-realms/realmslore-dawntree-part-3.mdx) | Готово |
| 129 | [RL-018](results/RL-018/report.md) | [Предания Королевств. Рассветное Древо, часть 4](../../src/content/posts/forgotten-realms/realmslore-dawntree-part-4.mdx) | Готово |
| 130 | [RL-019](results/RL-019/report.md) | [Предания Королевств. Новый возлюбленный Алустриэль, часть 1](../../src/content/posts/forgotten-realms/realmslore-alustriels-latest-consort-part-1.mdx) | Готово |
| 131 | [RL-020](results/RL-020/report.md) | [Предания Королевств. Новый возлюбленный Алустриэль, часть 2](../../src/content/posts/forgotten-realms/realmslore-alustriels-latest-consort-part-2.mdx) | Готово |
| 132 | [RL-021](results/RL-021/report.md) | [Предания Королевств. Новый возлюбленный Алустриэль, часть 3](../../src/content/posts/forgotten-realms/realmslore-alustriels-latest-consort-part-3.mdx) | Готово |
| 133 | [RL-022](results/RL-022/report.md) | [Предания Королевств. Новый возлюбленный Алустриэль, часть 4](../../src/content/posts/forgotten-realms/realmslore-alustriels-latest-consort-part-4.mdx) | Готово |
| 134 | [RL-023](results/RL-023/report.md) | [Предания Королевств. Лунные двери Сильверимуна, часть 1](../../src/content/posts/forgotten-realms/realmslore-moon-doors-of-silverymoon-part-1.mdx) | Готово |
| 135 | [RL-024](results/RL-024/report.md) | [Предания Королевств. Лунные двери Сильверимуна, часть 2](../../src/content/posts/forgotten-realms/realmslore-moon-doors-of-silverymoon-part-2.mdx) | Готово |
| 136 | [RL-025](results/RL-025/report.md) | [Предания Королевств. Лунные двери Сильверимуна, часть 4](../../src/content/posts/forgotten-realms/realmslore-moon-doors-of-silverymoon-part-4.mdx) | Готово |
| 137 | [RL-026](results/RL-026/report.md) | [Предания Королевств. Тихие дни Шторм Сильверхэнд, часть 1](../../src/content/posts/forgotten-realms/realmslore-storm-silverhands-quieter-days-part-1.mdx) | Готово |
| 138 | [RL-027](results/RL-027/report.md) | [Предания Королевств. Тихие дни Шторм Сильверхэнд, часть 2](../../src/content/posts/forgotten-realms/realmslore-storm-silverhands-quieter-days-part-2.mdx) | Готово |
| 139 | [RL-028](results/RL-028/report.md) | [Предания Королевств. Тихие дни Шторм Сильверхэнд, часть 3](../../src/content/posts/forgotten-realms/realmslore-storm-silverhands-quieter-days-part-3.mdx) | Готово |
| 140 | [RL-029](results/RL-029/report.md) | [Предания Королевств. Тихие дни Шторм Сильверхэнд, часть 4](../../src/content/posts/forgotten-realms/realmslore-storm-silverhands-quieter-days-part-4.mdx) | Готово |
| 141 | [RL-030](results/RL-030/report.md) | [Предания Королевств. Островное государство Нимбрал, часть 1](../../src/content/posts/forgotten-realms/realmslore-the-realm-of-nimbral-part-1.mdx) | Готово |
| 142 | [RL-031](results/RL-031/report.md) | [Предания Королевств. Островное государство Нимбрал, часть 2](../../src/content/posts/forgotten-realms/realmslore-the-realm-of-nimbral-part-2.mdx) | Готово |
| 143 | [RL-032](results/RL-032/report.md) | [Предания Королевств. Островное государство Нимбрал, часть 3](../../src/content/posts/forgotten-realms/realmslore-the-realm-of-nimbral-part-3.mdx) | Готово |
| 144 | [RL-033](results/RL-033/report.md) | [Предания Королевств. Островное государство Нимбрал, часть 4](../../src/content/posts/forgotten-realms/realmslore-the-realm-of-nimbral-part-4.mdx) | Готово |
| 145 | [RL-034](results/RL-034/report.md) | [Предания Королевств. Островное государство Нимбрал, часть 5](../../src/content/posts/forgotten-realms/realmslore-the-realm-of-nimbral-part-5.mdx) | Готово |
| 146 | [RL-035](results/RL-035/report.md) | [Предания Королевств. Островное государство Нимбрал, часть 6](../../src/content/posts/forgotten-realms/realmslore-the-realm-of-nimbral-part-6.mdx) | Готово |
| 147 | [RL-036](results/RL-036/report.md) | [Предания Королевств. Островное государство Нимбрал, часть 7](../../src/content/posts/forgotten-realms/realmslore-the-realm-of-nimbral-part-7.mdx) | Готово |
| 148 | [RL-037](results/RL-037/report.md) | [Предания Королевств. Островное государство Нимбрал, часть 8](../../src/content/posts/forgotten-realms/realmslore-the-realm-of-nimbral-part-8.mdx) | Готово |
| 149 | [RL-038](results/RL-038/report.md) | [Предания Королевств. Чаша Змей, часть 1](../../src/content/posts/forgotten-realms/realmslore-the-chalice-of-serpents-part-1.mdx) | Готово |
| 150 | [RL-039](results/RL-039/report.md) | [Предания Королевств. Чаша Змей, часть 2](../../src/content/posts/forgotten-realms/realmslore-the-chalice-of-serpents-part-2.mdx) | Готово |
| 151 | [RL-040](results/RL-040/report.md) | [Предания Королевств. Чёрные тайны, часть 1](../../src/content/posts/forgotten-realms/realmslore-the-black-mysteries-part-1.mdx) | Готово |
| 152 | [RL-041](results/RL-041/report.md) | [Предания Королевств. Чёрные тайны, часть 2](../../src/content/posts/forgotten-realms/realmslore-the-black-mysteries-part-2.mdx) | Готово |
| 153 | [RL-042](results/RL-042/report.md) | [Предания Королевств. Чёрные тайны, часть 3](../../src/content/posts/forgotten-realms/realmslore-the-black-mysteries-part-3.mdx) | Готово |
| 154 | [RL-043](results/RL-043/report.md) | [Предания Королевств. Мелвос Хаммерстарс, часть 1](../../src/content/posts/forgotten-realms/realmslore-melvos-hammerstars-part-1.mdx) | Готово |
| 155 | [RL-044](results/RL-044/report.md) | [Предания Королевств. Мелвос Хаммерстарс, часть 2](../../src/content/posts/forgotten-realms/realmslore-melvos-hammerstars-part-2.mdx) | Готово |
| 156 | [RL-045](results/RL-045/report.md) | [Предания Королевств. Мелвос Хаммерстарс, часть 3](../../src/content/posts/forgotten-realms/realmslore-melvos-hammerstars-part-3.mdx) | Готово |
| 157 | [RL-046](results/RL-046/report.md) | [Предания Королевств. Мелвос Хаммерстарс, часть 4](../../src/content/posts/forgotten-realms/realmslore-melvos-hammerstars-part-4.mdx) | Готово |
| 158 | [RL-047](results/RL-047/report.md) | [Предания Королевств. Мелвос Хаммерстарс, часть 5](../../src/content/posts/forgotten-realms/realmslore-melvos-hammerstars-part-5.mdx) | Готово |
| 159 | [RL-048](results/RL-048/report.md) | [Предания Королевств. Мелвос Хаммерстарс, часть 6](../../src/content/posts/forgotten-realms/realmslore-melvos-hammerstars-part-6.mdx) | Готово |
| 160 | [RL-049](results/RL-049/report.md) | [Предания Королевств. Мелвос Хаммерстарс, часть 7](../../src/content/posts/forgotten-realms/realmslore-melvos-hammerstars-part-7.mdx) | Готово |
| 161 | [RL-050](results/RL-050/report.md) | [Предания Королевств. Мелвос Хаммерстарс, часть 8](../../src/content/posts/forgotten-realms/realmslore-melvos-hammerstars-part-8.mdx) | Готово |
| 162 | [RL-051](results/RL-051/report.md) | [Предания Королевств. Можно ли верить преданиям? Часть 1](../../src/content/posts/forgotten-realms/realmslore-trusting-in-lore-part-1.mdx) | Готово |
| 163 | [RL-052](results/RL-052/report.md) | [Предания Королевств. Можно ли верить преданиям? Часть 2](../../src/content/posts/forgotten-realms/realmslore-trusting-in-lore-part-2.mdx) | Готово |
| 164 | [RL-053](results/RL-053/report.md) | [Предания Королевств. «Хохотушка», часть 1](../../src/content/posts/forgotten-realms/realmslore-laughing-lass-part-1.mdx) | Готово |
| 165 | [RL-054](results/RL-054/report.md) | [Предания Королевств. «Хохотушка», часть 2](../../src/content/posts/forgotten-realms/realmslore-laughing-lass-part-2.mdx) | Готово |
| 166 | [RL-055](results/RL-055/report.md) | [Предания Королевств. Злодейские приманки, часть 1](../../src/content/posts/forgotten-realms/realmslore-villainous-lures-part-1.mdx) | Готово |
| 167 | [RL-056](results/RL-056/report.md) | [Предания Королевств. Злодейские приманки, часть 2](../../src/content/posts/forgotten-realms/realmslore-villainous-lures-part-2.mdx) | Готово |
| 168 | [RL-057](results/RL-057/report.md) | [Предания Королевств. Городская стража Вотердипа, часть 1](../../src/content/posts/forgotten-realms/realmslore-the-city-watch-of-waterdeep-part-1.mdx) | Готово |
| 169 | [RL-058](results/RL-058/report.md) | [Предания Королевств. Городская стража Вотердипа, часть 2](../../src/content/posts/forgotten-realms/realmslore-the-city-watch-of-waterdeep-part-2.mdx) | Готово |
| 170 | [RL-059](results/RL-059/report.md) | [Предания Королевств. Добромонета, часть 1](../../src/content/posts/forgotten-realms/realmslore-the-coinkind-part-1.mdx) | Готово |
| 171 | [RL-060](results/RL-060/report.md) | [Предания Королевств. Добромонета, часть 2](../../src/content/posts/forgotten-realms/realmslore-the-coinkind-part-2.mdx) | Готово |
| 172 | [RL-061](results/RL-061/report.md) | [Предания Королевств. Утмир, часть 1](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-1.mdx) | Готово |
| 173 | [RL-062](results/RL-062/report.md) | [Предания Королевств. Утмир, часть 2](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-2.mdx) | Готово |
| 174 | [RL-063](results/RL-063/report.md) | [Предания Королевств. Утмир, часть 3](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-3.mdx) | Готово |
| 175 | [RL-064](results/RL-064/report.md) | [Предания Королевств. Утмир, часть 4](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-4.mdx) | Готово |
| 176 | [RL-065](results/RL-065/report.md) | [Предания Королевств. Утмир, часть 5](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-5.mdx) | Готово |
| 177 | [RL-066](results/RL-066/report.md) | [Предания Королевств. Утмир, часть 6](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-6.mdx) | Готово |
| 178 | [RL-067](results/RL-067/report.md) | [Предания Королевств. Утмир, часть 7](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-7.mdx) | Готово |
| 179 | [RL-068](results/RL-068/report.md) | [Предания Королевств. Утмир, часть 8](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-8.mdx) | Готово |
| 180 | [RL-069](results/RL-069/report.md) | [Предания Королевств. Утмир, часть 9](../../src/content/posts/forgotten-realms/realmslore-uthmere-part-9.mdx) | Готово |
| 181 | [RL-070](results/RL-070/report.md) | [Предания Королевств. Сельская архитектура Королевств, часть 1](../../src/content/posts/forgotten-realms/realmslore-rural-realms-architecture-part-1.mdx) | Готово |
| 182 | [RL-071](results/RL-071/report.md) | [Предания Королевств. Сельская архитектура Королевств, часть 2](../../src/content/posts/forgotten-realms/realmslore-rural-realms-architecture-part-2.mdx) | Готово |
| 183 | [RL-072](results/RL-072/report.md) | [Предания Королевств. Сельская архитектура Королевств, часть 3](../../src/content/posts/forgotten-realms/realmslore-rural-realms-architecture-part-3.mdx) | Готово |
| 184 | [RL-073](results/RL-073/report.md) | [Предания Королевств. Сельская архитектура Королевств, часть 4](../../src/content/posts/forgotten-realms/realmslore-rural-realms-architecture-part-4.mdx) | Готово |
| 185 | [RL-074](results/RL-074/report.md) | [Предания Королевств. Границы и земельное право](../../src/content/posts/forgotten-realms/realmslore-borders-and-land-law.mdx) | Готово |
| 186 | [RL-075](results/RL-075/report.md) | [Предания Королевств. «Затерянный корабль», часть 1](../../src/content/posts/forgotten-realms/realmslore-the-lost-ship-part-1.mdx) | Готово |
| 187 | [RL-076](results/RL-076/report.md) | [Предания Королевств. «Затерянный корабль», часть 2](../../src/content/posts/forgotten-realms/realmslore-the-lost-ship-part-2.mdx) | Готово |
| 188 | [RL-077](results/RL-077/report.md) | [Предания Королевств. Письмо в повседневной жизни Королевств, часть 1](../../src/content/posts/forgotten-realms/realmslore-everyday-writing-in-the-realms-part-1.mdx) | Готово |
| 189 | [RL-078](results/RL-078/report.md) | [Предания Королевств. Письмо в повседневной жизни Королевств, часть 2](../../src/content/posts/forgotten-realms/realmslore-everyday-writing-in-the-realms-part-2.mdx) | Готово |
| 190 | [RL-079](results/RL-079/report.md) | [Предания Королевств. Бдительный барон, часть 1](../../src/content/posts/forgotten-realms/realmslore-the-vigilant-baron-part-1.mdx) | Готово |
| 191 | [RL-080](results/RL-080/report.md) | [Предания Королевств. Бдительный барон, часть 2](../../src/content/posts/forgotten-realms/realmslore-the-vigilant-baron-part-2.mdx) | Готово |
| 192 | [RL-081](results/RL-081/report.md) | [Предания Королевств. Тайные убежища, часть 1](../../src/content/posts/forgotten-realms/realmslore-safeholds-part-1.mdx) | Готово |
| 193 | [RL-082](results/RL-082/report.md) | [Предания Королевств. Тайные убежища, часть 2](../../src/content/posts/forgotten-realms/realmslore-safeholds-part-2.mdx) | Готово |
| 194 | [RL-083](results/RL-083/report.md) | [Предания Королевств. Тайные убежища, часть 3](../../src/content/posts/forgotten-realms/realmslore-safeholds-part-3.mdx) | Готово |
| 195 | [RL-084](results/RL-084/report.md) | [Предания Королевств. Семберхолм, часть 1](../../src/content/posts/forgotten-realms/realmslore-semberholme-part-1.mdx) | Готово |
| 196 | [RL-085](results/RL-085/report.md) | [Предания Королевств. Семберхолм, часть 2](../../src/content/posts/forgotten-realms/realmslore-semberholme-part-2.mdx) | Готово |
| 197 | [RL-086](results/RL-086/report.md) | [Предания Королевств. Государственные визиты в Кормир, часть 1](../../src/content/posts/forgotten-realms/realmslore-state-visits-to-cormyr-part-1.mdx) | Готово |
| 198 | [RL-087](results/RL-087/report.md) | [Предания Королевств. Государственные визиты в Кормир, часть 2](../../src/content/posts/forgotten-realms/realmslore-state-visits-to-cormyr-part-2.mdx) | Готово |
| 199 | [RL-088](results/RL-088/report.md) | [Предания Королевств. «Подмигивающий глаз», часть 1](../../src/content/posts/forgotten-realms/realmslore-the-winking-eye-part-1.mdx) | Готово |
| 200 | [RL-089](results/RL-089/report.md) | [Предания Королевств. «Подмигивающий глаз», часть 2](../../src/content/posts/forgotten-realms/realmslore-the-winking-eye-part-2.mdx) | Готово |
| 201 | [RL-090](results/RL-090/report.md) | [Предания Королевств. Как дварфы говорят на Общем](../../src/content/posts/forgotten-realms/realmslore-daily-dwarf-common.mdx) | Готово |
| 202 | [RL-091](results/RL-091/report.md) | [Предания Королевств. Дети Азуна](../../src/content/posts/forgotten-realms/realmslore-azouns-offspring.mdx) | Готово |
| 203 | [RL-092](results/RL-092/report.md) | [Предания Королевств. Алые Лицедеи](../../src/content/posts/forgotten-realms/realmslore-the-scarlet-mummers.mdx) | Готово |

### Mintiper’s Chapbook

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 204 | [MC-001](results/MC-001/report.md) | [Записки Минтипера. Часть 1. Торжество Лунного Света](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-1-moonlights-triumph.mdx) | Готово |
| 205 | [MC-002](results/MC-002/report.md) | [Записки Минтипера. Часть 2. Древо стенающих душ](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-2-tree-of-wailing-souls.mdx) | Готово |
| 206 | [MC-003](results/MC-003/report.md) | [Записки Минтипера. Часть 3. Золотые листья](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-3-leaves-of-gold.mdx) | Готово |
| 207 | [MC-004](results/MC-004/report.md) | [Записки Минтипера. Часть 4. Склеп Чёрной Длани](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-4-crypt-of-the-black-hand.mdx) | Готово |
| 208 | [MC-005](results/MC-005/report.md) | [Записки Минтипера. Часть 5. Миф Глаурах](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-5-myth-glaurach.mdx) | Готово |
| 209 | [MC-006](results/MC-006/report.md) | [Записки Минтипера. Часть 6. Тропа Туманов](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-6-trail-of-mists.mdx) | Готово |
| 210 | [MC-007](results/MC-007/report.md) | [Записки Минтипера. Часть 7. Златопламень](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-7-gildenfire.mdx) | Готово |
| 211 | [MC-008](results/MC-008/report.md) | [Записки Минтипера. Часть 8. Древо-Прародитель](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-8-grandfather-tree.mdx) | Готово |
| 212 | [MC-009](results/MC-009/report.md) | [Записки Минтипера. Часть 9. Зал Туманов](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-9-hall-of-mists.mdx) | Готово |
| 213 | [MC-010](results/MC-010/report.md) | [Записки Минтипера. Часть 10. Справочник летописца](../../src/content/posts/forgotten-realms/mintipers-chapbook-part-10-chroniclers-compendium.mdx) | Готово |

### Wyrms of the North

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 214 | [WN-001](results/WN-001/report.md) | [Змии Севера. Араутатор, Старая Белая Смерть](../../src/content/posts/forgotten-realms/wyrms-of-the-north-arauthator.mdx) | Готово |
| 215 | [WN-002](results/WN-002/report.md) | [Змии Севера. Арвейатурас, Белый Змий](../../src/content/posts/forgotten-realms/wyrms-of-the-north-arveiaturace.mdx) | Готово |
| 216 | [WN-003](results/WN-003/report.md) | [Змии Севера. Балагос, Летучее Пламя](../../src/content/posts/forgotten-realms/wyrms-of-the-north-balagos.mdx) | Готово |
| 217 | [WN-004](results/WN-004/report.md) | [Змии Севера. Клаугилияматар, Старая Костегрызка](../../src/content/posts/forgotten-realms/wyrms-of-the-north-claugiyliamatar.mdx) | Готово |
| 218 | [WN-005](results/WN-005/report.md) | [Змии Севера. Даурготот, Ползучая Гибель](../../src/content/posts/forgotten-realms/wyrms-of-the-north-daurgothoth.mdx) | Готово |
| 219 | [WN-006](results/WN-006/report.md) | [Змии Севера. Деззелдариндун Сереброкрыл](../../src/content/posts/forgotten-realms/wyrms-of-the-north-deszeldaryndun-silverwing.mdx) | Готово |
| 220 | [WN-007](results/WN-007/report.md) | [Змии Севера. Галадэрос, Закатное Пламя](../../src/content/posts/forgotten-realms/wyrms-of-the-north-galadaeros.mdx) | Готово |
| 221 | [WN-008](results/WN-008/report.md) | [Змии Севера. Гаулантир, Дивный Язык](../../src/content/posts/forgotten-realms/wyrms-of-the-north-gaulauntyr.mdx) | Готово |
| 222 | [WN-009](results/WN-009/report.md) | [Змии Севера. Хундарр, Красная Ярость](../../src/content/posts/forgotten-realms/wyrms-of-the-north-hoondarrh.mdx) | Готово |
| 223 | [WN-010](results/WN-010/report.md) | [Змии Севера. Имрит, Драконица Статуй](../../src/content/posts/forgotten-realms/wyrms-of-the-north-iymrith.mdx) | Готово |
| 224 | [WN-011](results/WN-011/report.md) | [Змии Севера. Джаланвалосс, Змий Многих Заклинаний](../../src/content/posts/forgotten-realms/wyrms-of-the-north-jalanvaloss.mdx) | Готово |
| 225 | [WN-012](results/WN-012/report.md) | [Змии Севера. Фелголос, Летучее Несчастье](../../src/content/posts/forgotten-realms/wyrms-of-the-north-felgolos.mdx) | Готово |
| 226 | [WN-013](results/WN-013/report.md) | [Змии Севера. Клаут, Старый Ворчун](../../src/content/posts/forgotten-realms/wyrms-of-the-north-klauth.mdx) | Готово |
| 227 | [WN-014](results/WN-014/report.md) | [Змии Севера. Лхаммарунтос, Когти Побережья](../../src/content/posts/forgotten-realms/wyrms-of-the-north-lhammaruntosz.mdx) | Готово |
| 228 | [WN-015](results/WN-015/report.md) | [Змии Севера. Малаэрагот, Незримый Дракон](../../src/content/posts/forgotten-realms/wyrms-of-the-north-malaeragoth.mdx) | Готово |
| 229 | [WN-016](results/WN-016/report.md) | [Змии Севера. Миирим, Дракон-Страж](../../src/content/posts/forgotten-realms/wyrms-of-the-north-miirym.mdx) | Готово |
| 230 | [WN-017](results/WN-017/report.md) | [Змии Севера. Элденсер, Змий, что таится в клинках](../../src/content/posts/forgotten-realms/wyrms-of-the-north-eldenser.mdx) | Готово |
| 231 | [WN-018](results/WN-018/report.md) | [Змии Севера. Морногут, Драконица Пустоши](../../src/content/posts/forgotten-realms/wyrms-of-the-north-mornauguth.mdx) | Готово |
| 232 | [WN-019](results/WN-019/report.md) | [Змии Севера. Нурвурим, Тёмная Госпожа](../../src/content/posts/forgotten-realms/wyrms-of-the-north-nurvureem.mdx) | Готово |
| 233 | [WN-020](results/WN-020/report.md) | [Змии Севера. Ниммурх, Змий, что наблюдает](../../src/content/posts/forgotten-realms/wyrms-of-the-north-nymmurh.mdx) | Готово |
| 234 | [WN-021](results/WN-021/report.md) | [Змии Севера. Олоторнтор, Змий-Менестрель](../../src/content/posts/forgotten-realms/wyrms-of-the-north-olothontor.mdx) | Готово |
| 235 | [WN-022](results/WN-022/report.md) | [Змии Севера. Паларандаск, Незримый Защитник](../../src/content/posts/forgotten-realms/wyrms-of-the-north-palarandusk.mdx) | Готово |
| 236 | [WN-023](results/WN-023/report.md) | [Змии Севера. Раулотим, Безмолвная Тень](../../src/content/posts/forgotten-realms/wyrms-of-the-north-raulothim.mdx) | Готово |
| 237 | [WN-024](results/WN-024/report.md) | [Змии Севера. Сариндалаглоттор, леди Самоцветный Плащ](../../src/content/posts/forgotten-realms/wyrms-of-the-north-saryndalaghlothtor.mdx) | Готово |
| 238 | [WN-025](results/WN-025/report.md) | [Змии Севера. Талагирт, Старый Владыка Памяти](../../src/content/posts/forgotten-realms/wyrms-of-the-north-thalagyrt.mdx) | Готово |
| 239 | [WN-026](results/WN-026/report.md) | [Змии Севера. Тостин Алаэртмауг, Серебряное Пламя](../../src/content/posts/forgotten-realms/wyrms-of-the-north-tostyn-alaerthmaugh.mdx) | Готово |
| 240 | [WN-027](results/WN-027/report.md) | [Змии Севера. Валамарадейс, Королева Драконов](../../src/content/posts/forgotten-realms/wyrms-of-the-north-valamaradace.mdx) | Готово |
| 241 | [WN-028](results/WN-028/report.md) | [Змии Севера. Воарагамантар, Чёрная Смерть](../../src/content/posts/forgotten-realms/wyrms-of-the-north-voaraghamanthar.mdx) | Готово |
| 242 | [WN-029](results/WN-029/report.md) | [Змии Севера. Зундаэразилим, Смеющаяся Драконица](../../src/content/posts/forgotten-realms/wyrms-of-the-north-zundaerazylym.mdx) | Готово |
| 243 | [WN-030](results/WN-030/report.md) | [Змии Севера. Как драконы делят земли и правят ими](../../src/content/posts/forgotten-realms/wyrms-of-the-north-by-dragons-ruled-and-divided.mdx) | Готово |

### Realms Personalities

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 244 | [RP-001](results/RP-001/report.md) | [Личности Королевств. Хемед](../../src/content/posts/forgotten-realms/realms-personalities-khemed.mdx) | Готово |
| 245 | [RP-002](results/RP-002/report.md) | [Личности Королевств. Рорнар Гордринн](../../src/content/posts/forgotten-realms/realms-personalities-rornar-gordrinn.mdx) | Готово |
| 246 | [RP-003](results/RP-003/report.md) | [Личности Королевств. Ириливар Селевессин](../../src/content/posts/forgotten-realms/realms-personalities-irilivar-celevessin.mdx) | Готово |
| 247 | [RP-004](results/RP-004/report.md) | [Личности Королевств. Кала Грейкасл](../../src/content/posts/forgotten-realms/realms-personalities-cala-graycastle.mdx) | Готово |
| 248 | [RP-005](results/RP-005/report.md) | [Личности Королевств. Рамас Фезим-Рет](../../src/content/posts/forgotten-realms/realms-personalities-ramas-fezim-ret.mdx) | Готово |
| 249 | [RP-006](results/RP-006/report.md) | [Личности Королевств. Маларк](../../src/content/posts/forgotten-realms/realms-personalities-malark.mdx) | Готово |
| 250 | [RP-007](results/RP-007/report.md) | [Личности Королевств. Ашемми](../../src/content/posts/forgotten-realms/realms-personalities-ashemmi.mdx) | Готово |
| 251 | [RP-008](results/RP-008/report.md) | [Личности Королевств. Телиэн Колоара, истребительница иллитидов](../../src/content/posts/forgotten-realms/realms-personalities-teliene-coloara.mdx) | Готово |
| 252 | [RP-009](results/RP-009/report.md) | [Личности Королевств. Джаурмаэль Речной Берег, мастер порталов](../../src/content/posts/forgotten-realms/realms-personalities-jhaurmael-riversedge.mdx) | Готово |
| 253 | [RP-010](results/RP-010/report.md) | [Личности Королевств. Акордия Фарн, мать Эклавадры Фарн](../../src/content/posts/forgotten-realms/realms-personalities-akordia-pharn.mdx) | Готово |
| 254 | [RP-011](results/RP-011/report.md) | [Личности Королевств. Тордек Камнелом, дуэргар-клерик Морадина](../../src/content/posts/forgotten-realms/realms-personalities-thordek-stonebreaker.mdx) | Готово |
| 255 | [RP-012](results/RP-012/report.md) | [Личности Королевств. Метраммар Аэрасуме](../../src/content/posts/forgotten-realms/realms-personalities-methrammar-aerasume.mdx) | Готово |
| 256 | [RP-013](results/RP-013/report.md) | [Личности Королевств. Синдониш, монах Жёлтой Розы](../../src/content/posts/forgotten-realms/realms-personalities-sindonish.mdx) | Готово |
| 257 | [RP-014](results/RP-014/report.md) | [Личности Королевств. Селина Вархаст, убийца-псионик](../../src/content/posts/forgotten-realms/realms-personalities-selinah-varhast.mdx) | Готово |
| 258 | [RP-015](results/RP-015/report.md) | [Личности Королевств. Алак Абаэйр, дроу-убийца](../../src/content/posts/forgotten-realms/realms-personalities-alak-abaeir.mdx) | Готово |
| 259 | [RP-016](results/RP-016/report.md) | [Личности Королевств. Джесанта Берил, нарская укротительница демонов](../../src/content/posts/forgotten-realms/realms-personalities-jesanta-beril.mdx) | Готово |
| 260 | [RP-017](results/RP-017/report.md) | [Личности Королевств. Лирела Драмсингер, мастер Арфистов](../../src/content/posts/forgotten-realms/realms-personalities-lirela-drumsinger.mdx) | Готово |
| 261 | [RP-018](results/RP-018/report.md) | [Личности Королевств. Перинса Фалмарья по прозвищу Странница](../../src/content/posts/forgotten-realms/realms-personalities-perinsa-falmarya-the-wanderer.mdx) | Готово |
| 262 | [RP-019](results/RP-019/report.md) | [Личности Королевств. Диэдора, Дитя Тени](../../src/content/posts/forgotten-realms/realms-personalities-diedora-shadows-child.mdx) | Готово |
| 263 | [RP-020](results/RP-020/report.md) | [Личности Королевств. Риггилла Тёмная](../../src/content/posts/forgotten-realms/realms-personalities-riggilla-the-dark.mdx) | Готово |
| 264 | [RP-021](results/RP-021/report.md) | [Личности Королевств. Нашим из Опустошённого леса](../../src/content/posts/forgotten-realms/realms-personalities-nashyim-of-the-desolated-wood.mdx) | Готово |
| 265 | [RP-022](results/RP-022/report.md) | [Личности Королевств. Вишара «Длань Миликки»](../../src/content/posts/forgotten-realms/realms-personalities-vishara.mdx) | Готово |
| 266 | [RP-023](results/RP-023/report.md) | [Личности Королевств. Надул ДаРони](../../src/content/posts/forgotten-realms/realms-personalities-nadul-daroni.mdx) | Готово |
| 267 | [RP-024](results/RP-024/report.md) | [Личности Королевств. Халмут Бруил, «Лорд Ключей»](../../src/content/posts/forgotten-realms/realms-personalities-halmuth-bruil.mdx) | Готово |
| 268 | [RP-025](results/RP-025/report.md) | [Личности Королевств. Морнгрим Амкатра, «Лорд Тенистой Долины»](../../src/content/posts/forgotten-realms/realms-personalities-mourngrym-amcathra.mdx) | Готово |
| 269 | [RP-026](results/RP-026/report.md) | [Личности Королевств. Канг Ю](../../src/content/posts/forgotten-realms/realms-personalities-kang-yu.mdx) | Готово |
| 270 | [RP-027](results/RP-027/report.md) | [Личности Королевств. Абаладжар Осерат, охотник на магов](../../src/content/posts/forgotten-realms/realms-personalities-abalajar-ocerat.mdx) | Готово |
| 271 | [RP-028](results/RP-028/report.md) | [Личности Королевств. Гиз’кит, приверженец истинного Ссета](../../src/content/posts/forgotten-realms/realms-personalities-ghizkith.mdx) | Готово |
| 272 | [RP-029](results/RP-029/report.md) | [Личности Королевств. Филдрин Одиннадцати Стульев](../../src/content/posts/forgotten-realms/realms-personalities-fyldrin-of-the-eleven-chairs.mdx) | Готово |
| 273 | [RP-030](results/RP-030/report.md) | [Личности Королевств. Дауфал, Опасный Бык](../../src/content/posts/forgotten-realms/realms-personalities-dauphal.mdx) | Готово |

### Realms by Night

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 274 | [RB-001](results/RB-001/report.md) | [Королевства ночью. Введение. Прогулка по Вотердипу с привидениями](../../src/content/posts/forgotten-realms/realms-by-night-intro-a-ghost-walk-in-waterdeep.mdx) | Готово |
| 275 | [RB-002](results/RB-002/report.md) | [Королевства ночью. Часть 1. Дама под вуалью с Парусной улицы](../../src/content/posts/forgotten-realms/realms-by-night-part-1-the-veiled-lady-of-sail-street.mdx) | Готово |
| 276 | [RB-003](results/RB-003/report.md) | [Королевства ночью. Часть 2. Призрачная молочница](../../src/content/posts/forgotten-realms/realms-by-night-part-2-the-phantom-milkmaid.mdx) | Готово |
| 277 | [RB-004](results/RB-004/report.md) | [Королевства ночью. Часть 3. Магистродрево, или Дерево-виселица на Вороньем дворе](../../src/content/posts/forgotten-realms/realms-by-night-part-3-the-magistree-or-the-hanging-tree-of-ravencourt.mdx) | Готово |
| 278 | [RB-005](results/RB-005/report.md) | [Королевства ночью. Часть 4. Двор Лестин](../../src/content/posts/forgotten-realms/realms-by-night-part-4-lhestyns-court.mdx) | Готово |
| 279 | [RB-006](results/RB-006/report.md) | [Королевства ночью. Часть 5. Плачущая девушка](../../src/content/posts/forgotten-realms/realms-by-night-part-5-the-crying-girl.mdx) | Готово |
| 280 | [RB-007](results/RB-007/report.md) | [Королевства ночью. Часть 6. Монахи Трёх Свечей](../../src/content/posts/forgotten-realms/realms-by-night-part-6-the-monks-of-the-three-candles.mdx) | Готово |
| 281 | [RB-008](results/RB-008/report.md) | [Королевства ночью. Часть 7. Кала, призрак Сада Героев](../../src/content/posts/forgotten-realms/realms-by-night-part-7-kahla-the-ghost-of-heroes-garden.mdx) | Готово |
| 282 | [RB-009](results/RB-009/report.md) | [Королевства ночью. Часть 8. Страж дома Танн](../../src/content/posts/forgotten-realms/realms-by-night-part-8-the-thann-guardian.mdx) | Готово |
| 283 | [RB-010](results/RB-010/report.md) | [Королевства ночью. Часть 9. Дух Агхайрона](../../src/content/posts/forgotten-realms/realms-by-night-part-9-the-spirit-of-ahghairon.mdx) | Готово |
| 284 | [RB-011](results/RB-011/report.md) | [Королевства ночью. Часть 10. Обитатели Тайника](../../src/content/posts/forgotten-realms/realms-by-night-part-10-the-cache-dwellers.mdx) | Готово |

### Circle of Vehlarr

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 285 | [CV-001](results/CV-001/report.md) | [В поисках Круга Веларра. Часть 1](../../src/content/posts/forgotten-realms/circle-of-vehlarr-part-1.mdx) | Готово |
| 286 | [CV-002](results/CV-002/report.md) | [В поисках Круга Веларра. Часть 2](../../src/content/posts/forgotten-realms/circle-of-vehlarr-part-2.mdx) | Готово |
| 287 | [CV-003](results/CV-003/report.md) | [В поисках Круга Веларра. Часть 3](../../src/content/posts/forgotten-realms/circle-of-vehlarr-part-3.mdx) | Готово |
| 288 | [CV-004](results/CV-004/report.md) | [В поисках Круга Веларра. Часть 4](../../src/content/posts/forgotten-realms/circle-of-vehlarr-part-4.mdx) | Готово |
| 289 | [CV-005](results/CV-005/report.md) | [В поисках Круга Веларра. Часть 5](../../src/content/posts/forgotten-realms/circle-of-vehlarr-part-5.mdx) | Готово |
| 290 | [CV-006](results/CV-006/report.md) | [В поисках Круга Веларра. Часть 6](../../src/content/posts/forgotten-realms/circle-of-vehlarr-part-6.mdx) | Готово |
| 291 | [CV-007](results/CV-007/report.md) | [В поисках Круга Веларра. Часть 7. Копьё убийцы](../../src/content/posts/forgotten-realms/circle-of-vehlarr-part-7.mdx) | Готово |

### Elminster Speaks

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 292 | [ES-001](results/ES-001/report.md) | [Эльминстер говорит. Часть 1. Вунлар](../../src/content/posts/forgotten-realms/elminster-speaks-part-1-voonlar.mdx) | Готово |
| 293 | [ES-002](results/ES-002/report.md) | [Эльминстер говорит. Часть 2. Брон Вунлара](../../src/content/posts/forgotten-realms/elminster-speaks-part-2-the-bron-of-voonlar.mdx) | Готово |
| 294 | [ES-003](results/ES-003/report.md) | [Эльминстер говорит. Часть 3. Помощники брона](../../src/content/posts/forgotten-realms/elminster-speaks-part-3-the-brons-deputies.mdx) | Готово |
| 295 | [ES-004](results/ES-004/report.md) | [Эльминстер говорит. Часть 4. Правосудие и закон](../../src/content/posts/forgotten-realms/elminster-speaks-part-4-justice-and-the-law.mdx) | Готово |
| 296 | [ES-005](results/ES-005/report.md) | [Эльминстер говорит. Часть 5. Настроения в Вунларе](../../src/content/posts/forgotten-realms/elminster-speaks-part-5-the-moods-of-voonlar.mdx) | Готово |
| 297 | [ES-006](results/ES-006/report.md) | [Эльминстер говорит. Часть 6. Местные верования](../../src/content/posts/forgotten-realms/elminster-speaks-part-6-local-faith.mdx) | Готово |
| 298 | [ES-007](results/ES-007/report.md) | [Эльминстер говорит. Часть 7. Дом Шлема](../../src/content/posts/forgotten-realms/elminster-speaks-part-7-the-house-of-the-helm.mdx) | Готово |
| 299 | [ES-008](results/ES-008/report.md) | [Эльминстер говорит. Часть 8. Почитание Великой Матери](../../src/content/posts/forgotten-realms/elminster-speaks-part-8-to-venerate-the-great-mother.mdx) | Готово |
| 300 | [ES-009](results/ES-009/report.md) | [Эльминстер говорит. Часть 9. Религиозная политика в Вунларе](../../src/content/posts/forgotten-realms/elminster-speaks-part-9-voonlarran-religious-politics.mdx) | Готово |
| 301 | [ES-010](results/ES-010/report.md) | [Эльминстер говорит. Часть 10. Преображённый Тёмный Бог](../../src/content/posts/forgotten-realms/elminster-speaks-part-10-the-dark-god-reformed.mdx) | Готово |
| 302 | [ES-011](results/ES-011/report.md) | [Эльминстер говорит. Часть 11. В объятия Тёмного Солнца](../../src/content/posts/forgotten-realms/elminster-speaks-part-11-into-the-dark-suns-embrace.mdx) | Готово |
| 303 | [ES-012](results/ES-012/report.md) | [Эльминстер говорит. Часть 12. В Доме Тьмы](../../src/content/posts/forgotten-realms/elminster-speaks-part-12-in-the-house-of-darkness.mdx) | Готово |
| 304 | [ES-013](results/ES-013/report.md) | [Эльминстер говорит. Часть 13. Тёмное сердце во главе Вунлара](../../src/content/posts/forgotten-realms/elminster-speaks-part-13-a-dark-heart-to-lead-voonlar.mdx) | Готово |
| 305 | [ES-014](results/ES-014/report.md) | [Эльминстер говорит. Часть 14. Темны дела в храме, ещё темнее те, кто их вершит](../../src/content/posts/forgotten-realms/elminster-speaks-part-14-dark-temple-deeds-darker-doers.mdx) | Готово |
| 306 | [ES-015](results/ES-015/report.md) | [Эльминстер говорит. Часть 15. На службе у Тёмного Солнца](../../src/content/posts/forgotten-realms/elminster-speaks-part-15-serving-the-dark-sun.mdx) | Готово |
| 307 | [ES-016](results/ES-016/report.md) | [Эльминстер говорит. Часть 16. Благословлённые Тьмой](../../src/content/posts/forgotten-realms/elminster-speaks-part-16-the-dark-blessed.mdx) | Готово |
| 308 | [ES-017](results/ES-017/report.md) | [Эльминстер говорит. Часть 17. Где остановиться](../../src/content/posts/forgotten-realms/elminster-speaks-part-17-a-place-to-stay.mdx) | Готово |
| 309 | [ES-018](results/ES-018/report.md) | [Эльминстер говорит. Часть 18. Лучшие постели в городе](../../src/content/posts/forgotten-realms/elminster-speaks-part-18-the-finest-beds-in-town.mdx) | Готово |
| 310 | [ES-019](results/ES-019/report.md) | [Эльминстер говорит. Часть 19. Кто служит в «Щите»](../../src/content/posts/forgotten-realms/elminster-speaks-part-19-the-shield-staff.mdx) | Готово |
| 311 | [ES-020](results/ES-020/report.md) | [Эльминстер говорит. Часть 20. Как живётся в «Щите»](../../src/content/posts/forgotten-realms/elminster-speaks-part-20-staying-at-the-shield.mdx) | Готово |
| 312 | [ES-021](results/ES-021/report.md) | [Эльминстер говорит. Часть 21. Где зенты чувствуют себя как дома](../../src/content/posts/forgotten-realms/elminster-speaks-part-21-where-zhents-feel-at-home.mdx) | Готово |
| 313 | [ES-022](results/ES-022/report.md) | [Эльминстер говорит. Часть 22. Ночной эль во «Встрече»](../../src/content/posts/forgotten-realms/elminster-speaks-part-22-night-ale-at-the-meet.mdx) | Готово |
| 314 | [ES-023](results/ES-023/report.md) | [Эльминстер говорит. Часть 23. Дёшево и весело в «Трёх эльфах»](../../src/content/posts/forgotten-realms/elminster-speaks-part-23-cheap-and-cheerful-at-the-three-elves.mdx) | Готово |
| 315 | [ES-024](results/ES-024/report.md) | [Эльминстер говорит. Часть 24. Постоялый двор для искателей приключений](../../src/content/posts/forgotten-realms/elminster-speaks-part-24-an-inn-for-adventurers.mdx) | Готово |
| 316 | [ES-025](results/ES-025/report.md) | [Эльминстер говорит. Часть 25. Прогулка по «Волшебнику»](../../src/content/posts/forgotten-realms/elminster-speaks-part-25-a-tour-of-the-wizard.mdx) | Готово |
| 317 | [ES-026](results/ES-026/report.md) | [Эльминстер говорит. Часть 26. Зачем останавливаться в «Волшебнике»?](../../src/content/posts/forgotten-realms/elminster-speaks-part-26-why-stay-at-the-wizard.mdx) | Готово |
| 318 | [ES-027](results/ES-027/report.md) | [Эльминстер говорит. Часть 27. Колодец Волшебника и Доув из Семи Сестёр](../../src/content/posts/forgotten-realms/elminster-speaks-part-27-the-wizards-well-and-dove-of-the-seven.mdx) | Готово |
| 319 | [ES-028](results/ES-028/report.md) | [Эльминстер говорит. Часть 28. Недавние бурные события в «Волшебнике»](../../src/content/posts/forgotten-realms/elminster-speaks-part-28-the-recent-and-colorful-history-of-the-wizard.mdx) | Готово |
| 320 | [ES-029](results/ES-029/report.md) | [Эльминстер говорит. Часть 29. Битва у стойки](../../src/content/posts/forgotten-realms/elminster-speaks-part-29-the-battle-at-the-bar.mdx) | Готово |
| 321 | [ES-030](results/ES-030/report.md) | [Эльминстер говорит. Часть 30. Развязка в «Волшебнике»](../../src/content/posts/forgotten-realms/elminster-speaks-part-30-endgame-at-the-wizard.mdx) | Готово |
| 322 | [ES-031](results/ES-031/report.md) | [Эльминстер говорит. Часть 31. «Волшебник» тогда и теперь](../../src/content/posts/forgotten-realms/elminster-speaks-part-31-the-wizard-then-to-now.mdx) | Готово |
| 323 | [ES-032](results/ES-032/report.md) | [Эльминстер говорит. Часть 32. Маленькая тайна Перендры](../../src/content/posts/forgotten-realms/elminster-speaks-part-32-perendras-little-secret.mdx) | Готово |
| 324 | [ES-033](results/ES-033/report.md) | [Эльминстер говорит. Часть 33. Прощание с Вунларом](../../src/content/posts/forgotten-realms/elminster-speaks-part-33-a-farewell-to-voonlar.mdx) | Готово |
| 325 | [ES-034](results/ES-034/report.md) | [Эльминстер говорит. Часть 34. Башня Мальтука](../../src/content/posts/forgotten-realms/elminster-speaks-part-34-malthuks-tower.mdx) | Готово |
| 326 | [ES-035](results/ES-035/report.md) | [Эльминстер говорит. Часть 35. Первый взгляд на Делзиммер](../../src/content/posts/forgotten-realms/elminster-speaks-part-35-a-first-glance-at-delzimmer.mdx) | Готово |
| 327 | [ES-036](results/ES-036/report.md) | [Эльминстер говорит. Часть 36. Сатрапы Делзиммера. Часть 1](../../src/content/posts/forgotten-realms/elminster-speaks-part-36-the-satraps-of-delzimmer-part-1.mdx) | Готово |
| 328 | [ES-037](results/ES-037/report.md) | [Эльминстер говорит. Часть 37. Сатрапы Делзиммера. Часть 2](../../src/content/posts/forgotten-realms/elminster-speaks-part-37-the-satraps-of-delzimmer-part-2.mdx) | Готово |
| 329 | [ES-038](results/ES-038/report.md) | [Эльминстер говорит. Часть 38. Жизнь в Делзиммере](../../src/content/posts/forgotten-realms/elminster-speaks-part-38-life-in-delzimmer.mdx) | Готово |
| 330 | [ES-039](results/ES-039/report.md) | [Эльминстер говорит. Часть 39. Делзиммерские деликатесы. Часть 1](../../src/content/posts/forgotten-realms/elminster-speaks-part-39-delzemaeran-delicacies-part-1.mdx) | Готово |
| 331 | [ES-040](results/ES-040/report.md) | [Эльминстер говорит. Часть 40. Делзиммерские деликатесы. Часть 2](../../src/content/posts/forgotten-realms/elminster-speaks-part-40-delzemaeran-delicacies-part-2.mdx) | Готово |
| 332 | [ES-041](results/ES-041/report.md) | [Эльминстер говорит. Часть 41. Делзиммерские деликатесы. Часть 3](../../src/content/posts/forgotten-realms/elminster-speaks-part-41-delzemaeran-delicacies-part-3.mdx) | Готово |
| 333 | [ES-042](results/ES-042/report.md) | [Эльминстер говорит. Часть 42. Дела в Делзиммере. Часть 1](../../src/content/posts/forgotten-realms/elminster-speaks-part-42-doings-in-delzimmer-part-1.mdx) | Готово |
| 334 | [ES-043](results/ES-043/report.md) | [Эльминстер говорит. Часть 43. Дела в Делзиммере. Часть 2](../../src/content/posts/forgotten-realms/elminster-speaks-part-43-doings-in-delzimmer-part-2.mdx) | Готово |
| 335 | [ES-044](results/ES-044/report.md) | [Эльминстер говорит. Часть 44. Дела в Делзиммере. Часть 3](../../src/content/posts/forgotten-realms/elminster-speaks-part-44-doings-in-delzimmer-part-3.mdx) | Готово |
| 336 | [ES-045](results/ES-045/report.md) | [Эльминстер говорит. Часть 45. Дела в Делзиммере. Часть 4](../../src/content/posts/forgotten-realms/elminster-speaks-part-45-doings-in-delzimmer-part-4.mdx) | Готово |
| 337 | [ES-046](results/ES-046/report.md) | [Эльминстер говорит. Часть 46. Дела в Делзиммере. Часть 5](../../src/content/posts/forgotten-realms/elminster-speaks-part-46-doings-in-delzimmer-part-5.mdx) | Готово |
| 338 | [ES-047](results/ES-047/report.md) | [Эльминстер говорит. Часть 47. Дела в Делзиммере. Часть 6](../../src/content/posts/forgotten-realms/elminster-speaks-part-47-doings-in-delzimmer-part-6.mdx) | Готово |
| 339 | [ES-048](results/ES-048/report.md) | [Эльминстер говорит. Часть 48. Дорога в Кхолтар. Часть 1](../../src/content/posts/forgotten-realms/elminster-speaks-part-48-the-road-to-kholtar-part-1.mdx) | Готово |
| 340 | [ES-049](results/ES-049/report.md) | [Эльминстер говорит. Часть 49. Дорога в Кхолтар. Часть 2](../../src/content/posts/forgotten-realms/elminster-speaks-part-49-the-road-to-kholtar-part-2.mdx) | Готово |
| 341 | [ES-050](results/ES-050/report.md) | [Эльминстер говорит. Часть 50. Кхолтар. Часть 1](../../src/content/posts/forgotten-realms/elminster-speaks-part-50-kholtar-part-1.mdx) | Готово |
| 342 | [ES-051](results/ES-051/report.md) | [Эльминстер говорит. Часть 51. Кхолтар. Часть 2](../../src/content/posts/forgotten-realms/elminster-speaks-part-51-kholtar-part-2.mdx) | Готово |
| 343 | [ES-052](results/ES-052/report.md) | [Эльминстер говорит. Часть 52. Кхолтар. Часть 3](../../src/content/posts/forgotten-realms/elminster-speaks-part-52-kholtar-part-3.mdx) | Готово |
| 344 | [ES-053](results/ES-053/report.md) | [Эльминстер говорит. Часть 53. Кхолтар. Часть 4](../../src/content/posts/forgotten-realms/elminster-speaks-part-53-kholtar-part-4.mdx) | Готово |
| 345 | [ES-054](results/ES-054/report.md) | [Эльминстер говорит. Часть 54. Кхолтар. Часть 5](../../src/content/posts/forgotten-realms/elminster-speaks-part-54-kholtar-part-5.mdx) | Готово |
| 346 | [ES-055](results/ES-055/report.md) | [Эльминстер говорит. Часть 55. Кхолтар. Часть 6](../../src/content/posts/forgotten-realms/elminster-speaks-part-55-kholtar-part-6.mdx) | Готово |
| 347 | [ES-056](results/ES-056/report.md) | [Эльминстер говорит. Часть 56. Кхолтар. Часть 7](../../src/content/posts/forgotten-realms/elminster-speaks-part-56-kholtar-part-7.mdx) | Готово |
| 348 | [ES-057](results/ES-057/report.md) | [Эльминстер говорит. Часть 57. Кхолтар. Часть 8](../../src/content/posts/forgotten-realms/elminster-speaks-part-57-kholtar-part-8.mdx) | Готово |
| 349 | [ES-058](results/ES-058/report.md) | [Эльминстер говорит. Часть 58. Кхолтар. Часть 9](../../src/content/posts/forgotten-realms/elminster-speaks-part-58-kholtar-part-9.mdx) | Готово |
| 350 | [ES-059](results/ES-059/report.md) | [Эльминстер говорит. Часть 59. Кхолтар. Часть 10](../../src/content/posts/forgotten-realms/elminster-speaks-part-59-kholtar-part-10.mdx) | Готово |
| 351 | [ES-060](results/ES-060/report.md) | [Эльминстер говорит. Часть 60. Кхолтар. Часть 11](../../src/content/posts/forgotten-realms/elminster-speaks-part-60-kholtar-part-11.mdx) | Готово |
| 352 | [ES-061](results/ES-061/report.md) | [Эльминстер говорит. Часть 61. Кхолтар. Часть 12](../../src/content/posts/forgotten-realms/elminster-speaks-part-61-kholtar-part-12.mdx) | Готово |
| 353 | [ES-062](results/ES-062/report.md) | [Эльминстер говорит. Часть 62. Кхолтар. Часть 13](../../src/content/posts/forgotten-realms/elminster-speaks-part-62-kholtar-part-13.mdx) | Готово |
| 354 | [ES-063](results/ES-063/report.md) | [Эльминстер говорит. Часть 63. Кхолтар. Часть 14](../../src/content/posts/forgotten-realms/elminster-speaks-part-63-kholtar-part-14.mdx) | Готово |
| 355 | [ES-064](results/ES-064/report.md) | [Эльминстер говорит. Часть 64. Кхолтар. Часть 15](../../src/content/posts/forgotten-realms/elminster-speaks-part-64-kholtar-part-15.mdx) | Готово |
| 356 | [ES-065](results/ES-065/report.md) | [Эльминстер говорит. Часть 65. Кхолтар. Часть 16](../../src/content/posts/forgotten-realms/elminster-speaks-part-65-kholtar-part-16.mdx) | Готово |
| 357 | [ES-066](results/ES-066/report.md) | [Эльминстер говорит. Часть 66. Кхолтар. Часть 17](../../src/content/posts/forgotten-realms/elminster-speaks-part-66-kholtar-part-17.mdx) | Готово |
| 358 | [ES-067](results/ES-067/report.md) | [Эльминстер говорит. Итоговый сборник](results/ES-067/elminster-speaks-wrapup-compilation.mdx) | **Заблокировано** |

### Adventure Locales

| № | Отчёт | Заголовок | Статус |
|---:|---|---|---|
| 359 | [AL-001](results/AL-001/report.md) | [Места для приключений. Поляна с привидением](../../src/content/posts/forgotten-realms/adventure-locales-the-haunted-glen.mdx) | Готово |
| 360 | [AL-002](results/AL-002/report.md) | [Места для приключений. Отчаяние на розлив](../../src/content/posts/forgotten-realms/adventure-locales-despair-on-tap.mdx) | Готово |
| 361 | [AL-003](results/AL-003/report.md) | [Места для приключений. Корабль из прошлого](../../src/content/posts/forgotten-realms/adventure-locales-ship-from-the-past.mdx) | Готово |
| 362 | [AL-004](results/AL-004/report.md) | [Места для приключений. Морская пещера](../../src/content/posts/forgotten-realms/adventure-locales-the-sea-cave.mdx) | Готово |
| 363 | [AL-005](results/AL-005/report.md) | [Места для приключений. Безмолвный особняк](../../src/content/posts/forgotten-realms/adventure-locales-the-silent-manse.mdx) | Готово |
| 364 | [AL-006](results/AL-006/report.md) | [Места для приключений. Придорожное святилище](../../src/content/posts/forgotten-realms/adventure-locales-the-shrine-along-the-way.mdx) | Готово |
| 365 | [AL-007](results/AL-007/report.md) | [Места для приключений. Тис](../../src/content/posts/forgotten-realms/adventure-locales-the-yew-tree.mdx) | Готово |
| 366 | [AL-008](results/AL-008/report.md) | [Места для приключений. Топь](../../src/content/posts/forgotten-realms/adventure-locales-the-bog.mdx) | Готово |
| 367 | [AL-009](results/AL-009/report.md) | [Места для приключений. Плавучий остров](../../src/content/posts/forgotten-realms/adventure-locales-the-floating-island.mdx) | Готово |
| 368 | [AL-010](results/AL-010/report.md) | [Места для приключений. Демон, изрыгающий пар](../../src/content/posts/forgotten-realms/adventure-locales-the-steaming-demon.mdx) | Готово |
| 369 | [AL-011](results/AL-011/report.md) | [Места для приключений. Площадь разрушенной деревни](../../src/content/posts/forgotten-realms/adventure-locales-the-ruined-village-square.mdx) | Готово |
| 370 | [AL-012](results/AL-012/report.md) | [Места для приключений. Скелет дракона](../../src/content/posts/forgotten-realms/adventure-locales-the-dragons-skeleton.mdx) | Готово |
