<script setup lang="ts">
import { studioProducts, studioPath } from '~/data/studio'
import { pesos } from '~/data/rates'

const art = {
  'name-keychain': { src: '/images/script-wood.webp', alt: 'Eliza, Jaime and Kyla in raised script with matching key rings', action: 'Customize keychain' },
  clicker: { src: '/images/initials.webp', alt: 'Blue three-key clicker with initials and a heart beside a purple single key', action: 'Customize clicker' },
}
</script>
<template>
  <div class="collection">
    <article v-for="item in studioProducts" :key="item.id">
      <NuxtLink :to="studioPath(item)" tabindex="-1" aria-hidden="true" class="product-image">
        <img :src="art[item.id].src" :alt="art[item.id].alt" width="480" height="640" loading="lazy" decoding="async">
      </NuxtLink>
      <div class="copy">
        <h3>{{ item.name }}</h3>
        <p>{{ item.description }}</p>
        <div class="buy">
          <span>From <strong>{{ pesos(item.estimate) }}</strong></span>
          <NuxtLink class="button button-primary" :to="studioPath(item)">
            {{ art[item.id].action }} <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>
      </div>
    </article>
  </div>
</template>
<style scoped>
.collection {display:grid;gap:1.6rem}
article {display:flex;flex-direction:column;min-width:0;border-radius:1.25rem;border:1px solid #e8e5ec;background:white}
.product-image {display:block;border-radius:1.2rem 1.2rem 0 0;overflow:hidden}
img {display:block;width:100%;aspect-ratio:1.52;height:auto;object-fit:cover;filter:brightness(1.055)}
img[src$="script-wood.webp"] {object-position:center 43%}
.copy {display:flex;flex-direction:column;flex:1;padding:clamp(1rem,2.2vw,1.8rem)}
h3 {font-size:clamp(1.5rem,2.4vw,2rem);color:#1d1828}
p {margin:.65rem 0 1.45rem;color:#5b5664;line-height:1.55}
.buy {margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:.7rem;flex-wrap:wrap;color:#635e6a}
strong {color:#211a30;font-size:1.4rem;letter-spacing:-.035em}
.button {gap:.85rem;font-size:.95rem;font-weight:650}
.button span {font-size:1.2rem}
@media(min-width:720px){.collection{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:410px),(min-width:720px) and (max-width:820px){.button{width:100%}}
</style>
