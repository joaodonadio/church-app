# Church App — cena 3D procedural da Paróquia N. Sra. de Fátima (São Carlos/SP), estilizada.
# Gera as sequências de quadros do herói (public/frames/{cena}/{desktop|mobile}/0001.png).
#
# Uso (Blender 4.2+ / 5.x):
#   blender -b -P scripts/blender/church.py -- --scene 01-chegada --variant desktop --out C:/tmp/frames [--preview]
#   cenas: 01-chegada 02-porta 03-nave 04-altar 06-olhar   (05-comunhao não precisa de render)
#
# Pessoas são figuras simples, sem rosto (nunca reconhecíveis). Medidas aproximadas a partir das fotos.
import bpy, bmesh, math, random, sys, os, argparse
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--scene", default="01-chegada")
ap.add_argument("--variant", default="desktop", choices=["desktop", "mobile"])
ap.add_argument("--out", default="//frames")
ap.add_argument("--preview", action="store_true", help="renderiza só um quadro do meio")
ap.add_argument("--samples", type=int, default=48)
args = ap.parse_args(argv)

FRAMES = {"01-chegada": 120, "02-porta": 90, "03-nave": 180, "04-altar": 100, "06-olhar": 40}
random.seed(7)

# ───────────────────────── utilidades ─────────────────────────
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, rough=0.6, metal=0.0, emit=None, emit_strength=0.0, alpha=1.0, transmission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = emit_strength
    if transmission:
        b.inputs["Transmission Weight"].default_value = transmission
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m

