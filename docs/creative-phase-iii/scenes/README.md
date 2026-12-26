# The scenes behind the photographs

Every object, room and city on the site was modeled and lit for it, then rendered with Blender (Cycles). These are the sources, kept so that a picture can be taken again from another side, with other words on it, or larger. The site does not load anything from this folder.

- `still_<name>.py` makes `public/optic/still/<name>-wide` and `<name>-tall`. The other names say what they show: `law_wall`, `industry_house`, `backend_stack2`, `brand_wall`, `signpro_dawn` and so on.
- `lib/still.py` is the studio they share: the ground, the light, the lens, the materials, the finish.
- `city/` makes the 18 cities at dusk from public map data. `city/fetch.py` names the sources and `src/components/optic/market/credits.ts` prints them.

## To take a picture again

They ran with `bpy` 5.2.6 on Python 3.13, plus numpy and Pillow. The scenes read and write under `/work/ascervon`: make that folder, or a link to one, and copy this folder to `/work/ascervon/render/scenes`, with `lib` beside it.

```
./run.sh scenes/still_ecommerce-vase.py wide sketch     # a small one, seconds
./run.sh scenes/still_ecommerce-vase.py wide final      # the finished size, minutes
./run.sh scenes/still_ecommerce-vase.py near wide final # the second photograph: public/optic/still/ecommerce-vase-near
```

The eleven objects of the industry pages have a second photograph each, closer, from another side and in another light. The word `near` takes it; its camera and lamps stand in the line `if j.near:` of the scene, and `still_near_sheet.py` puts several of them on one sheet.

Some finished frames get one more step, a print curve or a lamp that falls off to the page’s ground: `still_finish.py <name>-wide` does it, once for each frame.

`sketches.sh` takes several small ones with different values and puts them on one sheet. Everything a scene lets you change stands in its first call, `T.job(...)`, and can be given on the command line as `name=value`.

Some scenes print words on paper, metal or a screen. Those textures (about 70 MB) are not kept here: scenes ending in `_sheet`, `_kit`, `_batch` or `_sign` draw them, and the rest are pictures of the site's own pages. The words come from the page the picture stands on, so if a page's figures change, its picture has to be taken again.
