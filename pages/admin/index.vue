<script setup lang="ts">
import { statuses, type Order, type Status } from '~/data/orders'
import { productFor } from '~/data/commerce'
import { pesos, shipping } from '~/data/rates'

useSeoMeta({ title: 'Orders | Likhandicraft Admin', robots: 'noindex, nofollow' })
// Do not serialize credentials or customer records into Nuxt state or local storage.
const password = ref('')
const registering = ref(false)
const email = ref('')
const name = ref('')
const confirm = ref('')
const invite = ref('')
onMounted(async () => {
  if (await hasStudioAccess()) await load()
})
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
function switchMode(register: boolean) {
  registering.value = register
  password.value = confirm.value = invite.value = notice.value = error.value = ''
}
async function authenticate() {
  error.value = notice.value = ''
  busy.value = true
  try {
    const credentials = { email: email.value.trim(), password: password.value }
    if (registering.value) {
      if (password.value !== confirm.value) {
        error.value = 'The passwords do not match.'
        return
      }
      await $fetch('/api/admin/register', { method: 'POST', body: {
        ...credentials, name: name.value.trim(), invite: invite.value, password_confirmation: confirm.value,
      } })
      switchMode(false)
      notice.value = 'Account created. Sign in with your new password.'
      return
    }
    await $fetch('/api/admin/login', { method: 'POST', body: credentials })
    password.value = ''
    await load()
  } catch (err: any) {
    const messages: Record<number, string> = {
      400: 'Check your details. Use a personal password of 12–72 bytes, different from the invite code.',
      401: 'Check your email and password.',
      403: 'Check your admin invite code.',
      409: 'This email is already registered. Try signing in.',
      429: 'Too many attempts. Wait a minute and try again.',
    }
    error.value = messages[err.statusCode] || 'Could not reach the admin service. Try again.'
  } finally { busy.value = false }
}
async function logout() {
  password.value = ''
  orders.value = selected.value = undefined
  notice.value = error.value = search.value = ''
  offset.value = 0
  try {
    await $fetch('/api/admin/logout', { method: 'POST', body: {} })
  } catch (err: any) {
    if (err.statusCode !== 401) error.value = 'Signed out locally. Server sign-out could not be confirmed.'
  }
}
async function load(start = 0) {
  busy.value = true
  error.value = notice.value = ''
  password.value = ''
  try {
    const list = await $fetch<Order[]>('/api/admin/orders', {
      query: { offset: start }, retry: 0,
    })
    orders.value = list
    offset.value = start
    selected.value = list.find(o => o.id === selected.value?.id) ?? list[0]
    search.value = ''
  } catch (err: any) {
    await logout()
    error.value = err.statusCode === 401 ? 'Session expired. Sign in again.' : 'Could not load orders. Check server storage.'
  } finally { busy.value = false }
}
async function changeStatus(order: Order, event: Event) {
  const input = event.target as HTMLSelectElement
  const status = input.value as Status
  busy.value = true
  error.value = notice.value = ''
  try {
    await $fetch('/api/admin/orders', { method: 'PATCH',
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
    <div v-if="orders" class="flex gap-4 items-center flex-wrap mb-5">
      <h1 class="text-3xl mr-auto">Orders</h1>
      <template v-if="orders">
        <NuxtLink class="button button-primary" to="/studio/">Studio</NuxtLink>
        <button class="button button-outline" :disabled="busy" @click="load(offset)">Refresh</button>
        <button class="underline" :disabled="busy" @click="logout">Sign out</button>
      </template>
    </div>
    <p v-if="orders && error" role="alert" class="text-red-800 mb-3">{{ error }}</p>
    <form v-if="!orders" class="max-w-md mx-auto space-y-5 border rounded-2xl p-6 sm:p-8 shadow-sm" @submit.prevent="authenticate">
      <h1 class="text-3xl">Likhandicraft Admin</h1>
      <div class="grid grid-cols-2 gap-1 rounded-xl bg-purple-50 p-1">
        <button v-for="(label, i) in ['Sign in', 'Register']" :key="label" type="button"
          class="rounded-lg p-2 font-semibold" :class="{ 'bg-white text-purple-800 shadow-sm': registering === !!i }"
          :disabled="busy" :aria-pressed="registering === !!i" @click="switchMode(!!i)">{{ label }}</button>
      </div>
      <p v-if="notice" role="status" class="text-green-800">{{ notice }}</p>
      <p v-if="error" role="alert" class="text-red-800">{{ error }}</p>
      <label v-if="registering">Full name<input v-model="name" autocomplete="name" maxlength="120" required></label>
      <label>Email<input v-model="email" type="email" autocomplete="username" maxlength="254" required></label>
      <label>Password<input v-model="password" type="password" :autocomplete="registering ? 'new-password' : 'current-password'" minlength="12" maxlength="72" required></label>
      <template v-if="registering">
        <p class="text-sm">Use at least 12 characters for your personal password.</p>
        <label>Confirm password<input v-model="confirm" type="password" autocomplete="new-password" required></label>
        <label>Admin invite code<input v-model="invite" type="password" autocomplete="off" required></label>
      </template>
      <button class="button button-primary w-full" :disabled="busy">{{ busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in' }}</button>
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
