# Rome landmark models (Blender finished)

Ready to reuse in other scenes (the expo hall, videos). One building per file, metres, y up.

| file | what | origin | triangles | size |
|---|---|---|---|---|
| colosseum.glb | Flavian Amphitheatre as under Hadrian, inside and out (arcades, corridors, stairs, cavea, arena, hypogeum, velarium) | building centre (map cx 727, cz 170), sea level; rotate 25 degrees about y (ang) as on the map | 390k | 6.8 MB |
| colosseum_far.glb | the same, 20 percent of the triangles, for far views | same | 78k | 1.8 MB |
| colosseum_lm.jpg | baked indirect light (sky and bounce, without direct sun) for uv2 of both models; value times 1.25 is irradiance, sRGB | | 4096 px | |
| colosseum_lm_s.jpg | the same at 2048 px for phones | | | |
| forum.glb, forum_far.glb, forum_lm.jpg, forum_lm_s.jpg | Forum Romanum, 20 buildings round the square (Tabularium, temples of Saturn, Vespasian, Concord, Castor, Divus Julius, Vesta, Basilicas Aemilia and Julia, Rostra, Arch of Severus, Regia, House of the Vestals and the small monuments), baked together | map point cx 118.0, cz -63.1, sea level, no rotation (each building already in place) | 171k / 43k | 2.8 + 0.9 MB |
| curia.glb, curia_lm.jpg, curia_lm_s.jpg | Curia Iulia, the Senate house, modelled in Blender from the records: stuccoed front with pediment, modillion cornice, tiled roof, bronze doors and window grilles; inside the three seat steps a side, six aediculae, painted walls over a marble dado, coffered ceiling, tribunal with the altar and Victory | its own frame: x along the axis, front at +x, y up from the ground; on the map cx 148.9, cz -128.6, rotate 140 degrees about y | 30k | 0.4 MB |
| circus.glb, circus_far.glb, circus_lm.jpg, circus_lm_s.jpg | Circus Maximus as rebuilt by Trajan (cavea, carceres, spina with the obelisk, metae, arch of Titus) | building centre cx 174, cz 658, sea level, rotate 36.4 degrees about y | 484k / 97k | 8.1 + 2.1 MB |

How to use in three.js (r128): GLTFLoader with DRACOLoader (decoder https://www.gstatic.com/draco/versioned/decoders/1.4.1/).
Each mesh's material name is the Rome material key (cTrav travertine, cTufa tufa, cBrick brick, cStucco plaster,
cMarb marble, cWood wood, sand, cGran granite, ...). real/models.js shows how they are dressed: Poly Haven scan
textures from assets/look/ph_*.webp at their real size (uv0 is in metres), the light map on uv2 with
lightMapIntensity 1.25, and the scene's ambient taken out on these surfaces. Add a sun for direct light and shadows.

Made by: export of the live builder (real/colosseum.js, record based) into Blender 5.2, welded, coincident faces
removed, faces turned to the side they are seen from, light map uv, Cycles bake, Draco export.
Textures: Poly Haven, CC0 (large_sandstone_blocks_01, medieval_blocks_05, brick_wall_02, clay_plaster, marble_01,
old_planks_02, dense_sand, granite_wall), recoloured to fresh Roman tones where noted in real/models.js.

## District groups (same recipe: builder export, Cycles light map, Draco, far model at 20 to 30 percent)

Each file set is name.glb, name_far.glb, name_lm.jpg, name_lm_s.jpg; origin at the map point given, sea level, no rotation.

| name | buildings | origin cx, cz | triangles |
|---|---|---|---|
| palatine | Domus Tiberiana, Domus Flavia, Domus Augustana, Hippodrome, Temple of Apollo, Temple of Magna Mater | 228.8, 328.5 | 216k |
| fora | Forum and Markets of Trajan, Fora of Caesar, Augustus, Nerva, Temple of Peace | 215.7, -248.9 | 703k |
| venus | Temple of Venus and Rome, Arch of Titus | 456.5, 112.3 | 46k |
| campus | Pantheon, Baths of Agrippa, Saepta Julia, Iseum, Largo Argentina temples | -529.2, -515.4 | 346k |
| theatres | Theatres of Pompey and Marcellus, Porticus of Octavia, Apollo Sosianus, Circus Flaminius, Forum Boarium temples | -416.0, -1.6 | 611k |
| stadium | Stadium and Odeum of Domitian | -855.6, -694.5 | 194k |
| capitol | Temple of Jupiter, Temple of Juno Moneta | -81.0, -150.5 | 25k |
| caracalla | Baths of Caracalla | 732.0, 1430.0 | 49k |
| baths | Baths of Trajan and of Titus | 886.0, -43.5 | 19k |
| hadrian | Mausoleum of Hadrian, Pons Aelius | -1424.4, -1187.5 | 13k |
| claudium | Temple of Claudius | 785.2, 482.9 | 15k |

In the game a model is fetched only within 900 m of the camera, and is skipped if its builder has changed since it was made (sig in real/models.js).

