# The 3D objects and Bull Run's 3D world

Objects (images/obj/*.webp) are modelled in code and rendered with Blender's Python package. Nothing here is loaded by the site.

    pip install bpy scikit-image scipy pillow numpy
    cd _build/objects
    python3 things.py risk plan        # one or more names; no names = all
    python3 things2.py hero sheet-uk   # sheets, hero, duel, stampede, blitz
    cd ../.. && python3 _build/objects/webp.py   # trims, fades the shadow edge, writes images/obj

- `stage.py` lights and camera, `sdf.py` + `beasts.py` the bull and bear, `things.py` / `things2.py` the objects (one function each).
- The scripts read and write in /tmp/w3; change that path at the top if you work elsewhere.
- Palette: cream, deep green, brass, a little oxblood. Bronze only for the bull and bear.

Bull Run's 3D layer: source `_build/bullrun3d.src.js`, models `_build/models.json` (written by `export.py`).
Build: `npm i three@0.180 esbuild`, then `bundle3d.sh` (sets NODE_PATH) writes `/bullrun-3d.js`. Raise its version in the loader at the end of bullrun.js.
