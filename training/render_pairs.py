"""Paired training data for spec 008: a flat control chart and a path-traced render of the same numbers.

The camera is orthographic and dead front, so a bar's top edge lands on the same pixel row in both images.
    pip install bpy numpy pillow
    python render_pairs.py --out pairs --count 2000 --split train
"""
import argparse, json, math, random, sys
from pathlib import Path

import bpy
from mathutils import Vector
from PIL import Image, ImageDraw
from fidelity import error

W, H, BASE = 768, 1024, 860
# name: (prompt words, base colour, roughness, metallic, transmission)
TRAIN = {
    "glass": ("translucent blue glass blocks", (0.12, 0.38, 0.85), 0.04, 0.0, 0.9),
    "gold": ("brushed gold metal blocks", (0.83, 0.55, 0.14), 0.32, 1.0, 0.0),
    "clay": ("soft matte clay blocks", (0.72, 0.24, 0.13), 0.95, 0.0, 0.0),
    "plastic": ("glossy green plastic blocks", (0.03, 0.42, 0.19), 0.12, 0.0, 0.0),
    "steel": ("polished steel blocks", (0.55, 0.57, 0.6), 0.16, 1.0, 0.0),
}
# never used in training, to test whether the model generalises to new materials
HELD_OUT = {
    "ceramic": ("glazed teal ceramic blocks", (0.02, 0.30, 0.32), 0.07, 0.0, 0.0),
    "copper": ("brushed copper metal blocks", (0.75, 0.30, 0.17), 0.35, 1.0, 0.0),
}
BACKDROPS = {
    "midnight blue": (0.012, 0.022, 0.07), "charcoal": (0.035, 0.037, 0.042), "warm cream": (0.8, 0.68, 0.5),
    "blush pink": (0.78, 0.42, 0.4), "sage green": (0.22, 0.34, 0.24),
}
PROMPT = ("Turn each blue bar into {}. Keep every bar's position, width and height exactly the same. "
          "Seamless {} studio backdrop, soft shadows, product photography. No text.")


