import { loadStudio, saveStudio } from '~/studio/storage'

export default defineNuxtPlugin(app => {
  const { state, ready, storageError } = useStudioCart()
  app.hook('app:mounted', () => {
    try {
      state.value = loadStudio(localStorage)
    } catch {
      storageError.value = 'Saved designs could not be restored on this device.'
    }
    watch(state, value => {
      try {
        saveStudio(localStorage, value)
        storageError.value = ''
      } catch {
        storageError.value = 'Storage unavailable. Changes will be lost when you refresh.'
      }
    }, { deep: true })
    ready.value = true
  })
})
