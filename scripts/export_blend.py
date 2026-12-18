"""Run with Blender in background mode, with autoexec disabled. Input is a copy."""
from pathlib import Path
import hashlib
import sys

import bpy
from mathutils import Matrix
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from export_720s import FINISHES, VEHICLE, material

CYCLES = "e7212849bdfc743dcf3effd0cf7635ebd37e72bb05f0b90471b67d37580cbe79"
EEVEE = "fce12ff5bdd1b45ebce8ec115ca5d111dbafa97edc3a17de0b7b99b422dddbc3"


def read_copy(path, expected):
    with path.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != expected:
            raise ValueError("Unexpected source, audit the geometry and shaders first")
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)


def hdr(name, path):
    scene = bpy.context.scene
    image = bpy.data.images[name + "_4k.hdr"]
    if not image.packed_file:
        raise ValueError("Missing embedded HDRI")
    image.scale(1024, 512)
    scene.render.image_settings.file_format = "HDR"
    scene.view_settings.view_transform = "Raw"
    image.save_render(filepath=str(path), scene=scene)


def finishes():
    # Reduce the live two-lobe Cycles shader to a single glTF lobe.
    tree = bpy.data.materials["McLaren"].node_tree
    color = tree.nodes["RGB.001"].outputs[0].default_value[:]
    factor = tree.nodes["Mix Shader"].inputs[0].default_value
    lobes = [tree.nodes[k].inputs for k in ("Principled BSDF", "Principled BSDF.001")]
    rough = sum(w * lobe["Roughness"].default_value for w, lobe in zip((1-factor, factor), lobes))
    mats = {name: material(name) for name in FINISHES}
    for key, mat in mats.items():
        nodes = mat.node_tree.nodes
        inputs = nodes["Principled BSDF"].inputs
        if key in ("BodyPaint", "MirrorStems", "Calipers", "McLaren.black"):
            inputs["Base Color"].default_value = (0, 0, 0, 1) if key == "McLaren.black" else color
            for field in ("Metallic", "Coat Weight", "Coat Roughness", "IOR"):
                inputs[field].default_value = lobes[0][field].default_value
            inputs["Roughness"].default_value = rough
        elif key in ("Rims", "Metal-gray-smaller.001", "plastic.black", "glass", "Metal-red"):
            original = "Metal-gray-smaller.001" if key == "Rims" else key
            shader = bpy.data.materials[original].node_tree.nodes["Principled BSDF"]
            for field in ("Base Color", "Metallic", "Roughness", "Coat Weight"):
                inputs[field].default_value = shader.inputs[field].default_value
        elif key in ("stand", "FrontPlaqueImage"):
            source = bpy.data.materials[key].node_tree.nodes["Image Texture"].image
            if not source.packed_file:
                raise ValueError("Missing embedded texture")
            tex = nodes.new("ShaderNodeTexImage")
            tex.image = source
            mat.node_tree.links.new(tex.outputs["Color"], inputs["Base Color"])
            inputs["Metallic"].default_value = 1 if key == "FrontPlaqueImage" else 0
            inputs["Roughness"].default_value = .5
            inputs["Coat Weight"].default_value = 0
    return mats


def array(items, key, size=1, dtype=np.int32):
    result = np.empty((len(items), size), dtype)
    items.foreach_get(key, result.ravel())
    return result if size > 1 else result.ravel()


def sidewalls(mesh):
    # The source tyre UVs collapse to (0,0). Project only tyre corners in a
    # polar chart. The radii bracket the sidewall between bead and tread.
    slots = array(mesh.polygons, "material_index")
    counts = array(mesh.polygons, "loop_total")
    mask = np.repeat(slots == mesh.materials.find("AV_Tyres"), counts)
    uv = array(mesh.uv_layers.active.data, "uv", 2, np.float32)
    if not mask.any() or np.any(uv[mask]):
        raise ValueError("Unexpected tyre UVs")
    points = array(mesh.vertices, "co", 3, np.float32)
    x, y, z = points[array(mesh.loops, "vertex_index")].T
    front = y < 0
    along = y - np.where(front, -1.09195, 1.331914)
    up = z - np.where(front, .327032, .323891)
    u = .5 + np.arctan2(along * np.sign(x), up) / (2*np.pi)
    # Use repeating UVs across the seam so a single face cannot span the map.
    start = array(mesh.polygons, "loop_start")
    spans = np.maximum.reduceat(u, start) - np.minimum.reduceat(u, start)
    u[(u < .5) & np.repeat(spans > .5, counts)] += 1
    uv[mask, 0] = u[mask]
    uv[mask, 1] = np.clip((np.hypot(along[mask], up[mask]) - .252) / .060, .01, .99)
    mesh.uv_layers.active.data.foreach_set("uv", uv.ravel())


def vehicle(output):
    mats = finishes()
    bpy.ops.object.select_all(action="DESELECT")
    graph = bpy.context.evaluated_depsgraph_get()
    parts = []
    for source, (name, overrides) in VEHICLE.items():
        obj = bpy.data.objects[source.split("_")[0]].evaluated_get(graph)
        mesh = bpy.data.meshes.new_from_object(obj, preserve_all_data_layers=True, depsgraph=graph)
        # Correct roundoff in the evaluated body vertex-group weights. Bail
        # out if validation touches topology. No rig or weights are exported.
        if name == "Body":
            counts = (len(mesh.vertices), len(mesh.polygons), len(mesh.loop_triangles))
            mesh.validate(clean_customdata=False)
            if counts != (len(mesh.vertices), len(mesh.polygons), len(mesh.loop_triangles)):
                raise ValueError("Body topology changed")
        mesh.transform(Matrix.Translation((0, .327266, .012468)) @ obj.matrix_world)
        for i, slot in enumerate(mesh.materials):
            mesh.materials[i] = mats[overrides.get(slot.name, slot.name)]
        if name == "Wheels":
            sidewalls(mesh)
        mesh.name = name
        mesh.update()
        parts.append(bpy.data.objects.new(name, mesh))
    for obj in parts:
        bpy.context.scene.collection.objects.link(obj)
        obj.select_set(True)
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(output), export_format="GLB", use_selection=True,
                              export_normals=True, export_texcoords=True, export_yup=True,
                              export_animations=False, export_image_format="AUTO")


if __name__ == "__main__":
    folder, out = [Path(a).resolve() for a in sys.argv[sys.argv.index("--")+1:]]
    out.mkdir(exist_ok=False)
    read_copy(folder / "Mclaren_final_eevee.blend", EEVEE)
    hdr("royal_esplanade", out / "esplanade.hdr")
    read_copy(folder / "Mclaren_final_cycles.blend", CYCLES)
    hdr("leadenhall_market", out / "market.hdr")
    image = bpy.data.images["pilot_tire_sidewall_blurred.png.000"]
    (out / "sidewall.png").write_bytes(image.packed_file.data)
    vehicle(out / "vehicle.glb")
