# Onyx diagram framework

This module is designed for additional interactive technical diagrams, not only the atmospheric atlas.

## Shared canonical assets
- `registry.json`: versioned named palette, material roles and original parametric 3D meshes. Add new colors here using descriptive keys; materials reference these keys. Add reusable models under `models`, with 3D vertices, indexed faces referencing named materials, and optional wire edges. Never copy a mesh into each scene.
- The registry links to the existing chemistry catalog for the shared accent/bond/background colors. Individual element colors and measured molecular geometries remain canonical in that catalog, not copied into the diagram registry.
- Website interface tokens and reusable controls remain in `assets/site.css` and `assets/ui.js`; see `assets/UI_COMPONENTS.md`. All new selectors, checkboxes and buttons use OnyxUI.
- `atmosphere.json`: scene-specific normalized depth bands, independent overlay definitions, illustrative operating scenarios, 3D object placements, references to named models, object metadata, and qualitative environmental readings.

## Renderer and scene separation
- `engine.js` exposes `window.OnyxDiagram`: async `loadScene(url)`, `Diagram` scene lifecycle, animated `setLayer(id, boolean)`, orthographic `project`, depth-sorted `mesh`, `sprite` caching, hit testing, resize, input, pause/speed/quality, and visible-only frame scheduling.
- Create a new JSON scene using the registry, with `groups[].items[]` containing id, label, initial and color. Instantiate `new OnyxDiagram.Diagram(canvas, bundle, {render, animate, onPick, onEmpty})`. Implement scene-specific visual treatment in that scene adapter, not a duplicated engine. Render meshes by registry model ID; new meshes automatically become available to all scenes.
- `atmosphere.js` is the atlas adapter. It uses 3D geometry projected into a shallow orthographic cross-section. Drag horizontally to orbit. The diagram is not a full terrain or fluid-dynamics simulation. Sky effects and relative profiles are illustrative.
- `diagram.css` defines the shared diagram shell and atlas layout. Add only scene-specific composition as needed, while controls and palette remain shared.
- Layer fades ease over 330 ms; meshes also scale subtly. Reduced-motion preferences make fades immediate and pause weather by default. Only visible scenes render. The engine coalesces interactive input to one frame, caps DPR at 1.5 (1 in Economy), and schedules ambient effects at a limited rate. Cloud texture is cached and reused.

## Export to game
The registry and scene JSON are engine-neutral and are linked for download on the website. Mesh vertices are in normalized display units, not real-world meters; normalized vertical depth is not altitude. A Godot implementation can load these same registry materials and vertices into ArrayMesh resources, using the supplied face indices with fan triangulation for convex faces, and use scene objects referencing model IDs. The existing chemistry Godot script remains separate; a Godot atlas renderer/in-game UI has not yet been implemented. Do not use the illustrative weather or profile values as physics or actual measurements.

## Scientific status
The reference 1–2 bar working region and 290 K example come from the existing Onyx world design. Other values and scenario curves are illustrative relative levels, not calculated planetary conditions. Unmapped crust regions have null values where gas measurements do not apply. Scenarios alter display parameters only; they do not simulate terraforming.
