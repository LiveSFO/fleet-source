# livesfo hi-fi aircraft: corresponding source

livesfo.com shows live traffic at San Francisco International in 3D. On a computer, the aircraft you select can be
drawn with a detailed model: a conversion of a community model for the FlightGear flight simulator, with its
airline paint, moving gear, flaps, spoilers, thrust reversers and fans. Those models are free software
under the GNU General Public License, and so are livesfo's conversions of them.
One is our own: the Embraer E195-E2 · PW1900G, by LiveFly.net, under the same licence. This repository is their
corresponding source.

It covers the converted files livesfo serves under `/m/`, as listed in its index generated
2026-11-16T08:00:02.525Z: 253 liveries of 37 airframes. [SERVED.json](SERVED.json) names every served file
with its SHA-256. Its `production` record covers the deployed /m/ inventory, including
compressed copies, photo-traced crowd texture paths and older files retained at their existing URLs. The
`indexed` list is what the current fleet and bake indexes name, including compressed copies. The
`uploaded` list identifies the files uploaded since the previous source release. The `archived` list names
older files still served at their existing URLs, under the earlier release whose SERVED.json records each with
that hash; that release holds the source of the converted ones.

**Where the files are.** This git tree holds everything but the paint maps (200 MB of PNG), the baked liveries' images (58 MB) and the redrawn paint of livesfo's liveries on the library's airframes (210 MB). The release
[`index-2026-12-31`](../../releases/tag/index-2026-12-31) holds the whole of it as one zip, paint maps included.

## How the served files are made

1. **Upstream models.** FlightGear community aircraft, GPL. The files the library used unchanged aren't
   copied here: [UPSTREAM-LINKS.json](UPSTREAM-LINKS.json) pins each one by repository, git tree, path, git blob and
   SHA-256, with a link that serves exactly that content. Each package's own notices are copied, under
   `library/sfo-aircraft-library/assets/airliners/preparation/<package>/upstream/`. Repositories:
