import { emptyState, commitDraft } from '~/studio/storage'
import { quote, quantity } from '~/data/commerce'

export function useStudioCart() {
  const state = useState('studio-state', emptyState)
  const ready = useState('studio-ready', () => false)
  const storageError = useState('studio-storage-error', () => '')
  const cart = computed(() => state.value.cart)
  const count = computed(() => cart.value.reduce((sum, line) => sum + quantity(line.config), 0))
  const subtotal = computed(() => cart.value.reduce((sum, line) => sum + quote(line.config).subtotal, 0))
  function remove(id: string) {
    state.value.cart = cart.value.filter(line => line.id !== id)
    delete state.value.drafts[id]
  }
  function commit(id: string, snapshot: string) {
    return commitDraft(state.value, id, snapshot)
  }
  return { state, ready, cart, count, subtotal, storageError, remove, commit }
}
