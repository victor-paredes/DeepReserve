# Onyx UI component library

Every static page includes `site.css` and `navigation.js`. The navigation script loads `ui.js`; the Onyx chemistry page also loads it directly before its viewer. All current pages share the same design tokens and control styling.

## Reuse in new interfaces

The shared API is available as `window.OnyxUI` after `ui.js` loads:

```js
const ui = window.OnyxUI;
panel.append(
  ui.selectField({
    label: "Representation",
    options: [{ value: "hologram", label: "Holographic" }, { value: "wire", label: "Wireframe" }],
    value: "hologram",
    onChange: value => console.log(value)
  }),
  ui.checkbox({
    label: "Atom symbols",
    checked: true,
    onChange: checked => console.log(checked)
  }),
  ui.button({
    label: "Reset view",
    onClick: () => console.log("Reset")
  })
);
```

- `OnyxUI.dropdown(select)` enhances a single-value native select with a custom drawn combobox/listbox, retains the select value and form events, and handles keyboard selection, disabled options, and dismissal. It returns an object with `element`, `trigger`, `select`, `sync()` and `close()`. Dispatch a change event after changing the underlying select programmatically.
- `OnyxUI.scan(root)` enhances single-value selects within a root; dynamically inserted controls are also enhanced automatically. Use `selectField` for new labeled dropdowns.
- Checkbox and radio inputs retain native semantics and use custom themed visual marks. `onyx-check` lays out a compact checkbox tile without inheriting full-width input rules.
- Standard buttons, text fields, textarea, range, file inputs, color swatches, progress, details/summary, focus and scrollbars have site-wide themed styling in `site.css`. OS-owned print/file picker windows cannot be restyled from a website. No multi-select, date or time picker exists in current pages; build a purpose-specific themed picker if introducing one rather than using a browser popup.
- Keep controls in grid/flex layouts with min-width:0 and use explicit labels. Avoid letting native input widths or canvas backing-buffer sizes determine layout.

## Chemistry renderer

The canvas uses frame-synchronized input, an element/style sprite cache, viewport-aware rendering, capped device pixel ratio and stable model fitting. Animation runs only while enabled and visible; inactive previews perform no continuous rendering. Foreground atom silhouettes mask rear atoms and labels. This is a stylized depth-sorted projection, not a physically calculated transparency model.

The Godot renderer is separate and has not been changed by this website UI iteration.

## Interactive technical diagrams

Use the [Onyx diagram framework](diagrams/README.md) for 3D-projected technical scenes. New visual colors, materials, and model meshes belong in its [canonical registry](diagrams/registry.json); chemistry colors continue to come from the linked chemistry catalog. Never recreate the UI controls or assets inside a new scene.
