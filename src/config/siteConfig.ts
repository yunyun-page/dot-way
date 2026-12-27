export const SITE_URL = 'https://dotway.yunyun.page';
/** Yunyun hub (parent brand) linked from the corner mark on header-less pages. */
export const YUNYUN_HUB_URL = 'https://yunyun.page';
/** Hub mark for the corner link on header-less pages. */
export const YUNYUN_HUB_LOGO_LIGHT = 'https://yunyun.page/favicon.svg';
export const LOCALES = ['en', 'ko'] as const;
export type Locale = (typeof LOCALES)[number];
