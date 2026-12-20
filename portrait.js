// Default settings for the uploaded close-up portrait.
// Coordinates are fractions of the image (0..1).
// Press C in the browser and click LEFT eye, RIGHT eye, then chin to recalibrate.
window.PORTRAIT_SETTINGS = {
  eyes: [
    { x: 0.555, y: 0.565, w: 0.055, h: 0.030 },
    { x: 0.775, y: 0.635, w: 0.055, h: 0.030 }
  ],
  face: { x: 0.665, y: 0.61, w: 0.25, h: 0.34 },
  wind: { x: 0.25, y: -0.10 },
  body: [],
  hand: [],
  fingers: []
};

window.PORTRAIT_SRC = "";
