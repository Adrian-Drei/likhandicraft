<script setup lang="ts">
import { siteName, siteUrl } from '~/data/site'
import { studioPath, studioProducts } from '~/data/studio'
import { lengthRange, maxCharacters } from '~/data/keychain'
import { layouts } from '~/data/clicker'
import { shipping, pesos } from '~/data/rates'

const contact = useInquiry()
const steps = [
  ['Choose your piece', 'Start with a name keychain or pick a layout for your clicker.'],
  ['Make it yours in 3D', 'Try different colors, fonts and keycaps. Rotate the model and zoom in to check the details.'],
  ['Review your order', 'Check your design and estimate, then send your order for review. No payment is due at checkout.'],
]
const gallery = [
  { file: 'rings', alt: 'Pink and black split rings with three script names on a wood table', label: 'Name keychains', to: studioPath(studioProducts[0]) },
  { file: 'paw-pair', alt: 'Two paw prints with contrasting pink, white and black pads', label: 'Paw prints' },
  { file: 'desk-calendar', alt: 'Black perpetual calendar with yellow date markers and matching stand', label: 'Desk calendar', to: '/studio/print/?product=calendar' },
  { file: 'clicker-set', alt: 'Letter, heart and paw designs with matching ball chains', label: 'Clicker collection', to: studioPath(studioProducts[1]) },
]
const faq = [
  ['How do I check the size of my keychain?', 'Choose a target length of ' + lengthRange.min + '–' + lengthRange.max + ' mm, including the loop. The preview shows the modeled size. Turn on Hand for scale to compare it with a 17 cm hand. Short names may finish smaller.'],
  ['What can I personalize?', 'Use up to ' + maxCharacters + ' characters on a name keychain and choose the font, backing, lettering color and attachment. For a clicker, choose from ' + layouts.length + ' layouts and give each key its own color, text or design.'],
  ['Can I change a design after adding it to my cart?', 'Yes. Select Edit in your cart, make your changes and review the updated design before checking out.'],
  ['How much does delivery cost?', shipping.map(method => method.name + ' costs ' + pesos(method.fee)).join('. ') + '. Choose your delivery option at checkout.'],
  ['When do I pay?', 'No payment is collected at checkout. Submit your design and delivery details so we can review your order and price estimate.'],
]

