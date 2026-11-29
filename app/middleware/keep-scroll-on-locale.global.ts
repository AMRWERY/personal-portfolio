/**
 * While the language is being switched, tell Nuxt's default scroll handling
 * not to jump to the top; useLocale().toggleLocale restores the reader's place.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (useState("keepScrollOnLocale", () => false).value) {
    to.meta.scrollToTop = false;
  }
});
