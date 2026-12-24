# Deep Reserve — shared chemistry system (v1)
 
## Game integration (Godot 4)
 
1. Keep `catalog.json` and `onyx_molecule.gd` together in `res://chemistry/`.
2. Add a Node3D to a dedicated research-terminal/SubViewport scene and attach the script. Give the viewport its own Camera3D and transparent or dark environment. Set `species_id` (e.g. `ch4`) and `angstrom_to_units` (default 1.0 visual world unit per Å). These display units must never be used as real game-world molecular sizes.
3. Call `show_species("so2")`, `set_representation("wire")`, or `set_vibration("stretch")`. Representations: hologram, space, wire. Use `set_vibration("off")` to stop. Set atom_symbols/bond_measurements before rebuilding the species.
4. Connect orbit/zoom controls to the camera or rotate the Node3D. For the luminous Halo, enable glow on the SubViewport's WorldEnvironment (Forward+ or Mobile renderer), with bloom tuned to the surrounding interface. Compatibility rendering still displays the emissive glass/rim shader but may lack post-processed bloom.
5. The renderer procedurally constructs native Godot 3D spheres/cylinders and a shader; no network or proprietary dependencies. It can be embedded into any game research screen. This is a reusable module, not a finished game UI or GLB asset. The game renderer has atom labels, bond lengths and illustrative animation; the website has extra analysis controls.
 
## Canonical catalog
 
- One JSON document containing versioned IDs, Cartesian positions, conventional bond orders, mass, polarity, experimental geometry references, shared color/radius/material settings.
- Coordinates in Å for molecules; mixture positions have schematic units and must not enter simulation calculations. Mixtures are only illustrations. "A" and "P" are particle render tokens, not actual chemical elements.
- `style` contains common accent, opacity, emission and radius settings. Canvas and Godot implement the same visual identity with different rendering pipelines, rather than promising pixel-identical output. Radiation/glow is a UI choice, not physical luminescence.
- Bond geometry reconstructed using NIST CCCBDB experimental values. Bond colors and approximate van der Waals radii are visualization properties. Nonzero bond dipoles do not necessarily produce molecular polarity.
- `quantum_surfaces` is reserved for future externally calculated data. Do not present made-up electron-density, electrostatic-potential or orbital geometry as scientific results. Valid future records should state method/basis, charge, multiplicity, surface type, units, isovalue, file URI, and provenance; research UI can add loaders for those records. None of those actual quantum surfaces are included in v1.
- Slow stretch and bent-molecule animations are schematic; not computed normal modes or physical frequencies.
- All website files and the shared catalog are versioned together under assets/chemistry; keep the JSON synchronized with the Godot copy when adding species.