useStoreSeo({
  title: 'Personalized 3D Printed Keychains & Mechanical Clickers | ' + siteName,
  description: 'Design your own 3D printed name keychain or mechanical clicker. Choose fonts, colors and key layouts, preview your design in 3D and get a price estimate.',
  path: '/',
  image: {src:'/images/name-trio.webp', width:480, height:853, alt:'Eliza, Jaime and Kyla personalized keychains'},
  structuredData: [
    { '@type': 'WebSite', '@id': siteUrl + '/#website', name: siteName, url: siteUrl + '/', inLanguage: 'en-PH', publisher: { '@id': siteUrl + '/#organization' } },
    { '@type': 'Organization', '@id': siteUrl + '/#organization', name: siteName, url: siteUrl + '/', logo: siteUrl + '/likhandicraft-logo.png' },
    { '@type':'ItemList', name:'Personalized 3D prints', itemListElement:studioProducts.map((item,i)=>({
      '@type':'ListItem',position:i+1,name:item.name,url:siteUrl+studioPath(item),
    })) },
    { '@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}})) },
  ],
})
</script>

<template>
  <div class="home shell">
    <section class="lead" aria-labelledby="intro">
      <div>
        <h1 id="intro">Made by us. <span>Designed by you.</span></h1>
        <p>Design a name keychain or mechanical clicker in 3D. Try colors, change the lettering and rotate your design before we print it.</p>
        <div class="links">
          <a href="#shop" class="button button-primary">Start designing <span aria-hidden="true">→</span></a>
          <a href="#how-it-works" class="more">How it works <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <HomePreview />
    </section>

    <section id="shop" aria-labelledby="products">
      <div class="heading">
        <h2 id="products">Choose your product</h2>
        <p>Starting prices are estimates.</p>
      </div>
      <StudioCatalog />
    </section>

    <section id="how-it-works" class="block-space" aria-labelledby="steps">
      <h2 id="steps">How it works</h2>
      <ol>
        <li v-for="([title,copy],i) in steps" :key="title">
          <span aria-hidden="true">0{{ i+1 }}</span>
          <h3>{{ title }}</h3>
          <p>{{ copy }}</p>
        </li>
      </ol>
    </section>

    <section id="gallery" class="block-space" aria-labelledby="ideas">
      <div class="heading"><h2 id="ideas">From our studio</h2><p>Photos of finished prints</p></div>
      <div class="gallery">
        <component v-for="image in gallery" :key="image.file" :is="image.to ? 'a' : 'figure'" :href="image.to">
          <img :src="'/images/'+image.file+'.webp'" width="480" :height="image.file==='desk-calendar'?853:640" :alt="image.alt" loading="lazy" decoding="async">
          <span>{{ image.label }} <span v-if="image.to" aria-hidden="true">↗</span></span>
        </component>
      </div>
    </section>

    <section id="bulk" class="block-space bulk" aria-labelledby="groups">
      <img src="/images/gift-cards.webp" alt="Three personalized keychains on individual Christmas gift cards" width="480" height="853" loading="lazy" decoding="async">
      <div>
        <h2 id="groups">Bulk orders</h2>
        <p>Making gifts for a team, class or event? Set the quantity for matching pieces, or preview a whole list of names in the keychain studio.</p>
        <p>For different names, add each design to your cart separately. Include any group instructions in your checkout notes.</p>
        <div class="links">
          <NuxtLink class="button button-primary" to="/studio/name-keychain/?print=1">Preview names <span aria-hidden="true">→</span></NuxtLink>
          <a v-if="contact.href" :href="contact.href" class="more">{{ contact.contactLabel }}</a>
          <NuxtLink v-else class="more" to="/studio/name-keychain/">Design keychains →</NuxtLink>
        </div>
      </div>
    </section>

    <section id="faq" class="block-space faq" aria-labelledby="questions">
      <h2 id="questions">Frequently asked questions</h2>
      <div>
        <details v-for="[question,answer] in faq" :key="question">
          <summary>{{ question }}</summary>
          <p>{{ answer }}</p>
        </details>
      </div>
    </section>

    <section class="finish block-space">
      <h2>What will you design?</h2>
      <NuxtLink to="/studio/" class="button button-primary">Open the 3D studio <span aria-hidden="true">→</span></NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.home {color:#201a2b;--purple:#6126bf;--body:#5b5664;padding-bottom:clamp(3rem,6vw,5.5rem)}
.home section {scroll-margin-top:2rem}
.lead {display:grid;align-items:center;gap:2rem;padding:2.6rem 0 3.5rem}
h1 {font-size:clamp(2.25rem,10.9vw,4.9rem);line-height:1.01;font-weight:760;letter-spacing:-.062em}
h1 span {display:block;color:var(--purple)}
p {line-height:1.62;color:var(--body)}
.lead p,.bulk p {margin-top:1.2rem;font-size:clamp(1rem,1.45vw,1.16rem);max-width:29rem;text-wrap:pretty}
.links,.heading,.finish {display:flex;gap:.85rem 1.5rem;align-items:center;flex-wrap:wrap}
.links {margin-top:1.7rem}
.button,.more {min-height:3.15rem;gap:.7rem;display:inline-flex;align-items:center;font-size:1rem;font-weight:650}
.button {padding-inline:1.4rem}
.links span,.finish span {font-size:1.3rem;font-weight:400}
.more:hover {color:var(--purple);text-decoration:underline;text-underline-offset:5px}
.heading {justify-content:space-between;gap:.55rem;margin-bottom:1.6rem}
.heading p {font-size:.94rem}
h2 {font-size:clamp(2rem,3.6vw,3rem);letter-spacing:-.047em;text-wrap:balance}
h3 {font-size:1.5rem;line-height:1.2;margin-bottom:.5rem}
.block-space {margin-top:clamp(4rem,8vw,7rem)}
ol,.gallery,.faq,.bulk {display:grid;gap:1.5rem}
ol {margin-top:2rem}
li {border-top:1px solid #dcd6e6;padding-top:1.2rem}
li span {display:block;color:var(--purple);font:700 1.1rem 'Bricolage Grotesque Variable',system-ui;margin-bottom:1rem}
.gallery {grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(.6rem,1.6vw,1.4rem)}
.gallery img,.bulk img {width:100%;height:auto;border-radius:1rem}
.gallery img {aspect-ratio:3/4;object-fit:cover;background:#f5f3f6}
.gallery img[src$="desk-calendar.webp"] {object-position:50% 70%}
.gallery a,.gallery figure {border-radius:1rem;font-weight:600}
.gallery a>span,.gallery figure>span {display:flex;justify-content:space-between;padding:.7rem .25rem}
.gallery span span {color:var(--purple)}
.bulk img {aspect-ratio:1.12;object-fit:cover;object-position:center 66%}
.gallery a:hover {outline:2px solid var(--purple);outline-offset:3px}
.bulk {align-items:center}
.bulk p {font-size:1.05rem}
.faq h2 {max-width:10em}
details {border-bottom:1px solid #e1dce7}
details:first-child {border-top:1px solid #e1dce7}
summary {cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;padding:1.3rem 0;font-weight:620;font-size:1.065rem;gap:1.5rem}
summary::-webkit-details-marker {display:none}
summary::after {content:'+';line-height:1;color:var(--purple);font-size:1.5rem;font-weight:400}
details[open] summary::after {content:'−'}
details p {padding:0 1.5rem 1.4rem 0}
.finish {border-radius:1.5rem;justify-content:space-between;padding:clamp(1.6rem,5vw,4rem);background:#f5f0fc;gap:1.8rem}
@media(max-width:400px){
  .links {column-gap:1rem}
  .links .button,.links .more {font-size:.92rem;gap:.35rem}
  .links .button {padding-inline:1rem}
}
@media(min-width:720px){
  ol {grid-template-columns:repeat(3,1fr);gap:3vw}
  .gallery {grid-template-columns:repeat(4,minmax(0,1fr))}
  .bulk {grid-template-columns:1fr 1fr;gap:6vw}
  .faq {grid-template-columns:2fr 3fr}
}
@media(min-width:801px){
  .lead {grid-template-columns:1fr 1.05fr;gap:4%;padding:clamp(2rem,3.6vw,3.5rem) 0 clamp(4rem,6vw,5.5rem)}
  h1 {font-size:clamp(2.7rem,5.55vw,4.5rem)}
  .lead p {margin-top:1.6rem}
  .lead .links {margin-top:2rem}
}
</style>
