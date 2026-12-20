/** App-wide settings. Change the brand here, not in components. */
export const APP_CONFIG = {
  brand: 'StoreVue',
  description: 'Shop electronics, fashion, home goods and more at great prices.',
  /** Absolute public URL, used for canonical links. Empty means "use the current origin". */
  siteUrl: (import.meta.env.VITE_SITE_URL ?? '').replace(/\/+$/, ''),
} as const
