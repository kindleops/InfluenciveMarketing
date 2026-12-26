# A city at dusk, from public data

One table (`cities.json`) and a few small scripts make three pictures of any American city: `dusk-wide` (2400 x 1350), `dusk-tall` (1100 x 1600) and `day` (1600 x 2000), and one JSON file with the places in them. Film, sky, lamps and water are Austin's and are not to be changed. All seventeen are finished (25 December 2026): `public/optic/cities/<slug>/`, `work/cities/<slug>.json`, and the PNGs in `out/<slug>/`. The arrays were deleted to save the disk; the street files in `data/<slug>/tl` stay, so `prepare.sh` is quicker the second time.

## One city, step by step (about ten minutes, most of it waiting)

    cd /work/ascervon/geo/city
    ./run.sh layout.py denver wide out/a.png                       # the diagram of the camera in the table (seconds, no download)
    ./run.sh layout.py denver wide out/a.png 39.2,-105,13,350,-10,34 39.3,-105,12,345,-10,36     # or compare up to six
    ./run.sh layout.py denver tall out/b.png
    #  write the chosen cameras into cities.json, then:
    ./prepare.sh denver                                            # download + ground + lamps, 1 to 4 minutes, in the background
    ./run.sh dusk.py denver wide 800 out/denver/p1.png             # preview, 10 seconds
    ./run.sh dusk.py denver wide 2400 out/denver/c1.png win=1100,500   # a piece of 800 x 450 of the final, close up, no lock needed
    ./run.sh dusk.py denver tall 550 out/denver/t1.png
    ./run.sh day.py denver 640 out/denver/d1.png
    ./final.sh denver                                              # all three under the shared lock, then AVIF and WebP into public/optic/cities/denver
    ./run.sh places.py denver                                      # writes work/cities/denver.json and prints it
    rm -rf data/denver/{dem,lum,water}*.npz data/denver/{lights,roads}.npz data/denver/lit*   # when approved; keep out/denver/*.png and data/denver/tl

`final.sh denver wide` makes one picture only. `run.sh` waits for 2.2 GB of free memory, runs at nice 15 with three threads and prints the peak. Peaks: previews 0.5 to 0.9 GB, finals below 2 GB. The lock is often held for a long time by the photographers: start the finals in the background and prepare the next city.

Shorter, for several cities:

    ../venv/bin/python setc.py denver 'wide=[39.2,-104.98,13,350,-10,34]' light.lamp=2e-4   # change the table (dotted keys, JSON values, key=- deletes)
    ./pre.sh denver            # prepare and the three small previews (pre.sh denver again: previews only)
    ../venv/bin/python pv.py denver      # the three previews side by side: out/view/denver.png
    ./fin.sh denver            # lamps, finals, JSON
    ./queue.sh &               # finals one after another: append slugs to out/finals.txt, the word end stops it
    ./clean.sh denver          # deletes the arrays of an approved city
    ../venv/bin/python sheet.py out.png 900 2 a.png b.webp ...   # pictures side by side

## The table

