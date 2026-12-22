# Orchard House

This is a static site. Open [index.html](index.html) directly or serve this directory on loopback. No build or third-party services are needed for the current design.

- [Main floor](assets/main.png) and [upper floor](assets/upper.png) are labeled V32 renders. The page uses smaller WebP previews and loads the full PNGs when enlarged.
- [Walkthrough](assets/walkthrough.mp4) is a silent 4:44 tour of both floors in 1080p. It skips the unfinished bonus space. Use the chapter menu to jump to a room. The foyer bath door opens during its own chapter at 0:45.
- The interactive exterior loads automatically. Drag to orbit, pinch to zoom, and use two fingers to pan. On a computer, use Shift-drag to pan, the arrow keys to rotate, + and − to zoom, and R to reset. The front and orchard elevations remain available without WebGL 2.
- [Original site](v0/index.html) preserves the old plan, images, scripts and Firebase connection from d5f1652. Its notes may still be shared online, even in a local preview. No notes were copied into this repository.

The root page uses relative paths throughout. Keep the video, plan dimensions, chapter options and room links in sync when replacing assets. The model is a compressed mesh export of the V32 design. The original project files stay outside the public repository.

See [deployment notes](DEPLOY.md) for the hosting settings.
