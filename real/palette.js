/* Capitolino World · real/palette.js
 * ONE place for the colours of the real scale Rome map. Change a value here and the whole screen follows:
 * real/air.js reads every entry below when the map starts (ground shader, leaves, water, sky, haze).
 * User 2026-11-30: spring colours, fresh bright young green grass, green trees, blue water, blue sky, clear ochre
 * earth, never a pale whitish wash.
 *   screen  : the colour you should see on screen in full daylight (what to compare a screenshot with)
 *   the rest: what the materials are given so that the lit result lands on the screen colour; when you change a
 *             screen colour, change the matching material colour by the same amount
 */
window.ROME_PALETTE={
 screen:{grass:"#6ccf2e",leaf:"#3fa83a",water:"#1e8fd6",sky:"#3a9cf0",soil:"#c9a35c"},
 /* ground (flat and hills alike): albedo of fresh grass and of bare earth, plus overall ground brightness */
 grass:"#6ccf2e",soil:"#c9a35c",groundGain:.62,
 /* how much dry grass, worn earth patches and paths show through (0 none, 1 as painted) */
 dry:.05,earth:.9,
 /* how much the meadow varies in slow patches between a sunny yellow green and a cooler deeper green (0 one flat colour) */
 grassVar:.6,
 /* tree crowns of every species: leaf colour the leaves are pulled toward, and how strongly (0 keep, 1 full) */
 leaf:"#3fb024",leafPull:1,leafGain:1.6,
 /* the Tiber, fountains and pools: matte (no grey sun glare at low angles) */
 water:"#1e8fd6",waterGain:.75,
 /* sky dome top and middle, and the haze at the horizon that far land fades into */
 skyTop:"#1a64d4",skyMid:"#3a94ea",haze:"#9cccf2",
 /* the paved city (real/urban.js decides where the city is, 0 open country to 1 dense city):
    paveA and paveB the light and dark limestone and travertine slabs, paveJoint the worn joints between them,
    paveGain overall brightness like groundGain, paveSlab the mean slab length along x and the course depth along z in metres
    (user 2026-12-01: the dense city is stone, empty quarters too, green only out of town) */
 paveA:"#d4cdbf",paveB:"#a49c8d",paveJoint:"#5e564a",paveGain:.62,paveSlab:[1.6,1.1],
 /* open lots in town that are neither square nor street are beaten earth (the soil colour), this bright */
 townEarthGain:1,
 /* how built up a neighbourhood must be before it counts as town (fraction of 10 m squares with something built,
    within about 200 m), from where the paving starts to where it is complete */
 townFrom:.03,townFull:.065,
 /* film tone mapping washes colours toward white; keep it off */
 toneMapping:false
};
