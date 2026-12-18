"""blender -b --factory-startup --disable-autoexec -t 2 -P scripts/audit.py -- path/to/copy.blend"""
import bpy
import json
import sys
from pathlib import Path

path = Path(sys.argv[sys.argv.index("--")+1]).resolve(strict=True)
if path.suffix.lower() == ".blend":
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    importer = {".obj": bpy.ops.wm.obj_import, ".fbx": bpy.ops.import_scene.fbx,
                ".glb": bpy.ops.import_scene.gltf}[path.suffix.lower()]
    importer(filepath=str(path))
meshes = []
for obj in bpy.context.scene.objects:
    if obj.type != "MESH":
        continue
    m = obj.data
    meshes.append(dict(name=obj.name, data=m.name, faces=len(m.polygons),
                       vertices=len(m.vertices), triangles=len(m.loop_triangles),
                       uv=len(m.uv_layers), scale=list(obj.scale),
                       materials=[s.name for s in obj.material_slots]))
print(json.dumps(dict(file=path.name, blender=bpy.app.version_string,
                      mesh_instances=len(meshes), meshes=meshes,
                      triangles=sum(m["triangles"] for m in meshes),
                      materials=len(bpy.data.materials),
                      images=[dict(name=i.name, packed=bool(i.packed_file),
                                   missing=i.source=="FILE" and not i.packed_file and not Path(bpy.path.abspath(i.filepath)).is_file())
                              for i in bpy.data.images]),ensure_ascii=False))
