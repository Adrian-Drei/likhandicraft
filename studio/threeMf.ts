import { strToU8, zipSync } from 'fflate'
import type { PrintObject, Part } from './print'

const header = '<?xml version="1.0" encoding="UTF-8"?>'
const identity = '1 0 0 0 1 0 0 0 1'
const metadata = (key: string, value: string | number) => `<metadata key="${key}" value="${value}"/>`

function meshXml({ solid, name }: Part, id: number) {
  if (solid.status() !== 'NoError' || !(solid.volume() > 0)) throw new Error('Invalid solid: ' + name)
  const { vertProperties: v, triVerts: t, numProp } = solid.getMesh()
  let vertices = ''
  let triangles = ''
  for (let i = 0; i < v.length; i += numProp) {
    vertices += `<vertex x="${v[i]}" y="${v[i+1]}" z="${v[i+2]}"/>`
  }
  for (let i = 0; i < t.length; i += 3) {
    triangles += `<triangle v1="${t[i]}" v2="${t[i+1]}" v3="${t[i+2]}"/>`
  }
  return `<object id="${id}" type="model" name="${name}"><mesh><vertices>${vertices}</vertices><triangles>${triangles}</triangles></mesh></object>`
}

// 3MF Core multipart objects with Bambu Studio volume settings. No printer commands.
export function packageProject(objects: PrintObject[], keychain: boolean) {
  const palette = [...new Set(objects.flatMap(o => o.parts.map(p => p.color)))]
  const resources: string[] = []
  const build: string[] = []
  const settings: string[] = []
  const instances: string[] = []
  let id = 1
  for (const object of objects) {
    const parts: string[] = []
    const components: string[] = []
    for (const part of object.parts) {
      const { min, max } = part.solid.boundingBox()
      if (min[0]+object.x < 0 || min[1]+object.y < 0 || min[2] < -.001 ||
          max[0]+object.x > 256 || max[1]+object.y > 256 || max[2] > 256)
        throw new Error('Part outside the print bed')
      const slot = palette.indexOf(part.color) + 1
      resources.push(meshXml(part, id))
      components.push(`<component objectid="${id}" transform="${identity} 0 0 0"/>`)
      parts.push(`<part id="${id}" subtype="normal_part">${metadata('name', part.name)}
        ${metadata('extruder', slot)}${metadata('ironing_type', part.iron ? 'top' : 'no ironing')}
        ${metadata('matrix', '1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1')}</part>`)
      id++
    }
    resources.push(`<object id="${id}" type="model" name="${object.name}"><components>${components.join('')}</components></object>`)
    build.push(`<item objectid="${id}" transform="${identity} ${object.x} ${object.y} 0" printable="1"/>`)
    settings.push(`<object id="${id}">${metadata('name', object.name)}${metadata('extruder', palette.indexOf(object.parts[0]!.color)+1)}
      ${metadata('wall_generator', 'arachne')}${parts.join('')}</object>`)
    instances.push(`<model_instance>${metadata('object_id', id)}${metadata('instance_id', 0)}${metadata('identify_id', id)}</model_instance>`)
    id++
  }
  const project = {
    from: 'project', name: 'project_settings', version: '02.05.00.00',
    printer_model: 'Bambu Lab P2S', printer_variant: '0.4', printer_settings_id: 'Bambu Lab P2S 0.4 nozzle',
    print_compatible_printers: ['Bambu Lab P2S 0.4 nozzle'],
    different_settings_to_system: [
      'wall_generator;wall_loops;ironing_type;top_shell_layers;bottom_shell_layers;sparse_infill_density',
      ...palette.map(() => ''), '',
    ],
    printer_extruder_id: ['1'], print_extruder_id: ['1'], master_extruder_id: '1',
    extruder_type: ['Direct Drive'], nozzle_type: ['hardened_steel'], nozzle_volume_type: ['Standard'],
    default_nozzle_volume_type: ['Standard'], extruder_variant_list: ['Direct Drive Standard'],
    print_extruder_variant: ['Direct Drive Standard'], printer_extruder_variant: ['Direct Drive Standard'],
    physical_extruder_map: ['0'], extruder_offset: ['0x0'], single_extruder_multi_material: '1',
    filament_extruder_variant: palette.map(() => 'Direct Drive Standard'),
    filament_printable: palette.map(() => '1'), filament_diameter_map: palette.map(() => '0.4'),
    filament_vendor: palette.map(() => 'Bambu Lab'), filament_density: palette.map(() => '1.26'),
    filament_ids: palette.map(() => 'GFA00'), filament_map: palette.map(() => '1'),
    filament_map_mode: 'Auto For Flush', flush_multiplier: '1', enable_prime_tower: palette.length > 1 ? '1' : '0',
    flush_volumes_vector: palette.flatMap(() => ['140', '140']),
    flush_volumes_matrix: palette.flatMap((_, i) => palette.map((_, j) => i === j ? '0' : '500')),
    print_settings_id: '0.20mm Standard @BBL P2S', nozzle_diameter: ['0.4'],
    printable_area: ['0x0', '256x0', '256x256', '0x256'], printable_height: '256',
    filament_settings_id: palette.map(() => 'Bambu PLA Basic @BBL P2S'),
    filament_type: palette.map(() => 'PLA'), filament_colour: palette.map(hex => hex.toUpperCase()),
    filament_diameter: palette.map(() => '1.75'),
    wall_generator: 'arachne', layer_height: '0.2', initial_layer_print_height: '0.2',
    ironing_type: keychain ? 'topmost' : 'no ironing', wall_loops: '3',
    top_shell_layers: '5', bottom_shell_layers: '4', sparse_infill_density: '15%',
  }
  const file = (s: string) => strToU8(header + s)
  return zipSync({
    '[Content_Types].xml': file(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>
      <Default Extension="config" ContentType="application/octet-stream"/></Types>`),
    '_rels/.rels': file(`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`),
    '3D/3dmodel.model': file(`<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021">
      <metadata name="Application">BambuStudio-02.05.00.00</metadata>
      <metadata name="BambuStudio:3mfVersion">1</metadata>
      <metadata name="Designer">Likhandicraft Studio</metadata>
      <resources>${resources.join('')}</resources><build>${build.join('')}</build></model>`),
    'Metadata/model_settings.config': file(`<config>${settings.join('')}<plate>${metadata('plater_id',1)}${metadata('locked','false')}${instances.join('')}</plate></config>`),
    'Metadata/project_settings.config': strToU8(JSON.stringify(project, null, 2)),
  })
}
