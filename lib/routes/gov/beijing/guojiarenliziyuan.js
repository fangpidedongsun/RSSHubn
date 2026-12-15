const got = require('@/utils/got');
const cheerio = require('cheerio');
const timezone = require('@/utils/timezone');
const { parseDate } = require('@/utils/parse-date');

module.exports = async (ctx) => {
    const rootUrl = 'https://www.mohrss.gov.cn';
    const currentUrl = `${rootUrl}/SYrlzyhshbzb/fwyd/SYkaoshizhaopin/zyhgjjgsydwgkzp/zpgg/`; // 注意末尾斜杠

    const response = await got({
        method: 'get',
        url: currentUrl,
    });

    const $ = cheerio.load(response.data);

    const items = $('.rsb_ej_zpggList li')
        .not('.columnName')
        .toArray()
        .map((li) => {
            li = $(li);
            const a = li.find('a').first();
            const dateText = li.find('span').last().text().trim();

            return {
                title: a.attr('title') || a.text().trim(),
                link: new URL(a.attr('href'), currentUrl).href,
                pubDate: dateText ? timezone(parseDate(dateText), +8) : undefined,
            };
        });

    ctx.state.data = {
        title: '人社部-事业单位公开招聘公告',
        link: currentUrl,
        item: items,
    };
};
