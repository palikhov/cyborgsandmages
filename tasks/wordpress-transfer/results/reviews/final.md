# Итоговая проверка переноса WordPress

## Результат

В исходниках сайта проверены **48 из 50 статей**. Из них переводов — 43, русских оригиналов — 5. В тексте 137 иллюстраций, отдельно 28 обложек. Вложений — 1. Дублей — 0, готовы к интеграции — 0, в работе — 0, заблокированы — 2.

Материалы добавлены в основной проект. В рамках переноса я не запускал сборку, не создавал коммитов и не выполнял отправку или деплой. В ходе работы в репозитории появились сторонние коммиты `f071e816` и `2e63e9a4`. После этого я повторно сверил файлы по описям. Адреса в отчёте указывают на страницы сайта после публикации сборки. Доступность новых страниц в интернете не проверялась.

Очередь остаётся незавершённой (`complete: false`). Повторной обработки ожидают WP-045 и WP-047.

- Полный перевод с английского — 6. [WP-030](../WP-030/report.md), [WP-037](../WP-037/report.md), [WP-038](../WP-038/report.md), [WP-039](../WP-039/report.md), [WP-040](../WP-040/report.md), [WP-042](../WP-042/report.md)
- Архивный перевод с допереводом — 16. [WP-003](../WP-003/report.md), [WP-011](../WP-011/report.md), [WP-012](../WP-012/report.md), [WP-014](../WP-014/report.md), [WP-015](../WP-015/report.md), [WP-017](../WP-017/report.md), [WP-018](../WP-018/report.md), [WP-019](../WP-019/report.md), [WP-023](../WP-023/report.md), [WP-029](../WP-029/report.md), [WP-032](../WP-032/report.md), [WP-034](../WP-034/report.md), [WP-036](../WP-036/report.md), [WP-041](../WP-041/report.md), [WP-049](../WP-049/report.md), [WP-050](../WP-050/report.md)
- Архивный перевод — 21. [WP-001](../WP-001/report.md), [WP-002](../WP-002/report.md), [WP-004](../WP-004/report.md), [WP-006](../WP-006/report.md), [WP-008](../WP-008/report.md), [WP-009](../WP-009/report.md), [WP-010](../WP-010/report.md), [WP-013](../WP-013/report.md), [WP-016](../WP-016/report.md), [WP-020](../WP-020/report.md), [WP-021](../WP-021/report.md), [WP-022](../WP-022/report.md), [WP-024](../WP-024/report.md), [WP-025](../WP-025/report.md), [WP-026](../WP-026/report.md), [WP-027](../WP-027/report.md), [WP-028](../WP-028/report.md), [WP-031](../WP-031/report.md), [WP-033](../WP-033/report.md), [WP-035](../WP-035/report.md), [WP-048](../WP-048/report.md)
- Русский оригинал — 5. [WP-005](../WP-005/report.md), [WP-007](../WP-007/report.md), [WP-043](../WP-043/report.md), [WP-044](../WP-044/report.md), [WP-046](../WP-046/report.md)

## Контроль в основном проекте

