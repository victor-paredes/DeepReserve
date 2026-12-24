# Onyx 3D framework
Three.js r180 (0.180.0), pinned ESM distribution. The shared `three-runtime.js`
service owns a single WebGL renderer, render resolution budget, material helpers,
resource disposal and on-demand orbit view lifecycle. It renders into existing
diagram canvases rather than allocating a context per card; 2D chart labels, cloud
sprites and atmospheric overlays retain their original low-cost Canvas 2D renderer.
`three-models.js` adapts the chemistry catalog and atlas registry to real Three.js
meshes. It preserves their existing data, controls and fallback Canvas renderer
for devices without WebGL2 or when the module cannot load.

`cutaway.js` defines reusable layer records and procedural assemblies for a
conceptual thermoplastic sandwich panel and protected physical power cable.
Use an ordered layer array with id, label, color, description, length ratio and
a mesh-builder function; accessory layers are independent external braces.
The shared controls create checked layer toggles, staged and fully assembled
views, strip/restore actions, orbit, zoom, reset, and a GLB export of the full
assembly (not the current stripped view). The export names each layer group;
dimensions and materials are conceptual, not validated manufacturing specifications.
No new graphics animation runs when a view is idle; geometry is batched by
material, rendered with a bounded device pixel ratio, and disposed on page exit.
The CDN module is cached by the browser; availability requires WebGL2 and
access to the pinned jsDelivr Three.js files. Engineering export uses the
official GLTFExporter from the same pinned version.
