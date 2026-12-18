"""Export only the vehicle from the audited OBJ copy with provisional PBR finishes."""
import hashlib
from pathlib import Path
import sys

import bpy

OBJ_SHA = "7855aa3647814e5c57f7049a450acba24a02e82530b6cfb13f03047e74e1d983"

# Per-object overrides are essential: McLaren is also used for the calipers
# and stage. The badge geometry is in a separate mesh called stand.001_stand.
VEHICLE = {
    "Plane.022_Plane.010": ("MirrorsTrim", {"McLaren": "MirrorStems"}),
    "Plane.030_Plane.005": ("Body", {"McLaren": "BodyPaint"}),
    "Plane.031_Plane.035": ("Wheels", {"McLaren": "Calipers", "Metal-gray-smaller.001": "Rims"}),
    "Plane.034_Plane.004": ("Indicators", {}),
    "Plane.037_Plane.003": ("Details", {}),
    "Plane.042_Plane.002": ("Grilles", {}),
    "stand.001_stand": ("Badges", {}),
}
STAGE = {"emissions_Plane.057", "frame.lamps.001_Cylinder.001", "frame_Cube", "stand_Plane.039"}

# sRGB, metalness, roughness, clearcoat. No original MTL or maps were supplied.
FINISHES = {
    "BodyPaint": ("ff7307", .48, .26, 1),
    "MirrorStems": ("ff7307", .48, .26, 1),
    "McLaren.black": ("181a1e", .45, .23, .8),
    "mirrors": ("e1e8ed", 1, .04, 0),
    "glass": ("10171d", .39, .12, .9),
    "glass.headlights": ("8997a4", .15, .1, .7),
    "headights.emissions": ("e0ecff", .6, .17, .25),
    "plastic.black": ("202124", .15, .44, 0),
    "Metal-gray-smaller.001": ("b2b3b6", .95, .24, 0),
    "FrontPlaqueImage": ("181a1c", .22, .39, 0),
    "backights.emissions": ("d00409", .27, .2, .9),
    "backights.off": ("730206", .38, .23, .8),
    "Tyres": ("242426", .01, .68, 0),
    "Rims": ("a1a3a7", .94, .25, .3),
    "Metal-brake_discs": ("767370", .82, .48, 0),
    "Calipers": ("fa4214", .43, .29, .55),
    "side_indicators": ("ff6610", .3, .2, .4),
    "Metal-red": ("ea1a09", .36, .26, .6),
    "stand": ("121212", .4, .25, .4),
}


def linear(hex_color):
    def channel(x):
        return x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4
    return tuple(channel(x / 255) for x in bytes.fromhex(hex_color)) + (1,)


def material(name):
    color, metal, rough, coat = FINISHES[name]
    m = bpy.data.materials.new("AV_" + name)
    m.use_nodes = True
    inputs = m.node_tree.nodes.get("Principled BSDF").inputs
    inputs["Base Color"].default_value = linear(color)
    inputs["Metallic"].default_value = metal
    inputs["Roughness"].default_value = rough
    inputs["Coat Weight"].default_value = coat
    inputs["Coat Roughness"].default_value = .12
    if name == "glass.headlights":
        inputs["Alpha"].default_value = .16
        m.surface_render_method = 'BLENDED'
    return m


def build(source):
    with source.open("rb") as obj:
        if hashlib.file_digest(obj, 'sha256').hexdigest() != OBJ_SHA:
            raise ValueError("The material mapping only applies to the audited OBJ")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.obj_import(filepath=str(source), validate_meshes=True)
    if set(bpy.context.scene.objects.keys()) != set(VEHICLE) | STAGE:
        raise ValueError("Unexpected source hierarchy")
    mats = {name: material(name) for name in FINISHES}
    for name in STAGE:
        bpy.data.objects.remove(bpy.data.objects[name], do_unlink=True)
    for name, (part, overrides) in VEHICLE.items():
        obj = bpy.data.objects[name]
        obj.name = obj.data.name = part
        for slot in obj.material_slots:
            slot.material = mats[overrides.get(slot.name, slot.name)]
        # OBJ is Y up and faces +Z. Translate all parts together in Blender coordinates.
        obj.location = (0, .327266, .012468)
    bpy.context.view_layer.update()


if __name__ == "__main__":
    src, dest = [Path(a).resolve() for a in sys.argv[sys.argv.index("--")+1:]]
    if dest.exists() or dest.suffix != ".glb":
        raise ValueError("Specify a new .glb file")
    build(src)
    bpy.ops.export_scene.gltf(filepath=str(dest), export_format="GLB",
                              export_normals=True, export_texcoords=True,
                              export_yup=True, export_animations=False)
