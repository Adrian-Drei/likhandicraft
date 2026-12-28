<script setup lang="ts">
import { orderConfig, productFor, quote, validation } from '~/data/commerce'
import { shipping, pesos } from '~/data/rates'

useSeoMeta({ title: 'Checkout | Likhandicraft', robots: 'noindex' })
const { ready, cart, subtotal, remove } = useStudioCart()
const pending = ref(false)
const reference = ref('')
const error = ref('')
const requestId = useState('checkout-request', () => '')
// Retain contact fields during in-app edits only. Never write them to design storage.
const customer = useState('checkout-form', () => ({
  name: '', email: '', phone: '', address: '', notes: '', delivery: shipping[0]!.id,
}))
const delivery = computed(() => shipping.find(option => option.id === customer.value.delivery)!)
const total = computed(() => subtotal.value + delivery.value.fee)
const invalid = computed(() => cart.value.some(line => validation(line.config)))
async function submit() {
  if (pending.value || invalid.value || !cart.value.length) return
  pending.value = true
  error.value = ''
  const ids = cart.value.map(line => line.id)
  try {
    requestId.value ||= Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')
    const result = await $fetch('/api/orders', {
      method: 'POST', retry: 0, timeout: 20000,
      body: { requestId: requestId.value, customer: customer.value,
        items: cart.value.map(line => line.config), expectedTotal: total.value },
    })
    if (!result?.id) throw new Error('Missing receipt')
    reference.value = result.id
    ids.forEach(remove)
    requestId.value = ''
    customer.value = { name: '', phone: '', email: '', notes: '', address: '', delivery: shipping[0]!.id }
  } catch (err: any) {
    error.value = err.statusCode === 400 ? 'Check your details and designs. Submit up to 40 designs at once.'
      : err.statusCode === 409 ? 'The price changed. Refresh and review your cart.'
      : 'We couldn’t confirm your order. Your cart is saved. Please retry with the same details.'
  } finally {
    pending.value = false
  }
}
function download() {
  if (!cart.value.length || invalid.value) return
  const { delivery: method, ...contact } = customer.value
  const summary = {
    status: 'Estimate only. No order submitted or payment taken.', currency: 'PHP', contact,
    items: cart.value.map(({ id, config }) => ({
      id, product: productFor(config).name, design: orderConfig(config), estimate: quote(config),
    })),
    subtotal: subtotal.value, delivery: { method, fee: delivery.value.fee }, total: total.value,
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' }))
  link.download = 'likhandicraft-estimate.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
</script>

<template>
  <section class="shell py-8">
    <NuxtLink class="detail-link mb-4" to="/cart/">← Back to cart</NuxtLink>
    <h1 class="text-3xl">Checkout</h1>
    <p v-if="!ready" role="status">Loading cart…</p>
    <div v-else-if="reference" role="status" class="my-6 rounded-xl bg-purple-50 p-6">
      <h2 class="text-2xl">Order received for review</h2>
      <p class="my-3">Reference <strong>{{ reference }}</strong></p>
      <p>Likhandicraft will review your design and estimate. No payment is required.</p>
    </div>
    <p v-else-if="!cart.length">Your cart is empty. <NuxtLink class="detail-link" to="/studio/">Create a design</NuxtLink></p>
    <template v-else>
      <p class="my-4">We’ll review your order first. No payment is due today.</p>
      <form class="grid md:grid-cols-2 gap-10 items-start" :inert="pending" @submit.prevent="submit">
        <div class="space-y-5 min-w-0">
          <h2 class="text-2xl">Delivery details</h2>
          <label>Full name<input v-model.trim="customer.name" autocomplete="name" required pattern=".*\S.*"></label>
          <label>Email<input v-model.trim="customer.email" type="email" autocomplete="email" required></label>
          <label>Phone number<input v-model.trim="customer.phone" type="tel" autocomplete="tel" required pattern=".*[0-9].*"></label>
          <label>Delivery address<textarea v-model="customer.address" rows="3" autocomplete="street-address" required placeholder="Street, barangay, city, province and postal code" /></label>
          <label>Order notes (optional)<textarea v-model="customer.notes" rows="2" /></label>
          <fieldset>
            <legend class="font-bold mb-3">Shipping method</legend>
            <label v-for="option in shipping" :key="option.id" class="flex gap-3 min-h-11 items-center">
              <input v-model="customer.delivery" type="radio" name="delivery" :value="option.id" class="w-5 h-5 accent-purple-800">
              {{ option.name }} · {{ pesos(option.fee) }}
            </label>
          </fieldset>
        </div>
        <div class="min-w-0 bg-[#f7f7f8] rounded-xl p-5">
          <h2 class="text-2xl">Order summary</h2>
          <CartItem v-for="line in cart" :key="line.id" :line="line" />
          <dl class="my-5 space-y-2" aria-live="polite">
            <div class="flex justify-between"><dt>Subtotal</dt><dd>{{ pesos(subtotal) }}</dd></div>
            <div class="flex justify-between"><dt>Shipping</dt><dd>{{ pesos(delivery.fee) }}</dd></div>
            <div class="flex justify-between font-bold text-xl border-t pt-4"><dt>Estimated total</dt><dd>{{ pesos(total) }}</dd></div>
          </dl>
          <p v-if="invalid" role="alert">Please edit the invalid designs in your cart.</p>
          <p v-if="error" role="alert" class="mb-3 text-red-800">{{ error }}</p>
          <button class="button button-primary w-full" :disabled="invalid || pending">{{ pending ? 'Sending…' : 'Submit order for review' }}</button>
          <button type="button" class="detail-link mt-4 text-sm" :disabled="invalid" @click="download">Download order summary</button>
          <p class="sample-note">Includes contact details and designs. Saves locally without submitting.</p>
        </div>
      </form>
    </template>
  </section>
</template>

<style scoped>
label:not(.flex) { display: block; font-weight: 650; }
input:not([type=radio]), textarea, select { display: block; width: 100%; margin-top: .4rem; padding: .65rem; border: 1px solid #d6d6dd; border-radius: .6rem; font-weight: normal; }
input:user-invalid, textarea:user-invalid {border-color:#b42318}
</style>
