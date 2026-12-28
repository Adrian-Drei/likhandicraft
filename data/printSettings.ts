export const typefaces = ['Pacifico', 'Lobster Two', 'Elixir Print Brush', 'Goldman Bold 700', 'Chewy', 'Oi', 'Luckiest Guy', 'Anton']
export const capFonts = [...typefaces.slice(0,-1), 'Indie Flower', 'Anton']
export const defaults = {
  styleChoice: 'Luckiest Guy', mode: 'raised', sizeMode: 'font', totalLength: 68,
  sizeInput: 22, edgeGap: 2.2, diam: 4.9, base: '#995acb', ink: '#ffffff', tower: false,
  ckName: 'ANDREA', ckCount: 6, ckType: '1', ckShape: 'mixed', ckProfile: 'standard',
  ckTaperSize: 73, ckPrintStyle: 'embossed', ckLayout: 'line', ckColumns: 1,
  ckBase: '#ef92b7', ckCap: '#ffffff', ckInk: '#d94c85', ckFont: '6', ckSize: 13,
  cw: 150, cf: 8, cs: 3.65, ca: 10, cd: 10, cstyle: 'raised', cink: '#ffffff',
  craised: .8, ct: '', cfont: 'Luckiest Guy', ch: 14, ce: .6, ci: 12.36, co: 16.3, cz: 2.2, cn: 3, cc: '#f58a32',
}
export type Settings = typeof defaults
export type Field = keyof Settings
export const measurements = {
  totalLength: ['Minimum length', 68, 250, .1], sizeInput: ['Font size', 22, 150, 1],
  edgeGap: ['Outer border', 1, 10, .1], diam: ['Ring hole diameter', 3, 8, .1],
  ckCount: ['Number of keys', 1, 24, 1], ckColumns: ['Keys per row', 1, 24, 1],
  ckTaperSize: ['Top width (%)', 70, 100, .1], ckSize: ['Letter size', 4, 24, .5],
  cw: ['Stand width',30,230,1], cf: ['Extension per side',0,40,1],
  cs: ['Slot width',2,6,.05], ca: ['Slot tilt (°)',0,20,1], cd: ['Slot depth',5,13,1],
  craised: ['Raised thickness',.4,3,.2], ch: ['Letter height',2,30,.5], ce: ['Engraving depth',.2,2,.2],
  ci: ['Inner diameter',10,15,.01], co: ['Outer diameter',14,22,.1], cz: ['Thickness',1,5,.1], cn: ['Ring count',0,8,1],
} as const
export type Measurement = keyof typeof measurements
export type NameRow = { name: string, settings: Partial<Settings>, base?: string, cap?: string, ink?: string }
export type Cap = { font?: string, size?: number, cap?: string, ink?: string }