- `center`; `towns` (name to lat, lon: downtown, not the centroid of the municipality; order = who gets the place for the name first); `areas` (counties, for the page if it wants them).
- `road.names`: spelled as in TIGER; blanks and case do not matter (`I-94`, `US Hwy 101`). Only primary and secondary roads count. `road.label`, and `road.at` {wide|tall|day: [lat, lon, side]} where its label stands if the automatic place is poor. `road.clip` [lon0, lon1, lat0, lat1] keeps the peach to a part of the road. `road.join` {name: [lon0, lon1, lat0, lat1]} closes a gap where the road runs through an interchange under another name (Chicago, I-94 at I-80).
- **One line of peach.** `road.cut` [[lon0, lon1, lat0, lat1], ...] takes the peach off a spur or a far end that breaks into dashes at the horizon (I-45 beyond Huntsville). San Francisco needs `join` and `cut`: US-101 runs over 13th Street, South Van Ness, Van Ness and Lombard, and the name James Lick Freeway also covers I-80. Two numbers make a tangle: Chicago has I-94 only, and its label "I-90 / I-94" stands where both share the road.
- `wide`, `tall`: lat, lon, altitude km, azimuth, pitch, vertical field of view. `day`: lon0, lon1, lat0, lat1; the height is corrected to 4:5 around the middle.
- `light.lamp`: the exposure of the lamps only. This is the one number to tune per city: the sum of all streets in view differs by six. Chicago 1.0e-4 (with `porch` and `even` below), Miami 1.3e-4, Seattle 2.2e-4, Atlanta 2.5e-4, Austin 6.6e-4. Too high: the streets melt into an ice field. Too low: gray dust. The peach road does not depend on it.
- `heart` [[lat, lon, sigma km, gain], ...]: lamps near downtown are brighter (offices and signs are not in a road file). A tight one (about 2 km, gain 2 to 9) and a wide one (11 to 14 km, gain about 1); extra ones for lit beaches. It never adds a lamp, it only makes existing ones brighter. A negative gain burns in lights that would stand under the headline (Bremerton, Newnan). After a change run `lights.py` again (seconds).
- `porch`, `even` (1 by default): in a very dense grid the thousands of porch lamps become static. Chicago has .25 and .5: fewer porches, more equal street lamps, so the grid stays a grid.
- `beyond`: 1 where the horizon is open sea. `levels` [[lat0, lon0, lat1, lon1, metres]]: a great lake whose bed is in the elevation data. `dem_max` (metres): cuts false spikes in flat country (Florida has them). `floor`: lowest ground, 0 by default (Death Valley would need less).
- `print`: the ink of the day sheet: `town`, `country` (street gray), `water` (0.6 for open sea, 0.75 otherwise, 1 for small lakes), `ve` (height exaggeration: 8 plains, 3 hills as around Atlanta, 2.2 where real mountains stand in the sheet as in Seattle; 1.7 to 2 for Los Angeles, San Diego, Denver, Phoenix, 2.4 San Francisco, 3 to 5 for the east and Texas; too much makes purple blots and breaks the 180 KB); where every lane of the country is in the files (Boston, Dallas, Washington) `country` .11 to .12 keeps the paper light.
- `waters`: name to [lat, lon], or per picture {"wide": {"pct": [x, y]}, "tall": ..., "day": [lat, lon]}. `alt`: one plain sentence per picture; places.py complains when it is missing.

## Judging

Horizon at 30 to 34 parts (pitch about -9.5 at 12 km with a field of 34, -11.7 at 20 km); 43 to 44 in the tall one. The camera stands 25 to 50 km before the city at 11 to 14 km; higher (16 to 20) only for a ring road. Farther than 60 km a city turns to mush. More calm on the left: turn the azimuth to the left. If a wide view has its left full of suburbs, walk around the city: Atlanta is seen from the southeast because from the south Marietta stood under the headline.

## Views that beat the first idea

- new-york: nearer (58 km instead of 70), Manhattan has two tight hearts, `porch` .25 and `even` .5 as in Chicago.
- philadelphia: from the northeast over New Jersey, looking southwest. The Pine Barrens are dark under the headline and the Delaware runs through the picture. From Chester County Wilmington outshone the center.
- minneapolis: from the northwest; I-94 enters at the lower right and passes through both cities.
- phoenix: I-10 from the south, not Loop 101 (an open ring). South Mountain stands dark in the grid.
- houston (done twice): wide from the woods to the north, looking south, so that forest and Lake Houston lie under the headline and I-45 runs to Galveston and the Gulf. From the coast the western suburbs filled the left side. The tall one still looks north from the coast.
- charlotte (done twice): from the southwest, so that I-77 makes a diagonal from the lower right; from the south the road stood in the middle of the frame.
- washington-dc: 17 km high and a little farther back, or the Beltway touches the edge of the frame.
- Negative hearts keep the headline side calm: Manassas, Kingwood, Gastonia and York, and North Island (San Diego), whose naval base has very dense lanes.

## What is behind it

`city.py` shared (table, projections, shapefiles, "what does the camera see"); `cam.py` and `terrain.py` as in Austin; `fetch.py` finds the counties in view by itself (240 km) and loads TIGER roads and waters, elevation z10 far and z12 near, orthoimagery z10, z12 and z13 for the nearest ground; `prep.py` joins roads, burns the water (Census areas; the sea = outside every county and not above 0 m; islands stay islands); `lights.py` lamps; `dusk.py` the picture; `day.py` the sheet; `places.py` the JSON. `nat/` holds the nation-wide files.

Additions to Austin's picture, all small: open water has a faint wind pattern (`swell`, .75; `swell=0` turns it off) so that a sea is not a flat tint; the top edge and the lower left corner run into #08080b (`edge`); half a step of noise against banding.

Traps: at preview size a mountain horizon looks stepped; at 2400 it is smooth. `places.py` needs `roads.npz` (`prep.py <slug> roads` makes it from the street files alone) and uses `level` (km, 0) for the ground when the elevation is deleted. Change of a camera by more than a few km or degrees means `prepare.sh` again, or the new part of the view is empty and dark. Mexico and Canada have no Census roads and lie dark. The gray areas of the diagram are the Census urban areas; they are much larger than what is lit, so a gray left side can still be dark in the picture. USGS or Census answering 401, 403 or 429 is printed as REFUSED: stop there.