- [YV3399/737-800YV](https://github.com/YV3399/737-800YV) (tree `9d967d89dd2e`, 129 files)
- [REXO-77/737-MAX](https://github.com/REXO-77/737-MAX) (tree `fc4316a01c1e`, 95 files)
- [omega13a/737-Next-Generation](https://github.com/omega13a/737-Next-Generation) (tree `f0cbdc58213a`, 538 files)
- [FGMEMBERS/747-400](https://github.com/FGMEMBERS/747-400) (tree `887ff4746c37`, 93 files)
- [LincolnWorks-FlightGear/747-8i](https://github.com/LincolnWorks-FlightGear/747-8i) (tree `322e77bb5a45`, 90 files)
- [FGMEMBERS/757-200](https://github.com/FGMEMBERS/757-200) (tree `873a9a12ec1a`, 81 files)
- [dogsaysmoo/767-300](https://github.com/dogsaysmoo/767-300) (tree `bc582834f42d`, 52 files)
- [FGMEMBERS/787-9](https://github.com/FGMEMBERS/787-9) (tree `f58fce9fa085`, 66 files)
- [IskenderWang/787-family](https://github.com/IskenderWang/787-family) (tree `02626b5b659d`, 119 files)
- [Bombbird2001/A320Family](https://github.com/Bombbird2001/A320Family) (tree `f30d0f9c5d35`, 558 files)
- [FGMEMBERS/A350XWB](https://github.com/FGMEMBERS/A350XWB) (tree `04da937ab1ba`, 60 files)
- [FGMEMBERS/A380-omega](https://github.com/FGMEMBERS/A380-omega) (tree `0d1e6ad7e338`, 56 files)
- [franck-vmd/Boeing-777-Flightgear](https://github.com/franck-vmd/Boeing-777-Flightgear) (tree `cfa61378d121`, 435 files)
- [FGMEMBERS/CRJ200](https://github.com/FGMEMBERS/CRJ200) (tree `4ae57306711b`, 35 files)
- [FGMEMBERS/CRJ700-family](https://github.com/FGMEMBERS/CRJ700-family) (tree `4862db2fe6e4`, 76 files)
- [GodBoyBr/CSeries](https://github.com/GodBoyBr/CSeries) (tree `867b3cc7bb06`, 47 files)
- [FGMEMBERS/E-jet-family](https://github.com/FGMEMBERS/E-jet-family) (tree `45be9f83c479`, 17 files)
- [FGDATA/IDG-A33X](https://github.com/FGDATA/IDG-A33X) (tree `1956d9b49272`, 278 files)
- [Pilot2938/Pilot2938-FG-liveries](https://github.com/Pilot2938/Pilot2938-FG-liveries) (tree `2edd25282b93`, 33 files)
- [naviat-dev/FG-Liveries](https://github.com/naviat-dev/FG-Liveries) (tree `eae9eaf1d079`, 45 files)

   The Embraer E195-E2 · PW1900G has no upstream. It is LiveFly.net's own model, built by the library's scripts from
   Embraer’s published dimensions (E-Jets E2 Airport Planning Manual, APM 5824): SERVED.json's `own` names every file it is made from, and
   its notice is [here](library/sfo-aircraft-library/assets/airliners/e295/LICENSE).
2. **The aircraft library** (`library/sfo-aircraft-library/`, from the SFO aircraft library's
   release `sfo-fleet-2026-11-11.zip`, SHA-256 `d71006655684689f9a51ef00f04a2415d2af3be5c52184966bd339b2b029f49a`): what it changed or
   added.
   - `assets/airliners/<airframe>/generated/`: the paint maps it made, for the converted liveries (in the release zip).
   - `assets/airliners/<airframe>/lights.json` and `exports/*.rig.json`, `*.validation.json`: the lights, the rig
     (what moves, about which axis, how far) and the checks of each export.
   - `assets/airliners/*.json`: the catalogue, the handoff manifest (each export's source packages and SHA-256), the
     build configuration and the coverage records.
   - `assets/airliners/preparation/<package>/`: each upstream package's download and tree records.
   - `assets/airliners/preparation/brand-art/`: the logos' vector sources, and for each its Wikimedia Commons page and
     licence (`*.asset.json`).
   - `scripts/`: the build scripts (Python for Blender, and Node) that fetch the upstream models, assemble and paint
     each aircraft, and export it as glTF binary (GLB).
3. **livesfo's converter** (`converter/`, GPL-2.0-or-later) includes `tools/fleet-convert.mjs` and the local
   modules it imports. It turns each library export into meshopt-compressed geometry, KTX2 textures and a glTF
   with the rig and lights in `extras.livesfo`. `converter/fits.json` holds the recorded fit values.
   The Airbus A220-300's exports lack 6 parts (`rudder`, `elevatorL`, `elevatorR`, `aileronL`, `aileronR`, `winglts`).
   The converter takes them from the Airbus A220-100's export, `a221/exports/delta.glb`, and fits them (`CONTROL_DONOR` in
   `tools/fleet/config.mjs`): that export is a source of every Airbus A220-300 here.
   A model SERVED.json gives a `converter` is still served as an earlier release's converter built it
   (index-2026-12-25: `b38m-aeromexico`, `b38m-flair`, `b738-current-american-aircal`, `b738-current-flair`,
   `b738-current-united-star-alliance`, `b39m-aeromexico`, `b39m-copa`, `a359-asiana`, `a359-french-bee`,
   `a359-lufthansa`, `a359-singapore-airlines`, `a359-starlux`, `a359-turkish-airlines`, `a359-vietnam-airlines`,
   `a35k-philippine-airlines`, `a35k-philippine-airlines-85-years`, `b738-ryanair`): that converter, with its fit
   table, is in this repository's history under that release's tag and in its release zip. This one builds the model
   otherwise. The redrawn liveries whose `template` it is share its files.
   Also beside it, in `converter/tools/fleet/` with the modules they import: the steps after the converter (or
   after the bake and the redrawing, 4 and 5) that made served files. SERVED.json's `steps` names each one's scripts
   and what it made (models by their index key, bakes by theirs):
   - `lite`: lite glTFs that keep some meshes of the full glTF. `retain-surface.mjs`'s `retain(lite, liteGeometry,
     full, fullGeometry, meshes)` copies each named mesh's accessors and compressed vertex and index streams from the
     full glTF into the lite one, and the lite glTF and its geometry are written again. Each plan (the scripts that
     import it) names its models and the meshes, by mesh index and material.
   - `ink`: the M and S body textures of these bakes are `downsample-ink.mjs`'s `reducePaint(L, w, h)`: the L
     image's 2× or 4× box average, with the cabin lettering's local contrast restored, each channel kept within the
     range of the pixels it averages. They are encoded as the L is. Each plan (the scripts that import it) names its bake.
   - `title` maps the original L body image onto the M and S grids with extra samples for the lettering.
     Each plan calls `title-atlas.mjs` after the ink pass. It reads the L PNG, uses the ink body sizes as
     byte limits and encodes mipmapped, flipped ETC1S KTX2 files with basisu at compression level 2. Quality starts
     at 185 and decreases in steps of 10 until the file fits the limit. The two titleBody files supplement the regular bodies.
   - `md11-paint`: the MD-11's bake. `md11-paint.mjs`'s `md11Paint` draws its body and both fins from
     FedEx's 767F paint as the bake tool projected it onto the MD-11: the titles upright on the body, the marks on the
     three engines (their strip of the body image is `engineMap` in the bake index), the fins plain. The images in
     `bakes/` are what it drew. Its M and S are those images resized with `image.mjs`'s `resize` (the fins then
     to powers of two, as at L), not box averages.
   - `body-paint`: bakes whose body a painter finishes. `amx-paint.mjs` (Aeroméxico's 737-800) and
     `eva-paint.mjs` (EVA Air's 787-10) draw the title, the stripes and edges, the doors, windows and registration
     over the airline's library paint as the bake tool projected it from its closest type; `amxFin` clears that
     type's own letters off Aeroméxico's fin. `ryanair-paint.mjs` (Ryanair's 737-800 and 737 MAX 8) draws the body
     again where the projection isn't the library's paint sheet: the yellow line round the chin and along the tail,
     and the foot of the dorsal fin; `ryanairFin` makes the bare metal of the fin's leading edge light.
     `hawaiian-a321.mjs` (Hawaiian's A321neo) draws both titles, the second door, the flags and the one row of windows
     on each size, after the underside. The images in `bakes/` are what they drew. Their M and S are those images resized with `image.mjs`'s `resize` (a fin a
     painter drew then to powers of two, as at L), not box averages. (They read livesfo's own aircraft models through
     `trace/kitgeo.mjs`; those aren't part of this source.)
   - `drawn`: bakes for a sister type of the library's that aren't projected from the airline's other type but drawn: each
     profile in `trace/profiles/` gives the flat colours (`colors`), the body (`body(type, { w, h, glass })`, 2048 × 512) and
     the fin's face (`fin(canvas, type)`, and `finRight` where the two differ), with the doors, windows and titles where
     photographs of that type have them, in the colours and marks of the library's livery that `from` names; the marks'
     outlines are in `trace/ink/*.json`. The images in `bakes/` are what they drew, with the flight deck's windows
     painted on: the panes of livesfo's own aircraft models in one dark colour (18, 22, 26), each pixel by how much of it
     they cover. Their M and S are the drawing resized with `image.mjs`'s `resize`, the windows then painted on each (a fin
     has none; it is resized to powers of two, as at L), not box averages. (They read livesfo's own aircraft models through
     `trace/kitgeo.mjs`; those aren't part of this source.)
   - `bake-mend`: bakes where something stood past the library's skin and lay on the body as if it were paint.
     `bake-mend.mjs`'s `mendBake(image, key)` draws it over: on the 737 MAXes the wheel bay's end, a grey box above
     the wing (`BAY_BOX`), from the skin beside it; on Air China's 777-300ER, under the tail, each side's fault from the
     other side (`MIRROR`); on Breeze's A220-300 the tail cone's opening and the stabilizers' roots, white there, in the
     body's navy, and the pale stripe's edges led on to the keel and up to the fin's foot (`mendBreeze`); on Delta's two
     A220s the belly, where the aerials, the gear's bays and the fairing's seams lay, in its navy with the title that stands
     under the wing, and the navy's edge led on to the tail (`mendDeltaA223`, `mendDeltaA221`, in `trace/profiles/`).
     The images in `bakes/` are as it left them; their M and S are those images resized with `image.mjs`'s `resize`.
   - `belly`: bakes whose underside is one clean drawing. Where the library's skin has aerials, lamps, wheels and door edges,
     or its paint stops short of the keel, `belly.mjs`'s `mendBelly(image, key)` draws the belly anew after the livery's
     plan in `belly-plans.mjs`: one colour, how far up the drawing reaches, and the shapes on it. It comes after every other
     step, on each size's own image (L, M and S), so the images in `bakes/` are as it left them, and its M and S are the
     earlier image's averages with the same plan drawn on them. `paintRow` gives the bake index the belly's colour for
     the wing's fairing, a part of livesfo's own aircraft models.
   - `refit`: a template whose windows and doors stand elsewhere than on the airline's aircraft. `refit.mjs`'s
     `refit(glTF, geometry, meshopt, REFIT[type|airline], full, lite)` (`full`: the template's full glTF and its
     geometry, on whose skin both twins are laid) slides the cabin's panes and their trims along the skin to the
     stations measured on photos, leaves the panes in the doors and the drawn door lines out, cuts the flight deck's
     glass anew to the photographed outlines, and lays the airline's mark (`trace/klm-logo.mjs`) and the red
     danger line on the engines' cowls, as faces of the fin's mesh. It also moves the aerials along the crown to where
     photos show them and puts up the satellite dome (`small`, `dome`), in meshes the template has; for some airlines
     that is all it does. The model has its own geometry file (`g/`), for the full and the lite glTF.
   - `windscreen`: a template whose flight deck has one dark band for its windows, where the airline's aircraft show the
     white posts between them. `windscreen.mjs`'s `frameWindscreen(glTF, geometry, sister, sister's geometry, picture)` puts the
     panes and their painted frame of a sister model in the band's place, packed as they are: `WINDSCREEN[type and airline]`
     names that model (`from`) and how much lighter than its picture's the frame's colours are (`own`, by red, green and blue).
     The frame's picture is one more than the template has, in `reverse/` as the others are, and the geometry file is the
     model's own (`g/`), for the full and the lite glTF.
   - `uv`: a redrawn livery whose template lays two parts on one piece of a picture: a fuselage's texture overlaps
     between the doors, or both engines read the same strip. Its file in `trace/atlas/` moves those texture coordinates to
     places of their own in the full glTF's geometry (`fitUV`), and in the lite one's where it says so (`fitLite`); the
     redrawn images in `reverse/` already use the new layout. (Its `restore`, which drew them, also reads livesfo's
     own aircraft models through `trace/kitgeo.mjs`; those aren't part of this source.)
   - JetBlue A320 engines. In jetblue-a320.mjs, addressSource reads the IAE cowl lettering from the library's
     a321/exports/jetblue.glb. paintAddress places it on image 3 before encoding. finishEngines(glTF, geometry, meshopt)
     maps the inner faces to plain navy and gives the exhausts the core metal on both the full and lite models.
   - `nacelle`: the A330-900's Trent 7000 nacelle shell has no texture. `nacelle.mjs` sets its material's
     base colour to the livery's cowl colour, in the full and the lite glTF, and for some liveries its sharklets'
     material, untextured too, to the winglet colour. On other airframes it colours the untextured materials that the
     livery's file in `trace/atlas/` names (`solids`), such as an engine's nozzle.
   - `pylon`: that shell is one mesh with the engines' pylon fairings. After `nacelle`, `pylon.mjs`'s
     `splitPylon(glTF, geometry, meshopt)` (`meshopt` from the converter's `tools/fleet/gltf.mjs`) moves each
     pylon (a connected piece with a corner more than 2 m from its engine's spin axis) to a mesh and node of its own, in
     white. It re-encodes the two index lists onto the end of a copy of the template's geometry file, the vertex data
     shared, and that copy is the model's own geometry (`g/`), for the full and the lite glTF. With
     `SPLITS[type and airline]` as its fourth argument it does the same for another part, such as the front edge of a fin
     that shares a mesh and a colour with the exhaust nozzles, the skin of a cowl that shares the inlet lip's metal (its
     faces by their place in the picture, `texels`), the walls of a fan duct that share the outer skin's (`inward`: the faces
     that look at the engine's axis), or the same on a reverser's sleeve, whose part then moves with it (`moves`).
   - `plain-parts`: parts the template paints one plain colour, exactly over faces the livery paints: on the
     747-8F, a cargo door and the inner sides of the gear doors. `plainparts.mjs`'s `dropPlainParts(glTF, geometry,
     meshopt, PLAIN_PARTS[template])` leaves them out: the doors' meshes and nodes, and the cargo door's faces from their
     part's index list, which it re-encodes onto the end of a copy of the template's geometry file. That copy is the
     model's own geometry (`g/`), for the full and the lite glTF.
   - `panes`: an airline whose windows aren't where the template has them. `panes.mjs`'s `placePanes(glTF, geometry,
     meshopt, PANES[type and airline])` copies cabin panes along the body, gives those that fill a cut-out where no
     window belongs to a mesh and node of their own, in the skin's colour, and leaves out those that only lie on the
     skin. With `back` each pane has a plate in the skin's colour behind it, where the cut-out's edge is ragged. It writes the geometry file again with the panes' vertices and the index lists, and that file is the
     model's own (`g/`), for the full and the lite glTF. `moveFittings(glTF, geometry, meshopt, FITTINGS[type and
     airline])` moves a door's own window and handle, closes the openings they leave in the skin, takes out pieces of the
     skin that the airline's aircraft don't have, such as the lower blade of a split winglet, and moves a part's place in the
     picture (`slip`), such as an aerial's that would show a piece of the title.
   - `engine-fit`: a template with another engine than the airline's aircraft. `engine-fit.mjs`'s `fitEngines(glTF,
     geometry, meshopt, ENGINES[type and airline])` gives the engines' vertices the other engine's size and place, takes the
     pylons' lower edges along and moves the fans' axes with them, in the model's own geometry file (`g/`), for the full and
     the lite glTF.
4. **The baked liveries**, when listed in SERVED.json, are library liveries
   projected onto the fuselage and fin textures of livesfo's own aircraft models (which aren't part of this source),
   so the site's crowd wears the paint its detailed models show. `bakes/` holds the image each was made from, the
   preferred form for changing it. The served textures are KTX2 (ETC1S, basisu 2.50: `-mipmap -y_flip
   -comp_level 2 -q 255`): the image as it is (L), and its 2× and 4× box averages (M, S). The bakes
   SERVED.json's `steps` names under `md11-paint`, `body-paint`, `drawn`, `bake-mend`, `belly`, `ink` and `title` were made otherwise (above, 3). Those under
   `belly` have the images of their body's M and S here too, `bodyM` and `bodyS` in their `source`.
5. **livesfo's liveries on the library's airframes**, when listed in SERVED.json under `reverse`: an airline
   the library has the aircraft type but no paint for gets a detailed model in the
   livery livesfo's other aircraft wear (a baked library livery from another of the airline's types, or a livery
   traced from photos): one of the library's liveries of that type (the template) with its paint images redrawn, the
   fuselage and fin from that livery, the rest the template's. `reverse/` holds the redrawn images (PNG); each entry
   names its template and what it was drawn from. Those drawn from photos credit them (SERVED.json gives each photo's
   licence; CC BY's terms ask for the credit). An entry with a `templateBuild` was drawn on that
   release's build of its template, which has a newer one now. What it takes from it (geometry, images) is that release's:
   where the template's files here are others, that release's converter made it, with its fit table (in this repository's
   history under that release's tag, and in its release zip). The ones SERVED.json's `steps` names were changed
   further (above, 3).

## Rebuilding

1. Put the library together: this repository's `library/`, plus each file in UPSTREAM-LINKS.json at its
   `library` path. To fetch one without GitHub's API limits: `git clone --bare --filter=blob:none https://github.com/<repository>.git`, then
   `git cat-file blob <blob>` in the clone; check the SHA-256.
2. Build the exports with the library's scripts (Blender, Python 3, Node 20 or later): see
   `library/sfo-aircraft-library/assets/airliners/README.md`, and `scripts/run_fleet_builds.py` and
   `scripts/package_sfo_fleet.py` for the whole run.
3. In `converter/`, install meshoptimizer 1.1.1 with `npm install` and use basisu 2.50 for KTX2. Point
   `--src` at the reconstructed library directory containing `assets/airliners/`.
   Run `node tools/fleet-convert.mjs --src <library> --fits fits.json --no-index`.
   `tools/fleet/config.mjs` holds the batch, exclusions and texture rules.
4. Then the steps SERVED.json's `steps` names (above, 3), each the function its plan or tool calls. The plans run
   in livesfo's own checkout, where they read and write its indexes (`shared/fleet.json`, `shared/fleet-bakes.json`).

## Outside this source release

- livesfo's own aircraft models and the painter's liveries.
- Crowd liveries traced from photos. The photo licences and credits are listed on livesfo's credits page.
- The website's code, airports, landscapes and maps.

## Left out of the archive

- The King Air B200 and C90: CC BY-NC-SA, not converted.
- All Frontier liveries: their tail animals are AI-generated look-alikes. Not converted.
- The library's Blender scenes and GLB exports: build outputs of its scripts.
- The paint maps of liveries livesfo doesn't convert, and the raster copies of the brand art (their vector sources
  and Commons records are here).
- The library's files for its other, unrelated projects.
- Two lines in its packaging scripts (`package_airliners.py`, `package_sfo_fleet.py`) that removed links to unrelated
  pages from the library's own viewer page. They don't touch the models.

## Licences

- The upstream models: the GNU General Public License, version 2 ([COPYING](COPYING)); A350XWB's notice adds "or any
  later version". Each package's notices are next to its records.
- The library's paint maps, records and scripts, as adaptations of those models and the means of building them: the
  same terms.
- LiveFly.net's own model, the Embraer E195-E2 · PW1900G (`e295-porter`, `e295-klm-rb`): GPL-2.0-or-later
  ([its notice](library/sfo-aircraft-library/assets/airliners/e295/LICENSE)).
- livesfo's liveries written onto the library's airframes (`reverse/`): the same terms as the airframe they're on. Those
  drawn from photos (b763f-ups-rb, a359-sas-rb, a333-ein-rb, a21n-fft-rb, a20n-fft-rb, a320-fft-rb, a321-fft-rb, a20n-voi-rb, a21n-voi-rb, a320-voi-rb, a339-ity-rb, a35k-qtr-rb, b77w-ces-rb, b77w-csn-rb, a339-dal-rb, a223-jbu-rb, b789-current-ely-rb, b77w-aal-rb, b788-aal-rb, a359-aic-rb, e75l-aca-rb, b789-current-aal-rb, b772-aal-rb, b738-scx-rb, b739-scx-rb, a320-aay-rb, a319-aay-rb, a21n-nks-rb, a20n-nks-rb, b738-vxp-rb, a333-dal-rb, a320-ezy-rb, a20n-baw-rb, a20n-ezy-rb, a320-baw-rb, a319-ezy-rb, a319-baw-rb, a21n-ezy-rb, a21n-baw-rb, a321-baw-rb, a339-vir-rb, b789-current-baw-rb, a35k-baw-rb, b738-jal-rb, a21n-ana-rb, a20n-ana-rb, a321-ana-rb, a359-jal-rb, b763-jal-rb, b78x-ana-rb, b738-ana-rb, b788-ana-rb, b788-jal-rb, b38m-aca-rb, b38m-rou-rb, b38m-wja-rb, b77w-aca-rb, b737-wja-rb, b738-wja-rb, a321-rou-rb, b789-current-aca-rb, a21n-klm-rb, a333-klm-rb, e75l-klm-rb, b738-klm-rb, b77w-klm-rb, b772-ana-rb, b763-ana-rb, a35k-vir-rb, a359-dal-rb, b77f-cao-rb, b748f-nca-rb, b77f-afr-rb, e295-klm-rb, a21n-wzz-rb, a321-wzz-rb, a20n-wzz-rb, a320-wzz-rb, b738-qfa-rb, a21n-qfa-rb, a388-qfa-rb, a333-qfa-rb, b789-current-ana-rb, b77w-qtr-rb, b788-baw-rb, b78x-baw-rb, b772-klm-rb, a359-afr-rb, b789-current-klm-rb, a332-ge-dal-rb, a333-aca-rb, b738-snj-rb, b738-sky-rb, b38m-sky-rb, a20n-sfj-rb, b737-ado-rb, a320-sfj-rb, b738-tom-rb, b38m-tom-rb, b789-current-tom-rb, b788-tom-rb, a20n-ein-rb, a320-ein-rb, a21n-ein-rb, b738-exs-rb, a21n-exs-rb, a320-axm-rb, a20n-axm-rb, a21n-axm-rb, a321-pal-rb, a320-pal-rb, a21n-pal-rb, a333-pal-rb, b77w-pal-rb, a359-pal-rb, a20n-ceb-rb, a21n-ceb-rb, a320-ceb-rb, a321-ceb-rb, a339-ceb-rb, a35k-sjx-rb, b789-current-asa-rb) adapt photos whose licences
  (CC BY 2.0, CC BY 4.0, CC0, public domain) allow that, CC BY with credit: each photo, its author and licence are in SERVED.json.
- livesfo's converter: GPL-2.0-or-later ([converter/LICENSE](converter/LICENSE)). Version 3's text is in
  [COPYING.GPL-3.0](COPYING.GPL-3.0), for the parts that allow later versions.
- `b77w/air-china`: the converter corrects its paint with masks drawn from a photo, credited as its licence asks:
  B-2031 photo by beltz6 (calligraphy and phoenix masks adapted by livesfo), CC BY 2.0, <https://commons.wikimedia.org/wiki/File:Air_China_Boeing_777_at_LAX_(22935762725).jpg>. The masks' file in `converter/tools/fleet/` says what was changed.
- `a223-air-canada`, `a221-delta`, `a223-delta`, `a223-breeze`, and the bakes made from them: the converter draws parts of their paint again after photos, credited
  as their licences (CC BY 2.0, CC BY 4.0) ask. Each photo, its author, licence and link are in SERVED.json's `photos`; the
  drawings are in `converter/tools/fleet/trace/profiles/`, their photos' records, which say what was changed, beside them in
  `trace/credits/`.
- Boeing's DREAMLINER and the Star Alliance mark on the `drawn` bakes: measured on photos by S5A-0043 and BWard 1997 (CC BY 4.0;
  `converter/tools/fleet/trace/credits/ANA-B789.json`).
- What the converter draws anew on the library's own 737s (doors, titles, marks, winglets, bare metal): after
  photos by DUNCAN KIRK; Quintin Soloviev; Jeroen Stroes Aviation Photography from Netherlands; 4300streetcar;
  DUNCAN KIRK from Coeur d'Alene, United States; F3hin1633 (CC BY 2.0, CC BY 4.0;
  `converter/tools/fleet/trace/credits/737s.json`).
- The undersides that the steps draw after plans: measured, where the library has them otherwise, on photos by
  4300streetcar; S5A-0043; Tim; Charles from Port Chester, New York; Sewageboy (CC BY 4.0, CC0;
  `converter/tools/fleet/trace/credits/bellies.json`).
- Air China's marks on its A330s, A350-900, 787-9 and A321s, those of the library's 777-300ER: placed by the
  doors after photos by BWard 1997; kitmasterbloke; TJDarmstadt; Kambui; S5A-0043 (CC BY 2.0, CC BY 4.0;
  `converter/tools/fleet/trace/credits/air-china.json`).
- The logos' sources (`preparation/brand-art/`): each record names its Wikimedia Commons page and licence; most are
  public domain as text logos. American Eagle's (on the converted E175) is cut from a public-domain Commons logo; its
  derived record names that source but no licence of its own.
- **Airline names, logos and liveries are trademarks of their owners.** The GPL doesn't license them. The liveries are
  recreations, not official artwork, shown only to identify the airline operating a flight; livesfo isn't affiliated
  with any airline, aircraft manufacturer or the FlightGear project. Not for navigation.

## Written offer

The upstream files the library used unchanged are linked, not copied. For at least three years after livesfo last
serves the GPL-covered assets described above, livesfo will give anyone who asks a complete machine-readable copy of
their corresponding source (this repository's files together with every file listed in UPSTREAM-LINKS.json) for no
more than the cost of physically distributing it. Ask by opening an issue on this repository.
