extends Node2D

const VIEW_W := 540.0
const VIEW_H := 960.0
const PLAYER_Y := 790.0
const ROAD_LEFT := 54.0
const ROAD_RIGHT := 486.0
const PLAYER_SPEED := 900.0
const ITEM_SPEED := 390.0
const GATE_INTERVAL := 7.5

var player_x := VIEW_W * 0.5
var target_x := VIEW_W * 0.5
var score := 0
var lives := 3
var elapsed := 0.0
var spawn_clock := 0.0
var gate_clock := 0.0
var high_score := 0
var road_offset := 0.0
var dragging := false
var items: Array[Dictionary] = []
var score_label: Label
var hint_label: Label
var lives_label: Label
var level_label: Label

func _ready() -> void:
	_load_progress()
	_build_hud()
	_update_hud()
	queue_redraw()

func _build_hud() -> void:
	var hud := CanvasLayer.new()
	add_child(hud)

	score_label = Label.new()
	score_label.position = Vector2(24, 24)
	score_label.add_theme_font_size_override("font_size", 34)
	score_label.add_theme_color_override("font_color", Color("#fff8df"))
	score_label.text = "SCORE  0"
	hud.add_child(score_label)

	lives_label = Label.new()
	lives_label.position = Vector2(24, 72)
	lives_label.add_theme_font_size_override("font_size", 25)
	lives_label.add_theme_color_override("font_color", Color("#ffdf9a"))
	hud.add_child(lives_label)

	level_label = Label.new()
	level_label.position = Vector2(24, 108)
	level_label.add_theme_font_size_override("font_size", 22)
	level_label.add_theme_color_override("font_color", Color("#fff8df"))
	hud.add_child(level_label)

	hint_label = Label.new()
	hint_label.anchor_left = 0.0
	hint_label.anchor_right = 1.0
	hint_label.anchor_top = 1.0
	hint_label.anchor_bottom = 1.0
	hint_label.offset_left = 10
	hint_label.offset_top = -76
	hint_label.offset_right = -10
	hint_label.offset_bottom = -22
	hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint_label.add_theme_font_size_override("font_size", 22)
	hint_label.add_theme_color_override("font_color", Color("#fff8df"))
	hint_label.text = "DRAG LEFT OR RIGHT TO COLLECT FOOD"
	hud.add_child(hint_label)

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		dragging = event.pressed
		if event.pressed:
			target_x = clampf(event.position.x, ROAD_LEFT + 34.0, ROAD_RIGHT - 34.0)
	elif event is InputEventScreenDrag and dragging:
		target_x = clampf(event.position.x, ROAD_LEFT + 34.0, ROAD_RIGHT - 34.0)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		dragging = event.pressed
		if event.pressed:
			target_x = clampf(event.position.x, ROAD_LEFT + 34.0, ROAD_RIGHT - 34.0)
	elif event is InputEventMouseMotion and dragging:
		target_x = clampf(event.position.x, ROAD_LEFT + 34.0, ROAD_RIGHT - 34.0)

func _process(delta: float) -> void:
	if lives <= 0:
		queue_redraw()
		return
	elapsed += delta
	road_offset = fmod(road_offset + ITEM_SPEED * delta, 120.0)

	if Input.is_action_pressed("ui_left"):
		target_x -= PLAYER_SPEED * delta
	if Input.is_action_pressed("ui_right"):
		target_x += PLAYER_SPEED * delta
	target_x = clampf(target_x, ROAD_LEFT + 34.0, ROAD_RIGHT - 34.0)
	player_x = move_toward(player_x, target_x, PLAYER_SPEED * delta)

	spawn_clock += delta
	gate_clock += delta
	if spawn_clock >= 0.82:
		spawn_clock = 0.0
		_spawn_item()
	if gate_clock >= GATE_INTERVAL:
		gate_clock = 0.0
		_spawn_gate()

	var current_item_speed := ITEM_SPEED + minf(elapsed * 7.0, 260.0)
	for i in range(items.size() - 1, -1, -1):
		var item := items[i]
		item.y += current_item_speed * delta
		if absf(item.x - player_x) < 54.0 and absf(item.y - PLAYER_Y) < 58.0:
			match item.kind:
				"food":
					score += 10
				"gate":
					if item.gate_effect == "double":
						score = maxi(score * 2, score + 10)
					else:
						score += int(item.gate_value)
				"obstacle":
					lives -= 1
			items.remove_at(i)
			_update_hud()
			continue
		if item.y > VIEW_H + 80:
			items.remove_at(i)
		else:
			items[i] = item

	queue_redraw()

