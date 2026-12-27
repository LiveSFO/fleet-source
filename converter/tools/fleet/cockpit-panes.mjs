// The flight deck's panes of our own kit's aircraft, as outlines on its fuselage texture. By themselves, apart from the painting in cockpit.mjs: a livery's
// drawing that asks where they are goes into the source release with what it imports (converter-files.mjs), and cockpit.mjs reads the site's shared/geo.js.
import { fusOf, kit, typeOf } from './trace/kitgeo.mjs';

export function cockpitPolygons(key) {
  const type = typeOf(key);
  if (!type) throw new Error(`Unknown kit model: ${key}`);
  return kit().geom.panes(type, fusOf(key)).filter(p => !p.mask)
    .map(pane => pane.sa.map(([station, angle]) => [station / type.L, 1 - angle / (2 * Math.PI)]));
}