- Из 62 записей двух архивов составлена очередь из 50 материалов. После завершения Forging the Realms допуск проверен до начала записи и перед применением изменений. Повторно проверены реестры и 2898 файлов статей, singles и очередей, включая черновики. Совпадения в WP-003, WP-004, WP-029, WP-031, WP-039 и WP-040 проверены. Черновики medicina-na-faerune и eldret-veluutra не изменялись. Они остаются потенциальными пересечениями при будущем снятии признака draft.
- Каталоги — articles (5), translations (21), forgotten-realms (22). По описям проверено 214 новых файлов. Для каждого ID зафиксирована фактическая дата переноса с часовым поясом, обновлён манифест. Сверены SHA-256, число изображений и размещений, обложки, приложение с листом учёта WP-038 и соответствие каждого MDX проверенной версии с новой датой.
- Для всех 43 переводов пройдены terms one, validate, preview, apply и check в основном проекте. После переноса последнего материала проверка check повторена. У всех sourceChecked подтверждён, остаточных замен, ошибок и предупреждений нет. Проверка verify live повторена для всех 48 публикаций. Служебные сообщения Fontconfig при локальном рендеринге таблиц и Git о преобразовании LF в CRLF не являются предупреждениями команд публикации.
- В переводческий реестр внесено 43 статей. Для переводов проверен и внешний реестр. Для версии 0.2 Necropraxis учтены доказанные варианты URL, в прежней статье о владениях заменена ссылка на перевод. В оглавлении Злого ГМа исправлена ссылка на исследование. По описи существующих материалов изменились только эти два файла. Новые соответствия авторов в tag-system.md — Gundobad → Gundobad, Ed Larmore → Ed Larmore, Isphus → Isphus, Aaron Marks → Аарон Маркс, Kevin Crawford → Кевин Кроуфорд, Steven Kurtz → Стивен Куртц, Johnathan M. Richards → Джонатан М. Ричардз, Jon Winter → Йон Винтер.
- Проверено 52 внутренних ссылок на статьи из новых материалов. Отложенных ссылок не осталось. Сверены обе стороны навигации по Импилтуру, неделе и часам, Worlds Without Number, Вратам Балдура и Мулмастеру. Проверен якорь районов на карте. Визуальный контроль охватил сами изображения, сканы и локальную отрисовку таблиц. Полной браузерной проверки собранного сайта не проводилось.

## Что осталось и где есть ограничения

- WP-045 «Что нужно знать о ловушках» и WP-047 «Монстры. Подлые тактики» остались в архиве. Замена людей на нелюдей оставляет практические инструкции по применению оружия неизменными. По последнему указанию пользователя смысл менять нельзя. Исходные тексты сохранены без исправлений. В реестры и каталог статей эти две записи не добавлены. В WP-047 выявлен сокращённый перевод выпуска № 348 Roleplaying Tips.
- WP-004. У приложения к версии 0.2 исходный адрес возвращал 404, Dropbox сообщил об удалении, архив не ответил. Ссылка и пояснение оставлены в тексте. Для WP-005, WP-020, WP-039 и WP-049 в индивидуальных отчётах указаны недоступные адреса и ограничения сетевой проверки. Тайм-аут не означает удаление. У WP-039 текст подтверждён локальными архивами и отдельным изданием.
- В WP-006 и WP-032–036 проверены альтернативные источники рисунков. Для WP-032–035 при восстановлении по изданиям и локальным материалам побайтовое совпадение с исчезнувшими файлами WordPress не подтверждено. На карте Воло в WP-036 часть мелких надписей трудно разобрать.
- У WP-048 оставлена оговорка «Скорее всего Дрого». Для WP-049 и WP-050 сохранена прямая подпись Дрого, отдельно обозначен перевод приложения и таблиц. В приложении WP-049 сохранены игровые цены, эффекты и ограничения без технических подробностей устройства оружия.
- Перевод WP-002 подписан по прямому указанию пользователя. Для неподписанных старых переводов использована формулировка «Авторство перевода утеряно». Допереводы подписаны отдельно. Там, где у главы нет собственного адреса, в отчётах указана доступная версия текста и библиография, включая границы сверки.

## Повторные проверки по записям

