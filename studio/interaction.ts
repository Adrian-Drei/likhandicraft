import type { Group, Object3D } from 'three'

export const separation = 17
export function clickerMotion(group: Group) {
  const parts: { node:Object3D, index:number, rest:number, isSwitch:boolean }[] = []
  group.traverse(node=>{
    const isSwitch = node.name === 'Switch'
    const index = node.userData.keyIndex ?? node.userData.selection
    if (isSwitch || typeof index === 'number') parts.push({ node, index, rest:node.position.y, isSwitch })
  })
  const pressed = new Map<number,number>()
  function position(exploded:boolean, now:number) {
    for (const [index,time] of pressed) if (now-time >= 165 || exploded) pressed.delete(index)
    for (const {node,index,rest,isSwitch} of parts) {
      if (isSwitch) node.visible = exploded
      const start = pressed.get(index)
      const age = start === undefined ? 0 : Math.max(0, now-start)
      const travel = age < 48 ? Math.sin(age/48*Math.PI/2) : Math.cos((age-48)/117*Math.PI/2)**2
      node.position.y = rest + (exploded ? separation*(isSwitch?1:2) : -2.2*travel)
    }
    return pressed.size > 0
  }
  return {
    press(index:number,now:number) { pressed.set(index,now) },
    position,
    get active() {return pressed.size>0},
  }
}

// Short filtered noise burst, created only after a user opts into sound.
export function clickSound(context: AudioContext) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate*.038),context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i=0; i<samples.length; i++) {
    const t = i/context.sampleRate
    const envelope = Math.exp(-t*280) + (t>.013 ? .42*Math.exp(-(t-.013)*220) : 0)
    samples[i]=(Math.random()*2-1)*envelope*.18
  }
  const source=context.createBufferSource()
  const filter=context.createBiquadFilter()
  filter.frequency.value=3900
  source.buffer=buffer
  source.connect(filter).connect(context.destination)
  source.onended=()=>{source.disconnect();filter.disconnect()}
  source.start()
}
