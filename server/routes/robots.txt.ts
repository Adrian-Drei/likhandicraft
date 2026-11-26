import { siteUrl } from '../../data/site'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return ['User-agent: *', 'Allow: /', 'Sitemap: ' + siteUrl + '/sitemap.xml', ''].join('\n')
})