| ID | Проверка | Файлов | Внутренних ссылок |
|---|---|---:|---:|
| [WP-001](../WP-001/report.md) | check, sourceChecked, verify live | 2 | 0 |
| [WP-002](../WP-002/report.md) | check, sourceChecked, verify live | 3 | 0 |
| [WP-003](../WP-003/report.md) | check, sourceChecked, verify live | 3 | 2 |
| [WP-004](../WP-004/report.md) | check, sourceChecked, verify live | 1 | 0 |
| [WP-005](../WP-005/report.md) | verify live | 15 | 0 |
| [WP-006](../WP-006/report.md) | check, sourceChecked, verify live | 7 | 0 |
| [WP-007](../WP-007/report.md) | verify live | 12 | 0 |
| [WP-008](../WP-008/report.md) | check, sourceChecked, verify live | 3 | 0 |
| [WP-009](../WP-009/report.md) | check, sourceChecked, verify live | 3 | 2 |
| [WP-010](../WP-010/report.md) | check, sourceChecked, verify live | 2 | 0 |
| [WP-011](../WP-011/report.md) | check, sourceChecked, verify live | 11 | 1 |
| [WP-012](../WP-012/report.md) | check, sourceChecked, verify live | 2 | 1 |
| [WP-013](../WP-013/report.md) | check, sourceChecked, verify live | 19 | 0 |
| [WP-014](../WP-014/report.md) | check, sourceChecked, verify live | 1 | 1 |
| [WP-015](../WP-015/report.md) | check, sourceChecked, verify live | 1 | 1 |
| [WP-016](../WP-016/report.md) | check, sourceChecked, verify live | 3 | 0 |
| [WP-017](../WP-017/report.md) | check, sourceChecked, verify live | 3 | 1 |
| [WP-018](../WP-018/report.md) | check, sourceChecked, verify live | 2 | 1 |
| [WP-019](../WP-019/report.md) | check, sourceChecked, verify live | 1 | 1 |
| [WP-020](../WP-020/report.md) | check, sourceChecked, verify live | 2 | 0 |
| [WP-021](../WP-021/report.md) | check, sourceChecked, verify live | 1 | 1 |
| [WP-022](../WP-022/report.md) | check, sourceChecked, verify live | 1 | 2 |
| [WP-023](../WP-023/report.md) | check, sourceChecked, verify live | 1 | 2 |
| [WP-024](../WP-024/report.md) | check, sourceChecked, verify live | 1 | 2 |
| [WP-025](../WP-025/report.md) | check, sourceChecked, verify live | 1 | 2 |
| [WP-026](../WP-026/report.md) | check, sourceChecked, verify live | 2 | 2 |
| [WP-027](../WP-027/report.md) | check, sourceChecked, verify live | 1 | 2 |
| [WP-028](../WP-028/report.md) | check, sourceChecked, verify live | 2 | 1 |
| [WP-029](../WP-029/report.md) | check, sourceChecked, verify live | 1 | 2 |
| [WP-030](../WP-030/report.md) | check, sourceChecked, verify live | 1 | 0 |
| [WP-031](../WP-031/report.md) | check, sourceChecked, verify live | 3 | 1 |
| [WP-032](../WP-032/report.md) | check, sourceChecked, verify live | 8 | 1 |
| [WP-033](../WP-033/report.md) | check, sourceChecked, verify live | 8 | 1 |
| [WP-034](../WP-034/report.md) | check, sourceChecked, verify live | 19 | 2 |
| [WP-035](../WP-035/report.md) | check, sourceChecked, verify live | 11 | 2 |
| [WP-036](../WP-036/report.md) | check, sourceChecked, verify live | 13 | 1 |
| [WP-037](../WP-037/report.md) | check, sourceChecked, verify live | 3 | 7 |
| [WP-038](../WP-038/report.md) | check, sourceChecked, verify live | 2 | 4 |
| [WP-039](../WP-039/report.md) | check, sourceChecked, verify live | 1 | 3 |
| [WP-040](../WP-040/report.md) | check, sourceChecked, verify live | 5 | 1 |
| [WP-041](../WP-041/report.md) | check, sourceChecked, verify live | 3 | 1 |
| [WP-042](../WP-042/report.md) | check, sourceChecked, verify live | 3 | 1 |
| [WP-043](../WP-043/report.md) | verify live | 1 | 0 |
| [WP-044](../WP-044/report.md) | verify live | 6 | 0 |
| [WP-046](../WP-046/report.md) | verify live | 7 | 0 |
| [WP-048](../WP-048/report.md) | check, sourceChecked, verify live | 5 | 0 |
| [WP-049](../WP-049/report.md) | check, sourceChecked, verify live | 5 | 0 |
| [WP-050](../WP-050/report.md) | check, sourceChecked, verify live | 3 | 0 |

[Сводный отчёт](../../report.md) · [Термины](../terms.md) · [Проверка после подготовки 50 записей](after-50.md)
