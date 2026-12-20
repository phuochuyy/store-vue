import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { APP_CONFIG } from '@/config/app'

export interface PageMeta {
  /** Page title, shown as "<title> · <brand>". Empty means the brand alone. */
  title?: MaybeRefOrGetter<string | undefined>
  description?: MaybeRefOrGetter<string | undefined>
  /** Keep the page out of search results, e.g. search results and errors. */
  noindex?: MaybeRefOrGetter<boolean>
}

/**
 * Sets the document title, description, robots and canonical link for the current page.
 * A single-page app only changes these after JavaScript runs: link previews (Open Graph)
 * need prerendering, see README.
 */
export function usePageMeta(meta: PageMeta) {
  const route = useRoute()
  const canonical = computed(() => `${APP_CONFIG.siteUrl || window.location.origin}${route.path}`)

  useHead({
    title: () => {
      const title = toValue(meta.title)
      return title ? `${title} · ${APP_CONFIG.brand}` : APP_CONFIG.brand
    },
    meta: [
      { name: 'description', content: () => toValue(meta.description) ?? APP_CONFIG.description },
      {
        name: 'robots',
        content: () => (toValue(meta.noindex) ? 'noindex, follow' : 'index, follow'),
      },
    ],
    link: [{ rel: 'canonical', href: canonical }],
  })
}
