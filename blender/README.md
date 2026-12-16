# Pip, the Owl Hours jelly owl

All forms, meshes, motion channels and materials were authored for Owl Hours. No downloaded meshes, third-party character designs, external textures, shaders or scripts are bundled. Pip has a sea-glass body, buttercream mask, five scallops, warm cheeks, twin ear tufts, glossy ink eyes and a small gold crescent with a star.

## Files and status

- docs/assets/owl.glb is the generated mobile asset. One mesh hierarchy contains seven clips and eight materials. The default view faces positive Z and uses positive Y as up. Orthographic height 3.72 keeps the widest gestures visible in a square frame. Increase the height on a narrow portrait canvas.
- blender/build_owl_glb.js builds the canonical asset without external packages. Its function returns a Uint8Array. It does not write any files by itself.
- blender/audit_owl_glb.js checks packing, indices, closed surfaces, normal vectors, transforms, animation time and loop endpoints. The original generated file passed these checks in a V8 runtime at 225,732 bytes, 56 nodes and 22,480 instanced triangles. A software projection of the mesh was inspected from the front.
- blender/build_owl.py builds the corresponding editable Blender scene procedurally from the packaged GLB. It reconstructs linked meshes, object pivots, selected transform keyframes, gel surfaces, a studio cove, camera and four area lights. Python reads the bundled packing only. It does not accept arbitrary third-party files.
- Blender was unavailable during preparation. The .blend build, Cycles still, PNG loop and optional Blender re-export have not been executed. The software projection does not validate those outputs.

## Build and inspect the web asset

Use a local Node.js installation and run commands from the package root. These commands assume CommonJS for .js files in the blender directory. If a parent package sets type to module, place a package.json declaring type commonjs in this directory. The second command creates a new file under web/assets and fails if the output already exists. Leave owl.glb untouched until you compare the result.

    node blender/audit_owl_glb.js
    node -e "const fs=require('node:fs');const {buildOwlGLB}=require('./blender/build_owl_glb.js');fs.writeFileSync('docs/assets/owl-rebuilt.glb',buildOwlGLB(),{flag:'wx'})"

The extensions for coat and transmission are optional. A reader supporting only core glTF physically based materials will show an opaque mint owl. Do not infer the appearance of a browser renderer from a Cycles render.

## Build an editable studio

Use Blender 4.5 LTS with Cycles in background mode, or test your installed later build. Run each command below from the project root. Substitute the path to the Blender executable for blender if necessary. Each output directory must be new. No files are deleted. The packaged owl must be present at docs/assets/owl.glb unless --owl supplies another path to your regenerated asset.

    blender -b --factory-startup --python-exit-code 1 -P blender/build_owl.py -- --out renders/pip-test --clip Idle --render still --samples 8 --size 320
    blender -b --factory-startup --python-exit-code 1 -P blender/build_owl.py -- --out renders/pip-wave --clip Wave --render still --phase 0.52 --studio --samples 96 --size 1280
    blender -b --factory-startup --python-exit-code 1 -P blender/build_owl.py -- --out renders/pip-loop --clip Dream --render loop --samples 64 --fps 30 --size 768

The script saves Pip-CLIP.blend. A still uses the requested fraction of the clip. The loop writes RGBA PNG frames and excludes the repeated endpoint. The transparent ground is hidden by default. Add --studio for an opaque backdrop. A still at a nonzero phase gives a clearer review of a reaction. Use --render none to save only the scene. Add --glb only with Blender's glTF exporter enabled to generate the currently selected single clip. That file differs from the seven-clip web asset.

## Art direction and movement

Idle breathes slowly. Bounce lifts and compresses with a small landing. Blink uses two eye closures. Tilt moves gently toward the response. Wave raises one flipper. Settle releases downward. Dream lowers both eyelids. Foot and ear rotations lag the main body. The squash deformation preserves the product of the three body scales. These motions are hand-designed and have no diagnostic meaning.

Favor a warm response for each answer, without a reward or penalty for sleep duration. Never play an energetic reaction over a safety warning. Let a tap interrupt the previous clip. Blend to a new gesture over approximately 120 ms and return to Idle on completion. With reduced motion enabled, use a single neutral pose and retain text feedback. Pause rendering on hidden tabs. Limit the pixel ratio on mobile devices. Check small eye details at the final displayed size.

The materials are editable under SeaGlass, Mint, Turquoise, Porcelain, Ink, Apricot, Honey and Gleam. Mesh instances are linked. Make a local mesh copy before sculpting one side independently. Adjust the selected clip in the Dope Sheet. Check seam continuity, ground penetration, any face or tuft intersections, the alpha edge on both light and dark backgrounds, and runtime on a physical low-end phone before release.

## Reference shelf

- [Principled BSDF](https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html) covers coat, transmission and subsurface inputs.
- [Blender color management](https://docs.blender.org/manual/en/4.5/render/color_management.html) documents the AgX view transform.
- [Blender Python export operator](https://docs.blender.org/api/4.5/bpy.ops.export_scene.html) lists exporter settings.
- [glTF IO for Blender](https://github.com/KhronosGroup/glTF-Blender-IO) is the upstream importer and exporter project. Use the exporter shipped with your Blender release.
- [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) is a separate conformance check to run locally before production release. No claim of Khronos validation is made.
