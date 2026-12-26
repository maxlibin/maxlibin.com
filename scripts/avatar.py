"""Build the homepage's cartoon Max head in Blender and export it as GLB.

Run `yarn avatar` from the repo root after changing this file. It needs Blender 5.4
in /Applications and writes public/avatar.glb, compressed with meshopt.

The model faces -Y in Blender, which is +Z in three.js. src/lib/avatar3d.ts finds the
parts by object name and drives the mouth and eyelids through their shape keys.
"""
import math, random, sys
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def srgb(h):
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return Vector((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c)

def material(name, color, rough, vertex=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = (*srgb(color), 1); p.inputs["Roughness"].default_value = rough
    if vertex:
        a = m.node_tree.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"
        m.node_tree.links.new(a.outputs["Color"], p.inputs["Base Color"])
    return m

SKIN = "f3c19c"
M = {k: material(k, *v) for k, v in dict(
    skin=("ffffff", .5, True), plain=(SKIN, .5), pink=("ee9f88", .55), nostril=("c8604f", .7), hair=("242126", .36),
    sclera=("ffffff", .18), iris=("ffffff", .12, True), glint=("ffffff", .1), lash=("2a1c1a", .5),
    mouth=("ffffff", .5, True), teeth=("fffdf8", .22), snow=("f7fbff", .7)).items()}

def add(name, bm, mat):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob); me.materials.append(M[mat])
    for p in me.polygons: p.use_smooth = True
    return ob

def modify(ob, *mods):
    bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    for kind, props in mods:
        m = ob.modifiers.new(kind, kind)
        for k, v in props.items(): setattr(m, k, v)
        bpy.ops.object.modifier_apply(modifier=m.name)
    for p in ob.data.polygons: p.use_smooth = True
    return ob

def fuse(ob, size, smooth, ratio):
    return modify(ob, ("REMESH", dict(mode="VOXEL", voxel_size=size)), ("SMOOTH", dict(iterations=smooth, factor=.5)), ("DECIMATE", dict(ratio=ratio)))

def ball(bm, loc, scale, seg=20, rot=None):
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(8, seg * 2 // 3), radius=1,
        matrix=Matrix.Translation(loc) @ (rot.to_4x4() if rot else Matrix()) @ Matrix.Diagonal((*scale, 1)))

def capsule(bm, a, b, ra, rb, n):
    for i in range(n + 1):
        t = i / n; r = ra + (rb - ra) * t; ball(bm, Vector(a).lerp(Vector(b), t), (r, r, r), 14)

def recentre(ob, origin):
    ob.data.transform(Matrix.Translation(-Vector(origin))); ob.location = origin

def give_pivot(ob):
    """Hang a mesh from an empty that takes its name. Compression rewrites the transform
    of mesh nodes, so anything the page rotates or scales needs a node of its own."""
    pivot = bpy.data.objects.new("Pivot", None); scene.collection.objects.link(pivot)
    name = ob.name; ob.name = name + "Mesh"; pivot.name = name
    pivot.location = ob.location; ob.parent = pivot; ob.location = (0, 0, 0)
    return pivot

def smoothstep(a, b, x):
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def gauss(*pairs): return math.exp(-sum((d / w) ** 2 for d, w in pairs))

def paint(ob, colour):
    layer = ob.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for i, v in enumerate(ob.data.vertices): layer.data[i].color = (*colour(i, v.co), 1)

# ---------- head
EYE_X, EYE_Z, EYE_W, EYE_H = .325, .03, .195, .215
def head_shape(v, detail=True):
    x, y, z = v
    x *= .89 * (1 + .075 * gauss((z + .58, .30))) * (1 + .02 * gauss((z + .1, .3))); y *= .90; z *= 1.03 if z > 0 else 1.13
    if detail and y < 0:
        ax = abs(x)
        y -= .150 * gauss((x, .100), (z + .190, .075)) + .035 * gauss((ax - .075, .05), (z + .205, .045))   # button nose
        y -= .045 * gauss((ax - .50, .20), (z + .27, .17))                                              # cheeks
        y += .050 * gauss((ax - EYE_X, .24), (z - EYE_Z, .27))                                          # eye sockets
    return Vector((x, y, z))

bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=76, v_segments=56, radius=1)
for v in bm.verts: v.co = head_shape(v.co)
bm.normal_update(); surface = BVHTree.FromBMesh(bm)
def front(x, z, lift=0):
    hit, n, *_ = surface.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0))); return hit + n * lift

