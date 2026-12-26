"""AMERGO approved character concept -> editable procedural 3D models.
Run: blender -b -t 4 --python build_mascots.py -- /path/to/output
"""
import bpy, math, sys, os
from mathutils import Vector
from math import sin, cos, pi
out = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else os.getcwd()
os.makedirs(out, exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def srgb(v): return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def mat(n,h,rough=.52):
    c=[srgb(int(h[i:i+2],16)/255) for i in (0,2,4)]
    m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough
    return m
violet=mat('Core violet 6D28D9','6D28D9'); deep=mat('Deep violet 4520A0','4520A0')
accent=mat('Lavender highlight','A77AF2'); ink=mat('Ink 17132E','17132E',.3); white=mat('Porcelain white','FFFFFF',.3)
iris=mat('Iris violet','2B135D',.24); tongue=mat('Tongue lavender','B998F7')
def assign(obj,m,parent=None):
    obj.data.materials.append(m)
    for p in obj.data.polygons:p.use_smooth=True
    if parent:obj.parent=parent
    return obj
def sphere(n,loc,scale,m,parent,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=loc)
    o=bpy.context.object;o.name=n;o.scale=scale;o.rotation_euler=rot;return assign(o,m,parent)
def body(n,loc,scale,m,parent,pear):
    o=sphere(n,loc,scale,m,parent)
    if pear:
        for v in o.data.vertices:
            z=v.co.z; f=1-.25*z
            v.co.x*=f; v.co.y*=f
            if z<-.65:v.co.z=-.65+(z+.65)*.65
    return o
def fin(n,points,widths,m,parent):
    # tapered curved petal, cross sections normal to centerline in XZ plane
    verts=[];faces=[];sides=20
    for i,(x,y,z) in enumerate(points):
        a=Vector(points[max(0,i-1)]);b=Vector(points[min(i+1,len(points)-1)]);t=(b-a).normalized()
        u=Vector((0,1,0));v=t.cross(u).normalized()
        w,d=widths[i]
        for j in range(sides):
            ang=2*pi*j/sides; p=Vector((x,y,z))+v*(w*cos(ang))+u*(d*sin(ang));verts.append(tuple(p))
    for i in range(len(points)-1):
        for j in range(sides):a=i*sides+j;b=i*sides+(j+1)%sides;faces.append((a,b,b+sides,a+sides))
    faces.append(tuple(reversed(range(sides))));faces.append(tuple((len(points)-1)*sides+j for j in range(sides)))
    mesh=bpy.data.meshes.new(n);mesh.from_pydata(verts,[],faces);mesh.update()
    o=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(o);assign(o,m,parent)
    s=o.modifiers.new('Soft sculpt','SUBSURF');s.levels=2;s.render_levels=2
    return o
def make(name,x,small=False):
    root=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(root)
    main=deep if small else violet; trim=violet if small else deep
    if not small:
        body('AMERO_Body',(0,0,1.13),(.94,.64,1.15),main,root,True)
        fin('AMERO_Crest',[(.05,.08,1.9),(-.12,.09,2.16),(-.22,.10,2.46),(-.11,.10,2.8)],[(.46,.32),(.38,.25),(.20,.14),(.015,.015)],main,root)
        fin('AMERO_BackFin',[(-.25,.17,1.85),(-.60,.20,2.03),(-.97,.21,2.05),(-1.18,.20,2.12)],[(.34,.24),(.28,.18),(.13,.09),(.012,.012)],trim,root)
        for s in (-1,1):
            sphere('Arm_L' if s<0 else 'Arm_R',(s*.86,-.025,1.10),(.36,.26,.25),main,root,(0,s*-.4,0))
            sphere('Foot_L' if s<0 else 'Foot_R',(s*.42,-.04,.22),(.34,.40,.18),trim,root)
        eye_x=.33; eye_z=1.51; eye_y=-.54; eye_scale=(.305,.15,.36); pup=(.145,.073,.19); mouth_z=1.01; mouth_y=-.65
    else:
        body('GOGO_Body',(0,0,.89),(.73,.55,.75),main,root,False)
        fin('GOGO_SweptCrest',[(-.34,.01,1.42),(-.03,.02,1.60),(.35,.02,1.70),(.58,.03,1.98)],[(.28,.20),(.30,.22),(.20,.14),(.014,.014)],trim,root)
        sphere('GOGO_BackCurl',(-.45,.13,1.53),(.20,.15,.28),trim,root,(0,-.35,0))
        for s in (-1,1):
            sphere('Arm_L' if s<0 else 'Arm_R',(s*.68,0,.89),(.26,.18,.19),main,root,(0,s*-.6,0))
            sphere('Foot_L' if s<0 else 'Foot_R',(s*.37,-.02,.26),(.23,.29,.17),trim,root,(0,s*.3,0))
        eye_x=.26;eye_z=1.04;eye_y=-.48;eye_scale=(.23,.12,.29);pup=(.112,.063,.15);mouth_z=.65;mouth_y=-.49
    for s in (-1,1):
        side='L' if s<0 else 'R'
        sphere(name+'_Eye_'+side,(s*eye_x,eye_y,eye_z+(s*.025)),eye_scale,white,root,(0,s*.08,0))
        sphere(name+'_Pupil_'+side,(s*eye_x+.045,eye_y-eye_scale[1]-.012,eye_z+.035),pup,iris,root)
        sphere(name+'_Glint_'+side,(s*eye_x+.085,eye_y-eye_scale[1]-.075,eye_z+.11),(.039,.019,.047),white,root)
        fin(name+'_Brow_'+side,[(s*eye_x-.145,eye_y+.015,eye_z+eye_scale[2]+.055),(s*eye_x-.06,eye_y-.015,eye_z+eye_scale[2]+.12),(s*eye_x+.045,eye_y-.015,eye_z+eye_scale[2]+.12),(s*eye_x+.145,eye_y+.015,eye_z+eye_scale[2]+.065)],[(.012,.013),(.043,.037),(.043,.037),(.012,.013)],ink,root)
    mouth=sphere(name+'_Mouth',(0,mouth_y,mouth_z),(.235 if not small else .18,.07,.18 if not small else .14),ink,root)
    for v in mouth.data.vertices:
        x,z=v.co.x,v.co.z;v.co.x*=1+.32*z;v.co.z+=.32*x*x
    sphere(name+'_Tongue',(0,mouth_y-.062,mouth_z-.07),(.123 if not small else .088,.032,.06),tongue,root)
    root.location=(x,0,0)
    return root
a=make('AMERO',-1.43);g=make('GOGO',1.55,True)
# camera and neutral studio
floor=mat('Studio backdrop','F5F3FB',.75)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0));assign(bpy.context.object,floor)
def target(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,power,size):
    d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size
    o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=loc;target(o,(0,0,1))
light('Key',(-4,-6,7),570,5);light('Fill',(4,-4,4),370,4);light('Rim',(1,4,6),580,4)
bpy.ops.object.camera_add(location=(0,-9,3.3));cam=bpy.context.object;target(cam,(0,0,1.26));cam.data.type='ORTHO';cam.data.ortho_scale=6.6
s=bpy.context.scene;s.camera=cam;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False
s.render.resolution_x=1000;s.render.resolution_y=650;s.render.resolution_percentage=100
s.world.color=(.65,.65,.65);s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=.15
s.render.image_settings.file_format='PNG';s.render.filepath=os.path.join(out,'AMERGO_Mascots_Preview.png')
# Separate portable mesh exports, naming face parts allows animation by app.
for root in (a,g):
    bpy.ops.object.select_all(action='DESELECT')
    root.select_set(True)
    for child in root.children_recursive:child.select_set(True)
    old=root.location.copy();root.location=(0,0,0)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out,root.name+'.glb'),use_selection=True,export_format='GLB',export_apply=True)
    root.location=old
# Keep editable scene and all object names.
a.location=(-1.43,0,0); g.location=(1.55,0,0); bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'AMERGO_Mascots.blend'))
bpy.ops.render.render(write_still=True)
