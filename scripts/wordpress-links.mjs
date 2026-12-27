// Resolve only verified WordPress permalinks at MDX build time. A slug or file
// name alone is not unique across imports. Keep the month and year in the key.
const archive = "https://cyborgsandmages.wordpress.com";
const destinations = new Map([
	["/category/articles/our-materials/cored20rpg", "/core-d20/1/"],
	["/feed", "/rss.xml"],
	["/2018/04/bratstvo-plashhej-pravila-dlya-ligi-avan", "/posts/forgotten-realms/bratstvo-plashej-pravila-dlya-ligi-avantyuristov-dandd/"],
	["/2020/03/avtomaticheskij-master-podzemelij", "/posts/translations/technicshistory-the-automated-dungeon-master/"],
	["/2022/07/клерики-дварфов", "/posts/forgotten-realms/dwarven-priesthood/"],
	["/2020/06/глава-3-политика-и-власть", "/posts/articles/cityscape-politika-i-vlast/"],
	["/2020/06/глава-5-играем-в-городе", "/posts/articles/cityscape-igraem-v-gorode/"],
	["/2022/07/dnd-economy-part-1", "/posts/articles/economy-dnd-model-1/"],
	["/2022/08/ekonomicheskaya-model-pyatoj-redakczii-chast-2", "/posts/articles/economy-dnd-model-2/"],
	["/2022/10/perevod-eshhyo-101-lovushka-temnoklyka-grimtooth-traps-too-chast-2", "/posts/articles/grimtooth-traps-too-part2/"],
	["/2019/08/информационная-сеть", "/posts/articles/information-network/"],
	["/2019/09/информационная-сеть-2", "/posts/articles/information-network/"],
	["/2019/12/как-создать-увлекательное-повествов", "/posts/translations/alphastream-downtime-3/"],
	["/2022/07/как-изменились-правила-простоя-остав", "/posts/translations/alphastream-downtime-2/"],
	["/2022/07/три-причины-по-которым-acquisitions-incorporated-полностью", "/posts/translations/alphastream-downtime-4/"],
	["/2019/03/дополнительные-энкаунтеры-предсозд", "https://adventurersleague.wordpress.com/2019/03/31/дополнительные-энкаунтеры-предсозд/"],
	["/2021/08/перевод-время-простоя-и-владения-дл-6", archive + "/2021/08/24/перевод-время-простоя-и-владения-дл-6/"],
	["/2019/03/gazety-glubokovodya-shablony-i-primer", archive + "/2019/03/31/gazety-glubokovodya-shablony-i-primer/"],
	["/2019/10/broadsheets", archive + "/2019/10/06/broadsheets/"],
	["/2022/07/authors-and-translators", archive + "/2022/07/03/authors-and-translators/"],
	["/2022/07/схема-организации-дозора-уотердипа", archive + "/2022/07/03/схема-организации-дозора-уотердипа/"],
	["/2022/10/perevod-eshhyo-101-lovushka-temnoklyka-grimtooth-traps-too-chast-1", archive + "/2022/10/23/perevod-eshhyo-101-lovushka-temnoklyka-grimtooth-traps-too-chast-1/"]
]);

for (const upload of [
	"2018/07/al_dm_guide_7-0_rus.pdf",
	"2018/07/al_player_guide_7-0_rus.pdf",
	"2018/07/phlancore.pdf",
	"2018/10/aldmg_8_2_rus.pdf",
	"2018/10/faq_8_2_rus.pdf",
	"2018/10/forgotten_realms_-_alpg_v82_rus.pdf",
	"2019/11/BG-TABLE-001.xlsx",
	"2022/06/B1_V_poiskakh_neizvedannogo.pdf",
	"2022/06/E5E-DOWNTIME-ANGRY.pdf",
	"2022/06/Non-player-charactersru.docx",
	"2022/06/SRD-51-BESTIARY-MISC-CREATURESru.docx",
	"2022/06/SRD-51-BESTIARY-Monsters-A-Zru.docx",
	"2022/08/ru_ddal_fr_players_guide_12_1.pdf"
]) {
	destinations.set("/wp-content/uploads/" + upload, "/files/downloads/" + upload.split("/").pop());
}

for (const name of ["Rider-Waite", "Rider-Fool", "Rider-5-Cups", "Rider-6-Cups"]) {
	destinations.set("/wp-content/uploads/2022/06/" + name + ".webp", "/images/" + name + ".webp");
}

// These are links, not inline illustrations. #19–41 are byte-for-byte
// copies of two 1x1 layout pixels, #42 is the original horizontal rule.
for (let n = 19; n <= 42; n++) {
	const original = n === 42 ? 42 : [20, 22, 24].includes(n) ? 20 : 19;
	destinations.set("/wp-content/uploads/2023/02/021123_1456_cityscape" + n + ".png",
		"/images/021123_1456_cityscape" + original + ".png");
}

export function wordpressHref(href) {
	const local = href.replace(/^https:\/\/cyborgsandmages\.com\//, "/");
	if (!/^\/(?:20\d\d\/|category\/|wp-content\/uploads\/|feed\b)/.test(local)) return href;
	const path = local.split(/[?#]/, 1)[0];
	let key;
	try {
		key = decodeURI(path).replace(/\/$/, "");
	} catch {
		return href;
	}
	const destination = destinations.get(key);
	return destination ? destination + local.slice(path.length) : href;
}