skull = add("Skull", bm, "skin")
base, blush, warm = srgb(SKIN), srgb("f08f7c"), srgb("e58f74")
def skin(_, p):
    c = base.copy()
    if p.y < 0:
        ax = abs(p.x)
        c = c.lerp(blush, .55 * gauss((ax - .56, .19), (p.z + .25, .14)))
        c = c.lerp(blush, .60 * gauss((p.x, .11), (p.z + .20, .075)))
        d = math.hypot((ax - EYE_X) / EYE_W, (p.z - EYE_Z) / EYE_H)
        c = c.lerp(warm, .50 * gauss((d - 1.02, .17)))
    return c
paint(skull, skin)

bm = bmesh.new()
for s in (-1, 1): ball(bm, (s * .92, .10, -.13), (.18, .12, .235), 20, Matrix.Rotation(s * .22, 3, "Y"))
ears = add("Ears", bm, "plain")
bm = bmesh.new()
for s in (-1, 1): ball(bm, (s * .945, .02, -.13), (.10, .07, .15), 16, Matrix.Rotation(s * .22, 3, "Y"))
inner = add("EarsInner", bm, "pink")
bm = bmesh.new()
for s in (-1, 1): ball(bm, front(s * .058, -.232, -.004), (.026, .014, .015), 14)
nostrils = add("Nostrils", bm, "nostril")

# ---------- eyes: white, iris that turns, and a lid with two shape keys for blinking
face = [skull, ears, inner, nostrils]
EYE_D = .115
def eye_front(u, w, scale):                               # point on the eyeball, u/w in -1..1
    return -EYE_D * scale * math.sqrt(max(0, 1 - min(1, u * u + w * w)))
def with_keys(ob, keys):
    ob.shape_key_add(name="Basis")
    for name, pts in keys.items():
        k = ob.shape_key_add(name=name, from_mix=False)
        for d, p in zip(k.data, pts): d.co = p
def grid_mesh(name, pts, nu, nv, mat, closed=False):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in pts]; row = nu + 1
    for j in range(nv):
        for i in range(nu):
            a, b = j * row + i, ((j + 1) % (nv if closed else nv + 1)) * row + i
            bm.faces.new((vs[a], vs[b], vs[b + 1], vs[a + 1]))
    return add(name, bm, mat)
def lid_edge(u, c):                                       # height of the lid edge, 0 open to 1 closed
    top = .99 * math.sqrt(max(0, 1 - u * u)); low = -.90 * math.sqrt(max(0, 1 - u * u))
    return top + (low - top) * c
def lid_points(centre, c, nu=20, nv=6):
    out = []
    for j in range(nv + 1):
        for i in range(nu + 1):
            u = math.sin((2 * i / nu - 1) * math.pi / 2); top = math.sqrt(max(0, 1 - u * u)); w = top + (lid_edge(u, c) - top) * j / nv
            out.append(centre + Vector((u * EYE_W * 1.04, eye_front(u, w, 1.24) - .004, w * EYE_H * 1.04)))
    return out
def lash_points(centre, c, nu=20, nv=6):
    out = []
    for j in range(nv):
        a = 2 * math.pi * j / nv
        for i in range(nu + 1):
            u = math.sin((2 * i / nu - 1) * math.pi / 2) * .97; w = lid_edge(u, c); r = .017 * (.35 + .65 * math.sqrt(max(0, 1 - u * u)))
            out.append(centre + Vector((u * EYE_W * 1.05, eye_front(u, w, 1.26) - .006 + r * math.sin(a), w * EYE_H * 1.05 + r * math.cos(a))))
    return out