def chart(seed):
    r = random.Random(seed)
    n = r.randint(3, 5)
    values = [r.randint(15, 100) for _ in range(n)]
    slot = (W - 128) // n
    boxes = [(64 + i * slot + slot // 5, BASE - int(560 * v / max(values)), 64 + (i + 1) * slot - slot // 5, BASE)
             for i, v in enumerate(values)]
    image = Image.new("RGB", (W, H), (236, 234, 230))
    draw = ImageDraw.Draw(image)
    for left, top, right, base in boxes:
        draw.rectangle((left, top, right - 1, base - 1), fill=(40, 110, 200))
    return image, boxes


def material(name, colour, roughness, metallic, transmission):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    node = m.node_tree.nodes["Principled BSDF"]
    for key, value in [("Base Color", (*colour, 1)), ("Roughness", roughness), ("Metallic", metallic),
                       ("Transmission Weight", transmission)]:
        node.inputs[key].default_value = value
    return m


def block(left, right, bottom, top, depth, mat, bevel):
    """A box given in image pixels (x right, y down), 100 px to one world unit."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=((left + right) / 200, 0, H / 100 - (top + bottom) / 200))
    cube = bpy.context.object
    cube.scale = ((right - left) / 100, depth, (bottom - top) / 100)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    cube.data.materials.append(mat)
    modifier = cube.modifiers.new("bevel", "BEVEL")
    modifier.width, modifier.segments = bevel, 3


def pillar(left, right, bottom, top, mat, shape):
    """An upright prism with a round or rounded footprint: curved sides catch light, the top edge stays on its row."""
    half = (right - left) / 200
    radius = half if shape == "cylinder" else half * 0.45
    ring = []
    for quarter, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for k in range(17):
            angle = (quarter + k / 16) * math.pi / 2
            ring.append((sx * (half - radius) + radius * math.cos(angle), sy * (half - radius) + radius * math.sin(angle)))
    low, high, n = H / 100 - bottom / 100, H / 100 - top / 100, len(ring)
    points = [(x, y, low) for x, y in ring] + [(x, y, high) for x, y in ring]
    sides = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    mesh = bpy.data.meshes.new("pillar")
    mesh.from_pydata(points, [], sides + [tuple(range(n))[::-1], tuple(range(n, 2 * n))])
    for face in mesh.polygons:
        face.use_smooth = len(face.vertices) == 4
    mesh.materials.append(mat)
    obj = bpy.data.objects.new("pillar", mesh)
    obj.location.x = (left + right) / 200
    bpy.context.scene.collection.objects.link(obj)


def lamp(location, size_x, size_y, energy, colour=(1, 1, 1)):
    """A softbox aimed at the middle of the chart."""
    light = bpy.data.lights.new("softbox", "AREA")
    light.shape, light.size, light.size_y = "RECTANGLE", size_x, size_y
    light.energy, light.color = energy, colour
    obj = bpy.data.objects.new("softbox", light)
    obj.location = location
    obj.rotation_euler = (Vector((W / 200, 0, H / 200)) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(obj)


def render(boxes, style, backdrop, seed, path, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    r = random.Random(seed)
    scene.render.engine = "CYCLES"
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.seed = samples, True, seed
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
        except TypeError:
            continue
        prefs.get_devices()
        if any(d.type == backend for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == backend
            scene.cycles.device = "GPU"
            break
    scene.render.resolution_x, scene.render.resolution_y = W, H
    scene.view_settings.view_transform = "Standard"

    camera = bpy.data.cameras.new("camera")
    camera.type, camera.ortho_scale = "ORTHO", H / 100
    eye = bpy.data.objects.new("camera", camera)
    eye.location, eye.rotation_euler = (W / 200, -20, H / 200), (1.5707963, 0, 0)
    scene.collection.objects.link(eye)
    scene.camera = eye

    mat = material("bar", *style[1:])
    shape = r.choice(["cylinder", "rounded"])
    for left, top, right, base in boxes:
        pillar(left, right, base, top, mat, shape)
    shade = BACKDROPS[backdrop]
    wall = material("wall", shade, 0.85, 0.0, 0.0)
    block(-300, W + 300, H + 300, -300, 0.1, wall, 0.0)
    bpy.context.object.location.y = 2.2
    plinth = material("plinth", tuple(c * 0.5 for c in shade), 0.18, 0.0, 0.0)
    block(24, W - 24, BASE + 54, BASE, 2.0, plinth, 0.06)

    world = bpy.data.worlds.new("world")
    scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes["Background"]
    background.inputs["Color"].default_value = (0.75, 0.8, 0.9, 1)
    background.inputs["Strength"].default_value = 0.25
    side = r.choice([-1, 1])  # which side the key light comes from
    lamp((W / 200 + side * 7, -7, 12), 4, 4, r.uniform(900, 1200))
    lamp((W / 200 - side * 8, -5, 5), 1.0, 9, r.uniform(350, 500), (0.75, 0.85, 1.0))
    lamp((W / 200 + side * 6, -4, 4), 0.6, 9, r.uniform(200, 320), (1.0, 0.88, 0.72))
    lamp((W / 200 - side * 3, -1.5, 14), 3.0, 3.0, r.uniform(500, 800))  # wash on the wall, kept out of frame

    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--out", default="pairs")
    p.add_argument("--count", type=int, default=8)
    p.add_argument("--split", choices=["train", "test"], default="train")
    p.add_argument("--samples", type=int, default=64)
    a = p.parse_args()
    out = Path(a.out) / a.split
    out.mkdir(parents=True, exist_ok=True)
    styles = TRAIN if a.split == "train" else {**TRAIN, **HELD_OUT}
    first = 100_000 if a.split == "train" else 900_000  # test values never overlap training values
    with open(out / "meta.jsonl", "a") as meta:
        for i in range(a.count):
            seed, name = first + i, list(styles)[i % len(styles)]
            control, boxes = chart(seed)
            target = (out / f"{seed}-target.png").resolve()
            if target.exists():
                continue  # resumable across Kaggle sessions
            control.save(out / f"{seed}-control.png")
            backdrop = random.Random(seed * 7 + 1).choice(list(BACKDROPS))
            render(boxes, styles[name], backdrop, seed, target, a.samples)
            worst, mean = error(Image.open(target), boxes)
            row = {"seed": seed, "style": name, "backdrop": backdrop, "prompt": PROMPT.format(styles[name][0], backdrop), "boxes": boxes,
                   "worst": round(worst, 4), "mean": round(mean, 4)}
            meta.write(json.dumps(row) + "\n")
            meta.flush()
            print(seed, name, "bar-top error", row["worst"])


if __name__ == "__main__":
    sys.exit(main())
