<script setup lang="ts">
import type { InquiryType } from '~/data/products'

const props = defineProps<{ type: InquiryType; product?: string; outline?: boolean }>()
const inquiry = useInquiry(props.type, props.product)
const buttonClass = props.outline ? 'button button-outline' : 'button button-primary'
</script>

<template>
  <div class="inquiry-action">
    <a v-if="inquiry.href" :href="inquiry.href" :class="buttonClass">{{ inquiry.label }}</a>
    <template v-else>
      <button type="button" disabled :class="buttonClass">{{ inquiry.label }}</button>
      <p class="inquiry-status">Inquiries are currently unavailable.</p>
    </template>
  </div>
</template>
