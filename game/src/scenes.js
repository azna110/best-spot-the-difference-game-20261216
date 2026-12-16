// Scene definitions for Twin Harbors: each scene names its painter, its time
// budget, and the differences hidden between the original and its twin.
// Coordinates live in the shared 640x480 picture space both panels draw in;
// r is how close a click must land to count as spotting that difference.

export const PICTURE_W = 640;
export const PICTURE_H = 480;

export const SCENES = [
  {
    id: "harbor",
    name: "Harbor at Dawn",
    blurb: "Fishing boats, a striped lighthouse, and gulls over still water.",
    seconds: 150,
    diffs: [
      { id: "bird",   x: 472, y: 74,  r: 34, label: "an extra gull joined the flock" },
      { id: "stripe", x: 92,  y: 216, r: 38, label: "a lighthouse stripe changed colour" },
      { id: "sail",   x: 332, y: 252, r: 44, label: "the big sail lost its stripe" },
      { id: "crates", x: 549, y: 351, r: 40, label: "a crate vanished from the dock" },
      { id: "buoy",   x: 208, y: 402, r: 34, label: "the buoy was repainted" },
      { id: "flag",   x: 456, y: 198, r: 32, label: "the little boat lost its flag" },
      { id: "window", x: 92,  y: 148, r: 30, label: "the lighthouse lamp went dark" },
      { id: "fish",   x: 148, y: 358, r: 34, label: "a jumping fish slipped away" },
    ],
  },
  {
    id: "market",
    name: "Night Market",
    blurb: "Lanterns, fruit stalls and one very patient cat.",
    seconds: 150,
    diffs: [
      { id: "lantern", x: 158, y: 112, r: 34, label: "a lantern changed colour" },
      { id: "missing", x: 482, y: 94,  r: 34, label: "a lantern went missing" },
      { id: "moon",    x: 566, y: 64,  r: 38, label: "the moon changed its phase" },
      { id: "sign",    x: 320, y: 182, r: 36, label: "the stall sign swapped its symbol" },
      { id: "fruit",   x: 148, y: 362, r: 42, label: "the fruit pile ripened differently" },
      { id: "cat",     x: 522, y: 408, r: 38, label: "the cat wandered off" },
      { id: "awning",  x: 432, y: 238, r: 44, label: "an awning stripe changed colour" },
      { id: "star",    x: 88,  y: 58,  r: 30, label: "a new star appeared" },
    ],
  },
  {
    id: "orchard",
    name: "Orchard Morning",
    blurb: "Apple trees, sunflowers, and bees doing their rounds.",
    seconds: 165,
    diffs: [
      { id: "apples",    x: 138, y: 188, r: 40, label: "a cluster of apples turned golden" },
      { id: "sunflower", x: 548, y: 326, r: 42, label: "a sunflower lost its face" },
      { id: "bee",       x: 302, y: 148, r: 32, label: "a bee finished its round early" },
      { id: "plank",     x: 248, y: 348, r: 36, label: "a fence plank fell away" },
      { id: "stone",     x: 392, y: 432, r: 34, label: "a stepping stone sank" },
      { id: "butterfly", x: 458, y: 138, r: 32, label: "the butterfly changed its wings" },
      { id: "bucket",    x: 96,  y: 402, r: 36, label: "the bucket was repainted" },
      { id: "cloud",     x: 482, y: 68,  r: 40, label: "a cloud grew a new puff" },
      { id: "harvest",   x: 508, y: 182, r: 38, label: "extra apples ripened overnight" },
    ],
  },
  {
    id: "station",
    name: "Snowy Station",
    blurb: "The last train north, under a clock that cannot agree with itself.",
    seconds: 165,
    diffs: [
      { id: "clock",  x: 320, y: 162, r: 38, label: "the station clock tells another time" },
      { id: "window", x: 182, y: 332, r: 36, label: "a carriage window went dark" },
      { id: "scarf",  x: 522, y: 362, r: 36, label: "the snowman changed his scarf" },
      { id: "lamp",   x: 96,  y: 298, r: 36, label: "a platform lamp went out" },
      { id: "star",   x: 576, y: 206, r: 34, label: "the pine lost its star" },
      { id: "sign",   x: 320, y: 224, r: 42, label: "the destination board changed" },
      { id: "smoke",  x: 434, y: 232, r: 40, label: "the engine puffed once more" },
      { id: "sled",   x: 148, y: 428, r: 38, label: "the sled was repainted" },
      { id: "wreath", x: 320, y: 292, r: 34, label: "the door wreath came down" },
    ],
  },
];
