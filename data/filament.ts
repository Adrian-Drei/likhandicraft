// Approximate screen colors until physical filament swatches are matched.
export const colors = {
  Green: '#319553',
  Yellow: '#ffd43b',
  Clear: '#dcebf1',
  Brown: '#865335',
  Orange: '#f57b21',
  Gray: '#85888e',
  'Dark Blue': '#1e357b',
  'Light Blue': '#91d6e7',
  Pink: '#db537b',
  Silver: '#bfc5ce',
  Red: '#d02932',
  Black: '#19191c',
  White: '#ffffff',
  Purple: '#8846bf',
}

export const filament = Object.entries(colors).map(([name, color]) => ({
  name, color, material: 'PLA', available: true, extra: 0,
}))
export const finishes = filament.filter(f => f.available)

export function swatch(color: string) {
  if (color === colors.Clear)
    return 'repeating-conic-gradient(#fff 0 25%, #c7d2da 0 50%) 0 0 / 12px 12px'
  if (color === colors.Silver)
    return 'linear-gradient(125deg, #929ba6, #f6f8fa 40%, #aab2bc 70%, #d5dae0)'
  return color
}

export const previousColors: Record<string, string> = {
  '#9b6dce': colors.Purple, '#b490e4': colors.Purple,
  '#397c97': colors['Dark Blue'], '#d56783': colors.Pink,
  '#58957c': colors.Green, '#fff8ef': colors.White, '#30293a': colors.Black,
}