for side, s in (("L", 1), ("R", -1)):
    c = front(s * EYE_X, EYE_Z, 0) + Vector((0, .045, 0))
    bm = bmesh.new(); ball(bm, c, (EYE_W, EYE_D, EYE_H), 28); eye = add("Eye" + side, bm, "sclera")
    # Iris: a shallow dome that turns around a point behind the eye.
    R, rings, seg = .42, 12, 28; pivot = c + Vector((0, R - EYE_D - .006, 0)); bm = bmesh.new(); rows = []
    for j in range(rings + 1):
        a = math.asin(.143 / R) * j / rings
        rows.append([bm.verts.new(pivot + Vector((R * math.sin(a) * math.cos(t), -R * math.cos(a) - .012 * (1 - (j / rings) ** 4), R * math.sin(a) * math.sin(t) * 1.08)))
                     for t in (2 * math.pi * k / seg for k in range(seg))])
    for j in range(rings):
        for k in range(seg): bm.faces.new((rows[j][k], rows[j][(k + 1) % seg], rows[j + 1][(k + 1) % seg], rows[j + 1][k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    iris = add("Iris" + side, bm, "iris"); ring = [j for j in range(rings + 1) for _ in range(seg)]
    dark, brown, light = srgb("0a0607"), srgb("34190f"), srgb("5c2f1c")
    def iris_colour(i, p):
        f = ring[i] / rings
        if f < .52: return dark
        if f > .90: return srgb("2c1510")
        return brown.lerp(light, smoothstep(.02, -.10, p.z - c.z))
    paint(iris, iris_colour); recentre(iris, pivot); iris = give_pivot(iris)
    bm = bmesh.new(); ball(bm, Vector((.050, -R - .012, .056)), (.032, .010, .036), 16); ball(bm, Vector((-.045, -R - .008, -.05)), (.015, .007, .016), 12)
    glint = add("Glint" + side, bm, "glint"); glint.parent = iris
    lid = grid_mesh("Lid" + side, lid_points(c, 1), 20, 6, "plain"); with_keys(lid, dict(half=lid_points(c, .5), open=lid_points(c, 0)))
    lash = grid_mesh("Lash" + side, lash_points(c, 1), 20, 6, "lash", True); with_keys(lash, dict(half=lash_points(c, .5), open=lash_points(c, 0)))
    face += [eye, iris, lid, lash]
    bm = bmesh.new()
    for i in range(25):
        t = i / 24; r = .062 * (.62 + .38 * smoothstep(0, .30, t)) * (1 - .58 * smoothstep(.50, 1, t))
        ball(bm, front(s * (.165 + .36 * t), .335 + .040 * math.sin(math.pi * (.25 + .50 * t)), .016), (r, r * .75, r), 12)
    brow = fuse(add("Brow" + side, bm, "hair"), .013, 6, .25); recentre(brow, front(s * .345, .37)); face.append(brow)

# ---------- mouth and teeth share their shape keys
NU, NV = 28, 8
def mouth_top(u, curve, drop): return -.475 - drop + curve * u * u
def mouth_points(width, curve, opening, drop=0):
    return [front(u * width, mouth_top(u, curve, drop) + .012 * (1 - u * u) - j / NV * (.030 * (1 - .7 * u * u) + opening * max(0, 1 - u * u) ** .50), .010)
            for j in range(NV + 1) for u in (2 * i / NU - 1 for i in range(NU + 1))]
def teeth_points(width, curve, opening, drop=0):
    out = []
    for j in range(NV + 1):
        for i in range(NU + 1):
            u = 2 * i / NU - 1; v = u * .90; gap = opening * max(0, 1 - v * v) ** .50
            out.append(front(v * width, mouth_top(v, curve, drop) - .004 - j / NV * min(.105, gap * .42) * (1 - u ** 8), .020 if opening else .004))
    return out
shapes = dict(smile=(.35, .085, .255), aa=(.22, .03, .24), oo=(.115, .0, .17, .02), ee=(.31, .06, .13))
closed = (.25, .065, .0)
mouth = grid_mesh("Mouth", mouth_points(*closed), NU, NV, "mouth")
deep, tongue = srgb("6e1216"), srgb("ee7469")
paint(mouth, lambda i, p: deep.lerp(tongue, smoothstep(.55, .85, (i // (NU + 1)) / NV) * smoothstep(.80, .35, abs(2 * (i % (NU + 1)) / NU - 1))))
with_keys(mouth, {k: mouth_points(*a) for k, a in shapes.items()})
teeth = grid_mesh("Teeth", teeth_points(*closed), NU, NV, "teeth"); with_keys(teeth, {k: teeth_points(*a) for k, a in shapes.items()})
face += [mouth, teeth]

bm = bmesh.new()
for s in (-1, 1):
    for i in range(24):
        t = i / 23; r = .052 * (.62 + .38 * smoothstep(0, .30, t)) * (1 - .62 * smoothstep(.55, 1, t))
        ball(bm, front(s * (.040 + .215 * t), -.352 - .058 * t ** 2, .002), (r * 1.2, r * .62, r), 14)
stache = fuse(add("Moustache", bm, "hair"), .012, 7, .3); face.append(stache)
# Chin beard: a few soft clumps pointing down, like the hair.
bm = bmesh.new()
for x, top, length, r0 in ((-.150, -.905, .17, .060), (-.080, -.875, .24, .072), (0, -.865, .28, .078), (.080, -.875, .24, .072), (.150, -.905, .17, .060)):
    for i in range(16):
        t = i / 15; z = top - length * t; r = r0 * (1 - .78 * t ** 2.2)
        hit, n, *_ = surface.ray_cast(Vector((x * (1 - .30 * t), -3, max(z, -1.07))), Vector((0, 1, 0)))
        ball(bm, hit + n * .004 + Vector((0, 0, min(0, z + 1.07))), (r, r * .70, r), 14)
beard = fuse(add("Beard", bm, "hair"), .015, 8, .3); face.append(beard)

# ---------- hair: a smooth cap and big separate locks, so creases stay crisp
def hairline(x, y):
    a = abs(math.atan2(x, -y)); f = .80
    side = f + (-.06 - f) * smoothstep(.85, 1.25, a); return side + (-.50 - side) * smoothstep(1.62, 2.2, a)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=220, v_segments=160, radius=1)
for v in bm.verts: v.co = head_shape(v.co, False) * 1.05
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < hairline(v.co.x, v.co.y)], context="VERTS")
cap = fuse(modify(add("Cap", bm, "hair"), ("SOLIDIFY", dict(thickness=.09, offset=-1))), .024, 12, .08)
def lock(start, end, width, thick, lift, flick=0):
    a, b = Vector(start).normalized(), Vector(end).normalized(); bm = bmesh.new(); n = 34
    for i in range(n + 1):
        f = i / n; d = a.slerp(b, f); ahead = a.slerp(b, min(1, f + .02)); behind = a.slerp(b, max(0, f - .02))
        t = (ahead - behind).normalized(); side = d.cross(t).normalized()
        k = smoothstep(-.30, .40, f) * (1 - smoothstep(.50, 1.06, f) ** 1.25 * .97)
        p = head_shape(d, False) * (1.03 + lift * math.sin(math.pi * min(1, f * .85 + .10))) + d * flick * smoothstep(.6, 1, f)
        ball(bm, p, (max(.012, width * k), .05, max(.012, thick * k)), 18, Matrix((side, t, d)).transposed())
    return fuse(add("Lock", bm, "hair"), .024, 6, .09)
locks = [lock(*a) for a in (
    ((.30, .35, .90), (-.95, .45, .15), .35, .19, .13), ((.36, .35, .90), (1.0, .35, .05), .33, .17, .10),
    ((.30, .00, 1.0), (-1.0, -.02, .16), .32, .20, .21), ((.36, .00, 1.0), (1.0, -.10, .10), .30, .18, .15),
    ((-.60, -.38, .75), (-1.0, -.32, -.08), .19, .11, .07), ((.66, -.40, .70), (1.0, -.34, -.08), .18, .10, .06),
    ((.30, -.34, .92), (-.98, -.42, .36), .27, .20, .24, .03), ((.38, -.36, .90), (.97, -.50, .26), .24, .16, .15, .02),
    ((.26, -.56, .78), (-.80, -.66, .56), .19, .16, .21, .04), ((.10, -.18, 1.0), (-.75, -.20, .80), .17, .15, .24, .04),
    # loose strands on the forehead
    ((.34, -.52, .82), (.60, -.86, .34), .085, .065, .10), ((.30, -.55, .80), (.36, -.92, .38), .055, .045, .11))]
bpy.ops.object.select_all(action="DESELECT")
for o in (cap, *locks): o.select_set(True)
bpy.context.view_layer.objects.active = cap; bpy.ops.object.join(); hair = cap; hair.data.validate(); hair.name = "Hair"; face.append(hair)

tops = [v.co.copy() for v in hair.data.vertices if v.co.z > .95 and v.normal.z > .5]
bm = bmesh.new()
for p in random.sample(tops, min(len(tops), 110)):
    r = random.uniform(.07, .12); ball(bm, p, (r, r, r * .6), 10)
snow = fuse(add("Snow", bm, "snow"), .03, 6, .12); recentre(snow, (0, 0, .75)); face.append(give_pivot(snow))

# ---------- floating hand
H = Vector((-1.02, -.95, -.86)); bm = bmesh.new(); ball(bm, H, (.20, .10, .20), 20)
for dx, l in ((-.135, .17), (-.045, .23), (.045, .24), (.135, .19)): capsule(bm, H + Vector((dx, 0, .10)), H + Vector((dx * 1.5, 0, .13 + l)), .060, .054, 6)
capsule(bm, H + Vector((.12, 0, -.05)), H + Vector((.31, -.02, .10)), .066, .056, 6)
hand = fuse(add("Hand", bm, "plain"), .018, 6, .12); recentre(hand, H + Vector((.08, 0, -.25))); give_pivot(hand)

pivot = bpy.data.objects.new("Head", None); scene.collection.objects.link(pivot); pivot.location = (0, .05, -.55)
bpy.context.view_layer.update()
for o in face: o.parent = pivot; o.matrix_parent_inverse = pivot.matrix_world.inverted()
print("TRIS", sum(len(p.vertices) - 2 for o in scene.objects if o.type == "MESH" for p in o.data.polygons))
bpy.ops.export_scene.gltf(filepath=sys.argv[-1], export_yup=True, export_morph=True, export_morph_normal=False, export_texcoords=False, export_animations=False)
