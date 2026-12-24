extends Node3D
## Deep Reserve chemistry renderer. Godot 4.x. Place on a Node3D in an isolated
## inspection viewport (not at world-scale); the source coordinates are in Å.
@export_file("*.json") var catalog_path := "res://chemistry/catalog.json"
@export var species_id := "ch4"
@export_enum("hologram", "space", "wire") var representation := "hologram"
@export var angstrom_to_units := 1.0
@export var atom_symbols := true
@export var bond_measurements := false
var catalog: Dictionary = {}
var content: Node3D
var _shell_shader: Shader
var _vibration := "off"
var _clock := 0.0
var _atoms: Array[Node3D] = []
var _bonds: Array[Dictionary] = []
var _coords: Array[Vector3] = []
var _spec: Dictionary = {}

func _ready() -> void:
	if not load_catalog(catalog_path):
		return
	show_species(species_id)

func load_catalog(path: String) -> bool:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		push_error("Chemistry catalog not found: " + path)
		return false
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	if not parsed is Dictionary or parsed.get("schema_version", 0) != 1:
		push_error("Unsupported chemistry catalog")
		return false
	catalog = parsed
	return true

func _shell_material(color: Color, mode: String) -> ShaderMaterial:
	if _shell_shader == null:
		_shell_shader = Shader.new()
		_shell_shader.code = """shader_type spatial;
render_mode unshaded, blend_mix, cull_back, depth_draw_never;
uniform vec4 tint : source_color = vec4(0.4,0.8,1.0,1.0);
uniform float opacity = 0.46;
uniform float emission_strength = 1.4;
uniform float wires = 1.0;
void fragment(){
	float edge=pow(1.0-abs(dot(normalize(NORMAL),normalize(VIEW))),2.3);
	vec2 grid=abs(fract(UV*vec2(12.0,8.0)-0.5)-0.5);
	float lines=1.0-smoothstep(0.012,0.045,min(grid.x,grid.y));
	float shell=opacity*(0.15+0.85*edge);
	ALBEDO=tint.rgb*(0.35+edge*0.65);
	EMISSION=tint.rgb*emission_strength*(edge*0.70+lines*wires*0.35);
	ALPHA=clamp(shell+lines*wires*0.30+edge*0.38,0.0,0.95);
}"""
	var m := ShaderMaterial.new()
	m.shader = _shell_shader
	m.set_shader_parameter("tint", color)
	m.set_shader_parameter("opacity", float(catalog.style.space_opacity) if mode == "space" else (0.08 if mode == "wire" else float(catalog.style.atom_opacity)))
	m.set_shader_parameter("emission_strength", float(catalog.style.emission))
	m.set_shader_parameter("wires", 0.0 if mode == "space" else 1.0)
	return m

func _bond_material() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	var col := Color.html(catalog.style.bond_color)
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_color = col
	m.emission_enabled = true
	m.emission = col
	m.emission_energy_multiplier = float(catalog.style.emission)
	return m

func _label(value: String, size: float) -> Label3D:
	var l := Label3D.new()
	l.text = value
	l.font_size = 32
	l.pixel_size = size / 32.0
	l.modulate = Color("#eaf6ff")
	l.outline_size = 5
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.no_depth_test = true
	return l

func set_representation(mode: String) -> void:
	if mode not in ["hologram", "space", "wire"]:
		return
	representation = mode
	show_species(species_id)

