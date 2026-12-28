<script setup lang="ts">
const quantity = defineModel<number>({required:true})
</script>
<template>
  <div class="counter">
    <button type="button" aria-label="Decrease quantity" :disabled="quantity<=1" @click="quantity--">−</button>
    <input type="number" min="1" max="99" required inputmode="numeric" aria-label="Quantity" v-model.number="quantity" @change="($event.target as HTMLInputElement).value=String(quantity)">
    <button type="button" aria-label="Increase quantity" :disabled="quantity>=99" @click="quantity=Number(quantity)+1">+</button>
  </div>
</template>
<style scoped>
.counter {display:inline-flex;align-items:center;border:1px solid #d6d6dd;border-radius:10px;background:white}
.counter>* {height:44px;width:44px;text-align:center}
button {font-size:20px}
button:disabled {opacity:.35}
input {appearance:textfield}
input::-webkit-inner-spin-button,input::-webkit-outer-spin-button {appearance:none}
</style>
