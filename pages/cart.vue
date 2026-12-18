<script setup lang="ts">
import { pesos } from '~/data/rates'
useSeoMeta({ title: 'Cart | Likhandicraft', robots: 'noindex' })
const { cart, ready, subtotal } = useStudioCart()
</script>

<template>
  <section class="shell py-10 max-w-3xl">
    <h1 class="text-3xl">Your cart</h1>
    <p v-if="!ready" role="status">Loading cart…</p>
    <template v-else-if="cart.length">
      <CartItem v-for="line in cart" :key="line.id" :line="line" editable />
      <p class="text-right mt-5 text-xl font-bold">Estimated subtotal {{ pesos(subtotal) }}</p>
      <p class="sample-note text-right">Sample prices before shipping</p>
    </template>
    <p v-else class="py-5">Your cart is empty.</p>
    <div class="mt-5 flex flex-wrap justify-between gap-3">
      <NuxtLink class="button button-outline" to="/studio/">Create another design</NuxtLink>
      <NuxtLink v-if="cart.length" class="button button-primary" to="/checkout/">Checkout</NuxtLink>
    </div>
  </section>
</template>
