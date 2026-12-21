<script setup lang="ts">
import { statuses, type Order, type Status } from '~/data/orders'
import { productFor } from '~/data/commerce'
import { pesos, shipping } from '~/data/rates'

useSeoMeta({ title: 'Orders | Likhandicraft Admin', robots: 'noindex, nofollow' })
// Do not serialize credentials or customer records into Nuxt state or local storage.
const password = ref('')
let token = ''
const orders = ref<Order[]>()
const selected = ref<Order>()
const error = ref('')
const notice = ref('')
const busy = ref(false)
const offset = ref(0)
const search = ref('')
const filtered = computed(() => orders.value?.filter(order =>
  (order.id + ' ' + order.customer.name + ' ' + order.status).toLowerCase().includes(search.value.trim().toLowerCase())))
const date = (iso: string) => new Date(iso).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
function logout() {
  token = ''
  password.value = ''
  orders.value = selected.value = undefined
  notice.value = error.value = search.value = ''
  offset.value = 0
}
async function load(start = 0) {
  busy.value = true
  error.value = notice.value = ''
  token ||= password.value
  password.value = ''
  try {
    const list = await $fetch<Order[]>('/api/admin/orders', {
      headers: { Authorization: 'Bearer ' + token }, query: { offset: start }, retry: 0,
    })
    orders.value = list
    offset.value = start
    selected.value = list.find(o => o.id === selected.value?.id) ?? list[0]
    search.value = ''
  } catch (err: any) {
    logout()
    error.value = err.statusCode === 401 ? 'Check your admin password.' : 'Could not load orders. Check server storage.'
  } finally { busy.value = false }
}
async function changeStatus(order: Order, event: Event) {
  const input = event.target as HTMLSelectElement
  const status = input.value as Status
  busy.value = true
  error.value = notice.value = ''
  try {
    await $fetch('/api/admin/orders', { method: 'PATCH', headers: { Authorization: 'Bearer ' + token },
      body: { id: order.id, status } })
    order.status = status
    notice.value = 'Status updated.'
  } catch {
    input.value = order.status
    error.value = 'Status could not be updated. Refresh and try again.'
  } finally { busy.value = false }
}
async function download(order: Order, index: number) {
  const item = order.items[index]!
  busy.value = true
  error.value = ''
  notice.value = 'Preparing print project…'
  try {
    const { exportProject } = await import('~/studio/exportProject')
    const thin = await exportProject(item.config, order.id + '-' + (index + 1) + '-' + item.config.product)
    notice.value = thin ? 'Thin lettering detected. Review strokes before printing.' : 'Project prepared. Check the sliced preview before printing.'
  } catch {
    notice.value = ''
    error.value = 'Could not create a valid 3MF for this item. Check the design before production.'
  } finally { busy.value = false }
}
</script>

<template>
  <section class="shell py-8">
    <div class="flex gap-4 items-center flex-wrap mb-5">
      <h1 class="text-3xl mr-auto">Orders</h1>
      <template v-if="orders">
        <button class="button button-outline" :disabled="busy" @click="load(offset)">Refresh</button>
        <button class="underline" :disabled="busy" @click="logout">Sign out</button>
      </template>
    </div>
    <p v-if="error" role="alert" class="text-red-800 mb-3">{{ error }}</p>
    <form v-if="!orders" class="max-w-sm space-y-4" @submit.prevent="load()">
      <label>Admin password<input v-model="password" type="password" autocomplete="current-password" required></label>
      <button class="button button-primary" :disabled="busy">Sign in</button>
    </form>
    <div v-else class="grid md:grid-cols-[minmax(16rem,1fr)_2fr] gap-8">
      <aside>
        <input v-model="search" type="search" aria-label="Filter this page" placeholder="Filter by name, reference or status">
        <p v-if="!filtered?.length" class="my-4">{{ search ? 'No matching orders.' : 'No orders on this page.' }}</p>
        <button v-for="o in filtered" :key="o.id" :disabled="busy" :aria-pressed="selected?.id === o.id"
          class="block w-full text-left p-3 my-2 rounded-lg border break-words"
          :class="{ 'bg-purple-50 border-purple-600': selected?.id === o.id }"
          @click="selected = o; notice = error = ''">
          <strong>{{ o.customer.name }}</strong> · {{ pesos(o.total) }}
          <span class="block text-sm">{{ o.status }} · {{ date(o.created) }}</span>
          <small>{{ o.id }}</small>
        </button>
        <div class="flex gap-4">
          <button v-if="offset" :disabled="busy" class="detail-link" @click="load(offset - 20)">Previous</button>
          <button v-if="orders.length === 20" :disabled="busy" class="detail-link" @click="load(offset + 20)">Next</button>
        </div>
      </aside>
      <article v-if="selected && filtered?.includes(selected)" class="min-w-0 break-words">
        <h2 class="text-2xl">{{ selected.customer.name }}</h2>
        <p class="my-2">{{ selected.id }} · {{ date(selected.created) }}</p>
        <label>Order status
          <select :value="selected.status" :disabled="busy" @change="changeStatus(selected, $event)">
            <option v-for="status in statuses" :key="status">{{ status }}</option>
          </select>
        </label>
        <p class="mt-4">{{ selected.customer.email }} · {{ selected.customer.phone }}</p>
        <p class="whitespace-pre-wrap">{{ selected.customer.address }}</p>
        <p v-if="selected.customer.notes" class="mt-3 whitespace-pre-wrap">Notes · {{ selected.customer.notes }}</p>
        <p class="mt-4 text-sm">Bambu P2S · 0.4 mm nozzle · 0.20 mm layers · PLA. Each 3MF contains one unit. Check filament assignments and slice before printing.</p>
        <p role="status" class="text-purple-800">{{ notice }}</p>
        <section v-for="(item, index) in selected.items" :key="index" class="border-t py-5 mt-4">
          <h3 class="text-xl mb-3">{{ item.price.count }} × {{ productFor(item.config).name }} · {{ pesos(item.price.subtotal) }}</h3>
          <DesignSummary :config="item.config" />
          <p class="sample-note">{{ item.config.design ? 'Arachne walls · Top surface ironing on raised text only' : 'Prototype · Test switch and stem fit and check supports before production.' }}</p>
          <button class="button button-primary mt-3" :disabled="busy" @click="download(selected, index)">Download 3MF</button>
        </section>
        <p>{{ shipping.find(s => s.id === selected?.customer.delivery)?.name }} · {{ pesos(selected.shipping) }}</p>
        <strong>Estimated total {{ pesos(selected.total) }} · No payment collected</strong>
      </article>
    </div>
  </section>
</template>

<style scoped>
input, select { display: block; width: 100%; margin-block: .4rem; padding: .65rem; border: 1px solid #c7bcd2; border-radius: .6rem; background: white; }
</style>
