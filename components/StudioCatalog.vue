<script setup lang="ts">
import { studioProducts, studioPath, sampleImage } from '~/data/studio'
</script>

<template>
    <div class="grid sm:grid-cols-2 gap-6">
      <article v-for="item in studioProducts" :key="item.id" class="product-card">
        <img :src="sampleImage(item).src" :alt="sampleImage(item).alt">
        <div class="p-5">
          <h2 class="text-2xl">{{ item.name }}</h2>
          <p class="my-3">{{ item.description }}</p>
          <div class="flex flex-wrap gap-3 items-center justify-between">
            <strong>From ₱{{ item.estimate }}</strong>
            <NuxtLink class="button button-primary" :to="studioPath(item)" :aria-label="'Customize ' + item.name">Customize</NuxtLink>
          </div>
        </div>
      </article>
    </div>
</template>
