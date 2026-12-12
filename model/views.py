from mathutils import Vector
import bpy
camera=bpy.data.objects.new('ReviewCam',bpy.data.cameras.new('Proof'));scene.collection.objects.link(camera);scene.camera=camera
scene.render.resolution_percentage=100;scene.render.resolution_x=640;scene.render.resolution_y=420;scene.render.engine='BLENDER_WORKBENCH'
s=scene.display.shading;s.light='STUDIO';s.color_type='SINGLE';s.show_cavity=True;s.cavity_type='BOTH';s.show_object_outline=False
for name,xyz in [('front',(0,8,1.05)),('side',(8,0,1.05)),('top',(0,.001,9)),('hero',(-5.1,6.1,3.3)),('wire',(-5.1,-6.1,3.3)),('reflect',(4.1,-6.1,2.4))]:
    camera.location=xyz;camera.rotation_euler=(Vector((0,-.09,1.05))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO' if name in ['front','side','top'] else 'PERSP';camera.data.ortho_scale=8.1 if name=='top' else 5.7;camera.data.lens=46
    s.color_type='MATERIAL' if name=='reflect' else 'SINGLE';s.show_specular_highlight=True
    if name=='hero':s.light='MATCAP'
    if name=='wire':
        s.light='STUDIO'
        for o in col.objects:o.show_wire=True;o.show_all_edges=True
    if name=='reflect':
        for o in col.objects:o.show_wire=False;o.show_all_edges=False
    scene.render.filepath=str(tmp/(phase+'_'+name+'.png'));bpy.ops.render.render(write_still=True)
scene.camera=None;bpy.data.objects.remove(camera,do_unlink=True)
