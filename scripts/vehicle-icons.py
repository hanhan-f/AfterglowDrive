"""Render the four F-series garage thumbnails from the single-car scenes."""
import bpy
from pathlib import Path
from mathutils import Vector

root=Path(__file__).resolve().parents[1]
for kind,scale,height in [('ambulance',6.78,1.34),('truck',8.26,1.53),('nitro',5.34,.65),('stunt',4.94,.90)]:
    bpy.ops.wm.open_mainfile(filepath=str(root/'src/art/vehicles'/(kind+'.blend')))
    scene=bpy.context.scene
    bpy.data.objects['Floor'].hide_render=True
    scene.render.film_transparent=True
    scene.render.image_settings.color_mode='RGBA'
    scene.render.resolution_x=288
    scene.render.resolution_y=160
    scene.camera.data.type='ORTHO'
    scene.camera.data.ortho_scale=scale
    target=Vector((0,0,height))
    scene.camera.location=target+Vector((10,6,4.25))
    scene.camera.rotation_euler=(target-scene.camera.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(root/'garage'/('f-'+kind+'.png'))
    bpy.ops.render.render(write_still=True)
