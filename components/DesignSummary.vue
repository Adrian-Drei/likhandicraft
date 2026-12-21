<script setup lang="ts">
import { activeKeys, colorName, fontName } from '~/data/commerce'
import { motifs } from '~/data/clicker'
import { swatch } from '~/data/filament'
import type { PreviewConfig } from '~/data/studio'

defineProps<{ config: PreviewConfig }>()
const motif = (id: string) => motifs.find(m => m.id === id)!
</script>

<template>
  <div class="space-y-2 text-sm break-words">
    <template v-if="config.design">
      <p class="font-bold text-lg">{{ config.design.text }}</p>
      <p>{{ fontName(config.design.font) }} · {{ colorName(config.design.ink) }} lettering · {{ colorName(config.color) }} backing</p>
      <p>{{ config.design.attachment }} · Up to {{ config.targetLength }} mm</p>
    </template>
    <template v-else-if="config.board">
      <p class="font-semibold">{{ config.board.rows }} × {{ config.board.columns }} · {{ colorName(config.color) }} housing · {{ config.board.loop ? 'With keyring loop' : 'No loop' }}</p>
      <ol class="divide-y">
        <li v-for="(key, i) in activeKeys(config)" :key="key.id" class="flex items-center gap-3 py-2">
          <span class="rounded-lg border w-8 h-8 shrink-0 grid place-items-center" :style="{ background: swatch(key.color) }">
            <svg v-if="key.mode === 'Design'" viewBox="0 0 24 24" width="22" aria-hidden="true">
              <path :d="motif(key.motif).primary" :fill="key.ink" />
              <path :d="motif(key.motif).accent" :fill="key.accent" />
            </svg>
            <span v-if="key.mode === 'Text'" class="text-xs font-bold" :style="{color: key.ink}">{{ key.text }}</span>
          </span>
          <span>
            <strong>Key {{ i + 1 }}</strong> · {{ colorName(key.color) }} ·
            <template v-if="key.mode === 'Text'">“{{ key.text }}” · {{ fontName(key.font) }} · {{ colorName(key.ink) }}</template>
            <template v-else-if="key.mode === 'Design'">{{ motif(key.motif).name }} · {{ colorName(key.ink) }}<template v-if="motif(key.motif).accent"> + {{ colorName(key.accent) }}</template></template>
            <template v-else>Blank</template>
          </span>
        </li>
      </ol>
    </template>
  </div>
</template>