func _spawn_gate() -> void:
	var lane_x := [145.0, 270.0, 395.0]
	var effect := "double" if randf() < 0.35 else "bonus"
	var bonus := 25 if randf() < 0.5 else 10
	items.append({
		"x": lane_x[randi_range(0, 2)],
		"y": -90.0,
		"kind": "gate",
		"gate_effect": effect,
		"gate_value": bonus
	})

func _spawn_item() -> void:
	var lane := randi_range(0, 2)
	var lane_x := [145.0, 270.0, 395.0]
	var is_obstacle := randf() < 0.18
	items.append({
		"x": lane_x[lane],
		"y": -70.0,
		"kind": "obstacle" if is_obstacle else "food",
		"food_type": randi_range(0, 1)
	})

func _update_hud() -> void:
	if is_instance_valid(score_label):
		score_label.text = "SCORE  %d" % score
	if is_instance_valid(lives_label):
		lives_label.text = "❤️  %d" % lives
	if is_instance_valid(level_label):
		level_label.text = "LEVEL  %d     BEST  %d" % [1 + int(elapsed / 20.0), high_score]
	if score > high_score:
		high_score = score
		_save_progress()
	if lives <= 0 and is_instance_valid(hint_label):
		hint_label.text = "RUN OVER  •  TAP TO KEEP PLAYING"
		if not hint_label.gui_input.is_connected(_on_restart_input):
			hint_label.gui_input.connect(_on_restart_input)

func _on_restart_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed:
		_restart()
	elif event is InputEventScreenTouch and event.pressed:
		_restart()

func _restart() -> void:
	score = 0
	lives = 3
	spawn_clock = 0.0
	gate_clock = 0.0
	elapsed = 0.0
	items.clear()
	if is_instance_valid(hint_label):
		hint_label.text = "DRAG LEFT OR RIGHT TO COLLECT FOOD"
	player_x = VIEW_W * 0.5
	target_x = player_x
	_update_hud()

func _draw() -> void:
	# Soft pastel roadside background and rounded running track.
	draw_rect(Rect2(0, 0, VIEW_W, VIEW_H), Color("#b9e8d0"))
	draw_rect(Rect2(ROAD_LEFT, 0, ROAD_RIGHT - ROAD_LEFT, VIEW_H), Color("#454b58"))
	draw_rect(Rect2(ROAD_LEFT + 12, 0, 8, VIEW_H), Color("#f6e8c8"))
	draw_rect(Rect2(ROAD_RIGHT - 20, 0, 8, VIEW_H), Color("#f6e8c8"))

	for y in range(-120, int(VIEW_H + 120), 120):
		var stripe_y := float(y) + road_offset
		draw_rect(Rect2(195, stripe_y, 7, 54), Color("#858b96"))
		draw_rect(Rect2(338, stripe_y, 7, 54), Color("#858b96"))

	# Side decorations.
	for y in range(90, 960, 190):
		var sy := fmod(float(y) + road_offset * 0.45, 1050.0)
		draw_circle(Vector2(28, sy), 17, Color("#77c99a"))
		draw_circle(Vector2(512, sy + 55), 17, Color("#77c99a"))

	for item in items:
		var p := Vector2(item.x, item.y)
		if item.kind == "obstacle":
			_draw_obstacle(p)
		elif item.kind == "gate":
			_draw_gate(p, item)
		elif item.food_type == 0:
			_draw_burger(p)
		else:
			_draw_salad(p)

	_draw_player(Vector2(player_x, PLAYER_Y))

func _draw_burger(p: Vector2) -> void:
	draw_circle(p + Vector2(0, 9), 28, Color(0, 0, 0, 0.18))
	draw_rect(Rect2(p.x - 25, p.y - 5, 50, 19), Color("#7d3f25"), true)
	draw_rect(Rect2(p.x - 26, p.y - 1, 52, 7), Color("#f4c84e"), true)
	draw_rect(Rect2(p.x - 24, p.y - 12, 48, 12), Color("#54a95e"), true)
	draw_circle(p + Vector2(0, -13), 25, Color("#e9a94f"))
	draw_arc(p + Vector2(0, -13), 25, PI, TAU, 24, Color("#ffe09a"), 5.0)

