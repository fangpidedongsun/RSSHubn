const got = require('@/utils/got');
const cheerio = require('cheerio');
const timezone = require('@/utils/timezone');
const { parseDate } = require('@/utils/parse-date');

module.exports = async (ctx) => {
    const rootUrl = 'https://www.mohrss.gov.cn';
    const currentUrl = `${rootUrl}/SYrlzyhshbzb/fwyd/SYkaoshizhaopin/zyhgjjgsydwgkzp/zpgg/`;

    const response = await got({
        method: 'get',
        url: currentUrl,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            Referer: rootUrl,
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'zh-CN,zh;q=0.9',
        },
    });

    const $ = cheerio.load(response.data);

    const items = $('.rsb_ej_zpggList li')
        .not('.columnName')
        .toArray()
        .filter((li) => $(li).find('a').length)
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
