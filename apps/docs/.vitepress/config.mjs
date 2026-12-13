import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitepress'

const { version } = JSON.parse(
  readFileSync(
    new URL('../../../packages/vue-js-modal/package.json', import.meta.url)
  )
)

const repo = 'https://github.com/euvl/vue-js-modal'
// Where the playground (apps/playground) is deployed.
const demo = process.env.DEMO_URL || 'http://vue-js-modal.yev.io/'

export default defineConfig({
  title: 'vue-js-modal',
  description:
    'Modal and dialog components for Vue: draggable, resizable, adaptive and accessible.',
  // Served from the domain root; set DOCS_BASE (e.g. /vue-js-modal/) for a sub-path.
  base: process.env.DOCS_BASE || '/',
  cleanUrls: true,
  lastUpdated: true,

  themeConfig: {
    nav: [
      { text: 'Guide', link: '/installation' },
      { text: 'Examples', link: '/examples' },
      { text: 'Demo', link: demo },
      {
        text: `v${version}`,
        items: [{ text: 'Changelog', link: `${repo}/blob/master/CHANGELOG` }]
      }
    ],

    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Installation', link: '/installation' },
          { text: 'Introduction', link: '/intro' },
          { text: 'Usage', link: '/usage' },
          { text: 'Properties', link: '/properties' },
          { text: 'Events', link: '/events' },
          { text: 'Slots', link: '/slots' },
          { text: 'Examples', link: '/examples' },
          { text: 'Other', link: '/other' }
        ]
      }
    ],

    outline: [2, 3],
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: repo }],
    editLink: {
      pattern: `${repo}/edit/master/apps/docs/:path`
    },
    footer: {
      message: 'Released under the MIT License.'
    }
  }
})