func _draw_salad(p: Vector2) -> void:
	draw_circle(p + Vector2(0, 8), 27, Color(0, 0, 0, 0.18))
	draw_colored_polygon(PackedVector2Array([p + Vector2(-27, -8), p + Vector2(27, -8), p + Vector2(20, 18), p + Vector2(-20, 18)]), Color("#56a8d7"))
	draw_circle(p + Vector2(-12, -9), 12, Color("#73c66a"))
	draw_circle(p + Vector2(8, -13), 13, Color("#a5d86b"))
	draw_circle(p + Vector2(3, 2), 8, Color("#e95c58"))
	draw_circle(p + Vector2(17, 0), 6, Color("#f6d05a"))

func _draw_gate(p: Vector2, item: Dictionary) -> void:
	var is_double: bool = str(item.get("gate_effect", "")) == "double"
	var gate_color := Color("#9b75e8") if is_double else Color("#f0a83d")
	draw_rect(Rect2(p.x - 43, p.y - 28, 86, 56), gate_color, true)
	draw_rect(Rect2(p.x - 37, p.y - 22, 74, 44), Color("#fff4d6"), false, 4.0)
	var gate_text := "×2" if is_double else "+%d" % int(item.gate_value)
	draw_string(ThemeDB.fallback_font, p + Vector2(-25, 9), gate_text, HORIZONTAL_ALIGNMENT_CENTER, 50, 25, Color("#49324d"))

func _draw_obstacle(p: Vector2) -> void:
	draw_circle(p + Vector2(0, 10), 28, Color(0, 0, 0, 0.2))
	draw_circle(p, 25, Color("#e65d62"))
	draw_line(p + Vector2(-11, -11), p + Vector2(11, 11), Color.WHITE, 7.0)
	draw_line(p + Vector2(11, -11), p + Vector2(-11, 11), Color.WHITE, 7.0)

func _draw_player(p: Vector2) -> void:
	# Temporary friendly runner illustration, drawn without external assets.
	draw_ellipse(p + Vector2(0, 38), Vector2(34, 12), Color(0, 0, 0, 0.2))
	draw_line(p + Vector2(-9, 20), p + Vector2(-18, 53), Color("#f0a36d"), 13.0)
	draw_line(p + Vector2(9, 20), p + Vector2(18, 53), Color("#f0a36d"), 13.0)
	draw_line(p + Vector2(-12, 2), p + Vector2(-29, 22), Color("#f4b184"), 10.0)
	draw_line(p + Vector2(12, 2), p + Vector2(29, 22), Color("#f4b184"), 10.0)
	draw_circle(p + Vector2(0, 0), 27, Color("#f4b184"))
	draw_circle(p + Vector2(0, -7), 28, Color("#563b39"))
	draw_circle(p + Vector2(-9, 2), 3, Color("#3d3030"))
	draw_circle(p + Vector2(9, 2), 3, Color("#3d3030"))
	draw_arc(p + Vector2(0, 7), 8, 0.2, PI - 0.2, 12, Color("#b34f55"), 2.5)
	draw_rect(Rect2(p.x - 23, p.y + 24, 46, 26), Color("#f08a9d"), true)
	draw_circle(p + Vector2(0, 25), 22, Color("#f08a9d"))

func draw_ellipse(center: Vector2, radius: Vector2, color: Color) -> void:
	var points := PackedVector2Array()
	for i in range(24):
		var angle := TAU * float(i) / 24.0
		points.append(center + Vector2(cos(angle) * radius.x, sin(angle) * radius.y))
	draw_colored_polygon(points, color)

func _load_progress() -> void:
	var config := ConfigFile.new()
	if config.load("user://asmr_food_run.cfg") == OK:
		high_score = int(config.get_value("progress", "high_score", 0))

func _save_progress() -> void:
	var config := ConfigFile.new()
	config.set_value("progress", "high_score", high_score)
	config.save("user://asmr_food_run.cfg")