func show_species(id: String) -> bool:
	if catalog.is_empty() or not catalog.species.has(id):
		return false
	species_id = id
	_spec = catalog.species[id]
	if content != null:
		remove_child(content)
		content.queue_free()
	content = Node3D.new()
	content.name = "Molecule"
	add_child(content)
	_atoms.clear()
	_bonds.clear()
	_coords.clear()
	var center := Vector3.ZERO
	for a in _spec.atoms:
		var v := Vector3(float(a[1]), float(a[2]), float(a[3])) * angstrom_to_units
		_coords.append(v)
		center += v
	center /= float(_coords.size())
	for i in range(_coords.size()):
		_coords[i] -= center
		var a: Array = _spec.atoms[i]
		var symbol: String = a[0]
		var element: Dictionary = catalog.elements[symbol]
		var radius: float = float(element.vdw) if representation == "space" else float(element.covalent) * float(catalog.style.ball_radius_factor)
		if _spec.kind == "illustration":
			radius = float(a[4]) if a.size() > 4 else (0.24 if symbol == "Fe" else (0.13 if symbol == "O" else 0.085))
		radius *= angstrom_to_units
		var node := Node3D.new()
		node.name = "Atom_%s_%d" % [symbol, i]
		content.add_child(node)
		node.position = _coords[i]
		_atoms.append(node)
		var mesh := SphereMesh.new()
		mesh.radius = radius
		mesh.height = radius * 2
		mesh.radial_segments = 32
		mesh.rings = 16
		var instance := MeshInstance3D.new()
		instance.mesh = mesh
		instance.material_override = _shell_material(Color.html(element.color), representation)
		node.add_child(instance)
		if atom_symbols and symbol not in ["A", "P"]:
			node.add_child(_label(symbol, radius * 0.95))
	if representation != "space" or _spec.kind == "illustration":
		var mat := _bond_material()
		for bond in _spec.bonds:
			var i := int(bond[0])
			var j := int(bond[1])
			var order := int(bond[2])
			for n in range(order):
				var cylinder := CylinderMesh.new()
				cylinder.top_radius = float(catalog.style.stick_radius_angstrom) * angstrom_to_units * 0.65
				cylinder.bottom_radius = cylinder.top_radius
				cylinder.height = 1.0
				cylinder.radial_segments = 12
				var instance := MeshInstance3D.new()
				instance.mesh = cylinder
				instance.material_override = mat
				content.add_child(instance)
				_bonds.append({"mesh":instance,"i":i,"j":j,"offset":(float(n)-(order-1)*0.5)*0.105*angstrom_to_units})
			if bond_measurements and _spec.kind == "molecule":
				var value := _coords[i].distance_to(_coords[j]) / angstrom_to_units
				var label := _label("%.3f Å" % value, 0.14 * angstrom_to_units)
				content.add_child(label)
				label.position = (_coords[i]+_coords[j])*0.5 + Vector3(0,0.18,0)*angstrom_to_units
	_update_geometry(0.0)
	return true

func set_vibration(mode: String) -> void:
	_vibration = mode if mode in ["off","stretch","bend"] else "off"
	_clock = 0.0
	_update_geometry(0.0)

func _process(delta: float) -> void:
	if _vibration != "off" and _spec.get("kind") == "molecule":
		_clock += delta
		_update_geometry(sin(_clock * 4.0) * 0.12)

func _update_geometry(phase: float) -> void:
	if _coords.is_empty():
		return
	var points: Array[Vector3] = _coords.duplicate()
	if _vibration == "stretch":
		for i in range(points.size()):
			points[i] *= 1.0 + phase
	elif _vibration == "bend" and _spec.get("geometry") == "Bent":
		for i in [1,2]:
			var v: Vector3 = _coords[i] - _coords[0]
			points[i] = _coords[0] + v.rotated(Vector3(0,0,1), sign(v.x)*phase)
	for i in range(points.size()):
		_atoms[i].position = points[i]
	for b in _bonds:
		var a: Vector3 = points[b.i]
		var z: Vector3 = points[b.j]
		var d := z-a
		var axis := d.normalized()
		var ref := Vector3.FORWARD if abs(axis.dot(Vector3.FORWARD)) < 0.95 else Vector3.RIGHT
		var side := axis.cross(ref).normalized()
		var instance: MeshInstance3D = b.mesh
		instance.position = (a+z)*0.5 + side*float(b.offset)
		instance.basis = Basis(Quaternion(Vector3.UP,axis)).scaled_local(Vector3(1,d.length(),1))