def brick_mat(name="tijolo", scale=9.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexBrick")
    tex.inputs["Color1"].default_value = (0.42, 0.16, 0.09, 1)
    tex.inputs["Color2"].default_value = (0.55, 0.22, 0.12, 1)
    tex.inputs["Mortar"].default_value = (0.62, 0.56, 0.5, 1)
    tex.inputs["Scale"].default_value = 1.0
    tex.inputs["Brick Width"].default_value = 0.25
    tex.inputs["Row Height"].default_value = 0.08
    tex.inputs["Mortar Size"].default_value = 0.015
    coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    add = nt.nodes.new("ShaderNodeMath")
    add.operation = "ADD"
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(coord.outputs["Generated" if False else "Object"], sep.inputs[0])
    nt.links.new(sep.outputs["X"], add.inputs[0])
    nt.links.new(sep.outputs["Y"], add.inputs[1])
    nt.links.new(add.outputs[0], comb.inputs["X"])
    nt.links.new(sep.outputs["Z"], comb.inputs["Y"])
    nt.links.new(comb.outputs[0], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.85
    return m

def box(name, size, loc, material=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if material:
        o.data.materials.append(material)
    return o

def cyl(name, r, h, loc, material=None, verts=24, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts, rotation=rot)
    o = bpy.context.object
    o.name = name
    if material:
        o.data.materials.append(material)
    return o

def sphere(name, r, loc, material=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=20, ring_count=12)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.shade_smooth()
    if material:
        o.data.materials.append(material)
    return o

def light(kind, loc, energy, color=(1, 1, 1), size=0.5, rot=(0, 0, 0)):
    d = bpy.data.lights.new(kind + "L", kind)
    d.energy = energy
    d.color = color
    if kind in ("AREA",):
        d.size = size
    if kind == "POINT":
        d.shadow_soft_size = size
    o = bpy.data.objects.new(kind, d)
    o.location = loc
    o.rotation_euler = rot
    bpy.context.collection.objects.link(o)
    return o

def kelvin(k):
    # aproximação simples (1800K vela, 6500K dia)
    t = k / 100.0
    r = 1.0 if t <= 66 else min(1, 1.29 * (t - 60) ** -0.1332)
    g = min(1, max(0, (0.39 * math.log(t) - 0.63))) if t <= 66 else min(1, 1.13 * (t - 60) ** -0.0755)
    b = 1.0 if t >= 66 else (0 if t <= 19 else min(1, max(0, 0.543 * math.log(t - 10) - 1.196)))
    return (r, g, b)

# ───────────────────────── materiais ─────────────────────────
def materials():
    M = {}
    M["tijolo"] = brick_mat()
    M["branco"] = mat("branco", (0.86, 0.85, 0.82), 0.5)
    M["concreto"] = mat("concreto", (0.55, 0.53, 0.5), 0.9)
    M["asfalto"] = mat("asfalto", (0.06, 0.06, 0.065), 0.8)
    M["calcada"] = mat("calcada", (0.42, 0.4, 0.37), 0.9)
    M["faixa"] = mat("faixa", (0.8, 0.8, 0.75), 0.6)
    M["vidro"] = mat("vidro", (0.18, 0.26, 0.3), 0.08, emit=(1.0, 0.66, 0.36), emit_strength=3.5)
    M["vidro_escuro"] = mat("vidro_escuro", (0.04, 0.07, 0.08), 0.05, metal=0.3)
    M["caixilho"] = mat("caixilho", (0.05, 0.05, 0.055), 0.4, metal=0.6)
    M["madeira"] = mat("madeira", (0.32, 0.15, 0.06), 0.55)
    M["madeira_clara"] = mat("madeira_clara", (0.55, 0.32, 0.16), 0.5)
    M["piso"] = mat("piso", (0.72, 0.66, 0.58), 0.35)
    M["parede"] = mat("parede", (0.9, 0.88, 0.84), 0.7)
    M["teto"] = mat("teto", (0.93, 0.92, 0.9), 0.8)
    M["arco"] = mat("arco", (0.62, 0.32, 0.2), 0.6)
    M["apse"] = mat("apse", (0.96, 0.82, 0.62), 0.6, emit=(1, 0.8, 0.55), emit_strength=0.6)
    M["rosacea"] = mat("rosacea", (0.2, 0.7, 0.75), 0.2, emit=(0.35, 0.82, 0.86), emit_strength=6)
    M["ouro"] = mat("ouro", (0.85, 0.62, 0.25), 0.25, metal=1.0)
    M["toalha"] = mat("toalha", (0.95, 0.94, 0.9), 0.7)
    M["chama"] = mat("chama", (1, 0.8, 0.5), 0.5, emit=(1, 0.7, 0.35), emit_strength=25)
    M["arvore"] = mat("arvore", (0.12, 0.25, 0.12), 0.9)
    M["carro"] = mat("carro", (0.82, 0.82, 0.8), 0.25, metal=0.4)
    M["pneu"] = mat("pneu", (0.02, 0.02, 0.02), 0.9)
    M["imagem"] = mat("imagem", (0.95, 0.95, 0.95), 0.4, emit=(1, 0.95, 0.85), emit_strength=0.8)
    for i, c in enumerate([(0.2, 0.35, 0.8), (0.75, 0.15, 0.3), (0.95, 0.75, 0.2), (0.15, 0.6, 0.45), (0.5, 0.25, 0.7)]):
        M[f"vitral{i}"] = mat(f"vitral{i}", c, 0.3, emit=c, emit_strength=5)
    M["roupas"] = [mat(f"roupa{i}", c, 0.8) for i, c in enumerate([
        (0.55, 0.12, 0.12), (0.12, 0.25, 0.5), (0.2, 0.42, 0.25), (0.75, 0.6, 0.35), (0.85, 0.83, 0.78),
        (0.08, 0.08, 0.1), (0.45, 0.32, 0.6), (0.65, 0.38, 0.32), (0.3, 0.5, 0.65), (0.9, 0.55, 0.45)])]
    M["cabelos"] = [mat(f"cabelo{i}", c, 0.7) for i, c in enumerate([
        (0.04, 0.03, 0.02), (0.18, 0.1, 0.05), (0.35, 0.22, 0.12), (0.55, 0.52, 0.5), (0.1, 0.06, 0.04)])]
    M["pele"] = [mat(f"pele{i}", c, 0.6) for i, c in enumerate([(0.85, 0.65, 0.5), (0.6, 0.4, 0.28), (0.35, 0.22, 0.15)])]
    M["casula"] = mat("casula", (0.48, 0.31, 0.72), 0.6)  # Advento (roxo) — trocar por tempo
    M["heroina"] = mat("heroina", (0.72, 0.35, 0.32), 0.75)  # casaco rosado da protagonista
    return M

# ───────────────────────── pessoa estilizada (sem rosto) ─────────────────────────
def person(loc, M, height=1.65, coat=None, facing=0.0, name="pessoa"):
    x, y, z = loc
    coat = coat or random.choice(M["roupas"])
    s = height / 1.65
    parts = []
    parts.append(cyl(name + "_pernas", 0.11 * s, 0.8 * s, (x, y, z + 0.4 * s), random.choice(M["roupas"][5:6] + M["roupas"][1:2]), 12))
    bpy.ops.mesh.primitive_cone_add(radius1=0.24 * s, radius2=0.17 * s, depth=0.68 * s, location=(x, y, z + 1.12 * s), vertices=20)
    tor = bpy.context.object
    tor.data.materials.append(coat)
    bpy.ops.object.shade_smooth()
    parts.append(tor)
    parts.append(sphere(name + "_cabeca", 0.115 * s, (x, y, z + 1.55 * s), random.choice(M["pele"])))
    hair = sphere(name + "_cabelo", 0.125 * s, (x, y + 0.012, z + 1.575 * s), random.choice(M["cabelos"]))
    hair.scale = (1, 1, 0.9)
    parts.append(hair)
    for p in parts:
        p.rotation_euler[2] = facing
    return parts

# ───────────────────────── exterior ─────────────────────────
def exterior(M):
    # Rua e calçada
    box("asfalto", (120, 14, 0.1), (0, -9, -0.05), M["asfalto"])
    for i in range(-12, 13):
        box(f"faixa{i}", (2.4, 0.15, 0.02), (i * 5, -9, 0.01), M["faixa"])
    box("calcada", (120, 6, 0.25), (0, -0.5, 0.0), M["calcada"])
    box("guia", (120, 0.2, 0.28), (0, -3.5, 0.0), M["concreto"])
    box("terreno", (120, 60, 0.1), (0, 32, 0.0), M["calcada"])

    # Corpo da igreja (base de tijolo) — 30 m de largura, 22 m de profundidade
    W, D, H = 30.0, 22.0, 4.2
    y0 = 6.0
    box("base_fundo", (W, D, H), (0, y0 + D / 2 + 0.6, H / 2), M["tijolo"])
    # Fachada: tijolo + vitrinas (entrada) + nicho com a imagem de Nossa Senhora
    box("fachada_esq", (8, 0.6, H), (-11, y0, H / 2), M["tijolo"])
    box("fachada_dir", (5, 0.6, H), (12.5, y0, H / 2), M["tijolo"])
    box("vitrine", (12, 0.15, 3.2), (-1, y0 - 0.1, 1.9), M["vidro"])
    for i in range(7):
        box(f"mont{i}", (0.09, 0.2, 3.2), (-7 + i * 2, y0 - 0.15, 1.9), M["caixilho"])
    box("trav", (12, 0.2, 0.09), (-1, y0 - 0.15, 2.55), M["caixilho"])
    box("nicho", (2.6, 0.5, 3.0), (7.6, y0 - 0.05, 1.8), M["apse"])
    sphere("ns_cabeca", 0.22, (7.6, y0 - 0.25, 2.75), M["imagem"])
    bpy.ops.mesh.primitive_cone_add(radius1=0.55, radius2=0.18, depth=1.6, location=(7.6, y0 - 0.25, 1.85))
    bpy.context.object.data.materials.append(M["imagem"])
    # Laje branca (marquise)
    box("laje", (W + 1, 2.2, 0.45), (0, y0 - 0.6, H + 0.2), M["branco"])

    # Telhado em "A": duas águas brancas + empena de vidro com grade de caixilhos
    ridge_h = 17.0
    half = W / 2 + 0.8
    ang = math.atan2(ridge_h - H, half)
    L = math.hypot(half, ridge_h - H)
    for side in (-1, 1):
        box(f"agua{side}", (L, D + 1.5, 0.35), (side * half / 2, y0 + D / 2, H + (ridge_h - H) / 2), M["branco"], rot=(0, side * ang, 0))
    # Empena triangular de vidro
    bm = bmesh.new()
    v = [bm.verts.new((-half + 0.6, 0, H + 0.4)), bm.verts.new((half - 0.6, 0, H + 0.4)), bm.verts.new((0, 0, ridge_h - 0.5))]
    bm.faces.new(v)
    me = bpy.data.meshes.new("empena")
    bm.to_mesh(me)
    ob = bpy.data.objects.new("empena", me)
    ob.location = (0, y0 + 0.3, 0)
    bpy.context.collection.objects.link(ob)
    me.materials.append(M["vidro"])
    # Grade de caixilhos
    for i in range(-14, 15):
        x = i * 1.1
        top = ridge_h - 0.5 - abs(x) * (ridge_h - H - 0.9) / (half - 0.6)
        if top > H + 0.6:
            hgt = top - (H + 0.4)
            box(f"cv{i}", (0.07, 0.12, hgt), (x, y0 + 0.2, H + 0.4 + hgt / 2), M["caixilho"])
    for j in range(1, 11):
        z = H + 0.4 + j * 1.15
        w = 2 * (half - 0.6) * (1 - (z - H - 0.4) / (ridge_h - H - 0.9))
        if w > 0.4:
            box(f"ch{j}", (w, 0.12, 0.07), (0, y0 + 0.2, z), M["caixilho"])

    # Torre de tijolo com cruz
    box("torre", (1.8, 1.8, 26), (2.5, y0 - 1.2, 13), M["tijolo"])
    box("torre_topo", (2.0, 2.0, 0.3), (2.5, y0 - 1.2, 26.1), M["branco"])
    box("cruz_v", (0.18, 0.18, 2.6), (2.5, y0 - 1.2, 27.6), M["branco"])
    box("cruz_h", (1.4, 0.18, 0.18), (2.5, y0 - 1.2, 28.2), M["branco"])
    cyl("cruz_aro", 0.55, 0.08, (2.5, y0 - 1.25, 28.2), M["branco"], 32, rot=(math.pi / 2, 0, 0))

    # Árvores e prédios ao fundo
    for i, (x, y, r) in enumerate([(17, 4, 2.6), (19.5, 6, 2.2), (-18, 5, 2.4), (22, 2, 1.8)]):
        cyl(f"tronco{i}", 0.2, 3, (x, y, 1.5), M["madeira"], 10)
        sphere(f"copa{i}", r, (x, y, 3.2 + r * 0.6), M["arvore"])
    for i in range(10):
        x = -40 + i * 8 + random.uniform(-1, 1)
        h = random.uniform(5, 12)
        if abs(x) < 20:
            continue
        box(f"predio{i}", (6, 6, h), (x, 45, h / 2), M["concreto"])

    # Postes com luz de sódio
    for i, x in enumerate((-20, -6, 8, 22)):
        cyl(f"poste{i}", 0.08, 6, (x, -3.2, 3), M["caixilho"], 10)
        light("POINT", (x, -3.0, 6.0), 900, kelvin(2200), size=0.3)
    # Carro estacionado (simples)
    car = []
    car.append(box("carro_corpo", (4.4, 1.8, 0.8), (-12, -4.8, 0.65), M["carro"]))
    car.append(box("carro_cabine", (2.4, 1.6, 0.6), (-12.3, -4.8, 1.3), M["vidro_escuro"]))
    for dx in (-1.4, 1.4):
        for dy in (-0.9, 0.9):
            car.append(cyl("roda", 0.36, 0.25, (-12 + dx, -4.8 + dy, 0.36), M["pneu"], 20, rot=(math.pi / 2, 0, 0)))

    # Céu de fim de tarde (Nishita) + sol baixo
    world = bpy.data.worlds.new("ceu")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes["Background"]
    sky = nt.nodes.new("ShaderNodeTexSky")
    try:
        sky.sky_type = "NISHITA"
        sky.sun_elevation = math.radians(-1.0)
        sky.sun_rotation = math.radians(200)
        sky.altitude = 400
        sky.air_density = 1.6
        sky.dust_density = 3.0
    except Exception:
        pass
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 0.6
    sun = light("SUN", (0, 0, 30), 0.25, (0.75, 0.5, 0.9), rot=(math.radians(88), 0, math.radians(200)))
    # Luz quente vinda de dentro (vidro) e da marquise
    light("AREA", (0, y0 + 3, 9), 2500, kelvin(2600), size=20, rot=(math.radians(-90), 0, 0))
    light("AREA", (0, y0 - 1.5, H - 0.1), 600, kelvin(3000), size=14, rot=(0, 0, 0))
    return {"y0": y0, "car": car}

def protagonist(M, loc, facing):
    return person(loc, M, 1.62, coat=M["heroina"], facing=facing, name="heroina")

# ───────────────────────── interior (nave) ─────────────────────────
def interior(M, ox=300.0):
    # Nave: 16 m de largura, 40 m de comprimento, teto em "A"
    W, L, H = 16.0, 40.0, 6.0
    box("piso_nave", (W, L, 0.1), (ox, L / 2, -0.05), M["piso"])
    box("corredor", (1.8, L - 6, 0.02), (ox, L / 2 - 2, 0.01), M["concreto"])
    for side in (-1, 1):
        box(f"parede{side}", (0.4, L, H), (ox + side * W / 2, L / 2, H / 2), M["parede"])
        # faixa de tijolo nas laterais e vitrais coloridos
        box(f"tijolo_lat{side}", (0.2, L - 6, 2.4), (ox + side * (W / 2 - 0.25), L / 2, 3.6), M["tijolo"])
        for k in range(4):
            for r in range(2):
                for c in range(3):
                    box(f"vit{side}{k}{r}{c}", (0.05, 0.9, 0.7), (ox + side * (W / 2 - 0.38), 8 + k * 6 + c * 0.95, 3.0 + r * 0.8), M[f"vitral{(k + r + c) % 5}"])
    ridge = 15.0
    ang = math.atan2(ridge - H, W / 2)
    Lr = math.hypot(W / 2, ridge - H)
    for side in (-1, 1):
        box(f"teto{side}", (Lr, L, 0.2), (ox + side * W / 4, L / 2, H + (ridge - H) / 2), M["teto"], rot=(0, side * ang, 0))
    # Parede do fundo (altar) com arco e rosácea
    box("fundo", (W, 0.4, ridge), (ox, L, ridge / 2), M["parede"])
    bpy.ops.mesh.primitive_torus_add(major_radius=3.6, minor_radius=0.35, location=(ox, L - 0.3, 6.2), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(M["arco"])
    box("apse", (7.2, 0.3, 6.2), (ox, L - 0.15, 3.1), M["apse"])
    cyl("apse_top", 3.6, 0.3, (ox, L - 0.15, 6.2), M["apse"], 48, rot=(math.pi / 2, 0, 0))
    cyl("rosacea", 1.1, 0.12, (ox, L - 0.45, 7.3), M["rosacea"], 48, rot=(math.pi / 2, 0, 0))
    for k in range(12):
        a = k * math.pi / 6
        box(f"raio{k}", (0.06, 0.06, 1.1), (ox + math.cos(a) * 0.55, L - 0.55, 7.3 + math.sin(a) * 0.55), M["caixilho"], rot=(0, -a + math.pi / 2, 0))
    # Crucifixo
    box("crux_v", (0.18, 0.12, 2.2), (ox, L - 0.6, 10.6), M["madeira"])
    box("crux_h", (1.3, 0.12, 0.16), (ox, L - 0.6, 11.1), M["madeira"])
    # Presbitério, altar, velas
    box("presbiterio", (12, 6, 0.6), (ox, L - 3, 0.3), M["piso"])
    box("altar", (2.6, 1.0, 1.0), (ox, L - 4, 1.1), M["toalha"])
    for dx in (-0.6, 0.6):
        cyl("vela", 0.05, 0.5, (ox + dx, L - 4, 1.85), M["toalha"], 12)
        sphere("chama", 0.035, (ox + dx, L - 4, 2.15), M["chama"])
        light("POINT", (ox + dx, L - 4, 2.2), 25, kelvin(1800), size=0.05)
    # Bancos (2 colunas × 14 fileiras) e fiéis em pé
    for row in range(14):
        y = 6 + row * 1.7
        for side in (-1, 1):
            cx = ox + side * 4.3
            box(f"banco{row}{side}", (5.6, 0.45, 0.45), (cx, y, 0.45), M["madeira"])
            box(f"encosto{row}{side}", (5.6, 0.08, 0.5), (cx, y + 0.25, 0.85), M["madeira"])
            for p in range(5):
                if random.random() < 0.82:
                    person((cx - 2.3 + p * 1.15 + random.uniform(-0.12, 0.12), y + 0.55, 0), M, random.uniform(1.5, 1.82), facing=math.pi)
    # Padre no altar (casula na cor do tempo)
    person((ox, L - 5, 0.6), M, 1.75, coat=M["casula"], facing=0, name="padre")
    # Luz: janelas altas (fachos) + preenchimento quente + volume
    light("AREA", (ox, L / 2, ridge - 1), 3000, kelvin(4200), size=12, rot=(0, 0, 0))
    light("SPOT", (ox - 9, 10, 12), 9000, (1, 0.9, 0.75), rot=(math.radians(55), math.radians(-35), 0))
    light("AREA", (ox, L - 2, 9), 900, kelvin(2800), size=6, rot=(math.radians(-150), 0, 0))
    world = bpy.context.scene.world
    if world is None:
        world = bpy.data.worlds.new("interior")
        bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes["Background"].inputs["Color"].default_value = (0.02, 0.015, 0.01, 1)
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Density"].default_value = 0.012
    vol.inputs["Color"].default_value = (1, 0.9, 0.78, 1)
    nt.links.new(vol.outputs["Volume"], nt.nodes["World Output"].inputs["Volume"])
    return {"ox": ox, "L": L}

# ───────────────────────── câmera e animação ─────────────────────────
def camera(lens=35):
    d = bpy.data.cameras.new("cam")
    d.lens = lens
    d.sensor_width = 36
    o = bpy.data.objects.new("cam", d)
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o
    # steadicam: ruído leve
    return o

def key(obj, frame, loc=None, rot=None):
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert("location", frame=frame)
    if rot is not None:
        obj.rotation_euler = [math.radians(a) for a in rot]
        obj.keyframe_insert("rotation_euler", frame=frame)

def smooth_keys(obj):
    if obj.animation_data and obj.animation_data.action:
        try:
            for fc in obj.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "BEZIER"
                    kp.easing = "AUTO"
        except AttributeError:
            pass  # Blender 5: ações em camadas — a interpolação padrão já é Bezier

def add_noise(cam, strength=0.004):
    try:
        for fc in cam.animation_data.action.fcurves:
            if fc.data_path == "rotation_euler":
                n = fc.modifiers.new("NOISE")
                n.scale = 40
                n.strength = strength
    except AttributeError:
        pass

def build(scene_id, M):
    sc = bpy.context.scene
    n = FRAMES[scene_id]
    sc.frame_start, sc.frame_end = 1, n
    cam = camera(35)
    H = 1.6  # altura do olho
    if scene_id in ("01-chegada", "02-porta"):
        ext = exterior(M)
        y0 = ext["y0"]
        if scene_id == "01-chegada":
            # Do outro lado da rua, a câmera sobe levemente e se aproxima; ela atravessa
            cam.data.lens = 24
            key(cam, 1, (-4, -34, H + 0.2), (95, 0, -2))
            key(cam, n, (0, -22, H + 1.6), (96, 0, 2))
            her = protagonist(M, (-9, -4.0, 0), math.pi)
            for p in her:
                key(p, 1, (p.location.x, p.location.y, p.location.z))
                key(p, int(n * 0.35), (p.location.x, p.location.y, p.location.z))
                key(p, n, (p.location.x + 7.5, p.location.y + 6.5, p.location.z + 0.25))
        else:
            # Subindo os degraus atrás dela, até as portas que se abrem num clarão
            for i in range(4):
                box(f"degrau{i}", (8, 0.45, 0.18), (-1, y0 - 2.0 + i * 0.45, 0.25 + i * 0.18), M["concreto"])
            portas = []
            for side in (-1, 1):
                portas.append(box(f"porta{side}", (1.5, 0.08, 2.9), (-1 + side * 0.76, y0 - 0.05, 1.45 + 0.97), M["vidro_escuro"]))
            light("AREA", (-1, y0 + 2.5, 2.4), 0, kelvin(3200), size=3, rot=(math.radians(90), 0, 0))
            glow = bpy.data.objects["AREA.002"] if "AREA.002" in bpy.data.objects else None
            key(cam, 1, (-1, y0 - 7.5, H + 0.3), (88, 0, 0))
            key(cam, n, (-1, y0 - 1.6, H + 0.95), (90, 0, 0))
            her = protagonist(M, (-1, y0 - 4.6, 0.25), math.pi)
            for p in her:
                key(p, 1, (p.location.x, p.location.y, p.location.z))
                key(p, n, (p.location.x, p.location.y + 2.5, p.location.z + 0.72))
            for side, p in zip((-1, 1), portas):
                key(p, int(n * 0.55), (p.location.x, p.location.y, p.location.z))
                key(p, n, (p.location.x + side * 1.5, p.location.y, p.location.z))
            if glow:
                glow.data.energy = 0
                glow.data.keyframe_insert("energy", frame=int(n * 0.55))
                glow.data.energy = 4000
                glow.data.keyframe_insert("energy", frame=n)
    else:
        nave = interior(M)
        ox, L = nave["ox"], nave["L"]
        if scene_id == "03-nave":
            # Entrando pelo corredor central; todos de pé, cantando
            key(cam, 1, (ox, 1.0, H), (88, 0, 0))
            key(cam, n, (ox + 0.2, 10.5, H), (89, 0, -1))
            protagonist(M, (ox + 0.15, 3.2, 0), 0)
        elif scene_id == "04-altar":
            key(cam, 1, (ox + 0.2, 10.5, H), (89, 0, -1))
            key(cam, n, (ox, L - 12, H + 0.2), (92, 0, 0))
        elif scene_id == "06-olhar":
            # Tilt da câmera para o piso (a grade é feita em CSS 3D)
            key(cam, 1, (ox, L - 9, H), (92, 0, 0))
            key(cam, n, (ox, L - 9, H), (8, 0, 0))
    smooth_keys(cam)
    add_noise(cam)

# ───────────────────────── render ─────────────────────────
def setup_render(variant):
    sc = bpy.context.scene
    engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    sc.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
    ee = sc.eevee
    for attr, val in (("taa_render_samples", args.samples), ("use_raytracing", True), ("use_shadows", True), ("volumetric_tile_size", "4")):
        try:
            setattr(ee, attr, val)
        except Exception:
            pass
    if variant == "desktop":
        sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    else:
        sc.render.resolution_x, sc.render.resolution_y = 720, 1280
        sc.camera.data.sensor_fit = "VERTICAL"
        sc.camera.data.sensor_height = 24 * 1.25
    sc.render.resolution_percentage = 100
    sc.render.fps = 24
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.film_transparent = False
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    sc.view_settings.exposure = -0.3

def main():
    reset()
    M = materials()
    build(args.scene, M)
    setup_render(args.variant)
    sc = bpy.context.scene
    out = os.path.join(args.out, args.scene, args.variant)
    os.makedirs(out, exist_ok=True)
    step = 2 if args.variant == "mobile" else 1  # celular: metade da taxa (12 fps)
    frames = list(range(sc.frame_start, sc.frame_end + 1, step))
    if args.preview:
        frames = [frames[len(frames) // 2]]
    for i, f in enumerate(frames, 1):
        sc.frame_set(f)
        sc.render.filepath = os.path.join(out, f"{i:04d}.png")
        bpy.ops.render.render(write_still=True)
    print(f"[church] {args.scene}/{args.variant}: {len(frames)} quadros em {out}")

main()
