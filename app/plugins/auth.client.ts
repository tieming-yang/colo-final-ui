export default defineNuxtPlugin(async () => {
  const { restoreFromCookie } = useAuth()
  await restoreFromCookie()
})
