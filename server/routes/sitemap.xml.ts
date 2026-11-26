import { siteUrl, storefrontPaths } from '../../data/site'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const urls = storefrontPaths.map(path => '  <url><loc>' + siteUrl + path + '</loc></url>')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n')
})
