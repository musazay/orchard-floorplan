# Orchard House hosting

GitHub Pages serves the root of the main branch of [musazay/orchard-floorplan](https://github.com/musazay/orchard-floorplan). A push to main triggers a public deployment. The project has no separate build step.

## Local review

Open index.html in a browser. For a loopback preview, run this command in the website folder.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the current study](http://127.0.0.1:8000/) and [the archive](http://127.0.0.1:8000/v0/). For video seeking, open the page directly or use a server supporting HTTP byte ranges.

## Public release

Only publish after the owner approves sharing the floor plans, walkthrough and interactive geometry. Include the whole assets and v0 directories with the root HTML, JavaScript and CSS. Keep each asset under 100 MB. After deployment, check [the root](https://musazay.github.io/orchard-floorplan/) and [V0](https://musazay.github.io/orchard-floorplan/v0/) on a phone. Verify both plans, playback from a late chapter, and the interactive exterior.

The historical Firebase setup in v0 applies only to the archive. It is already configured. The database is separate from GitHub Pages. Avoid editing shared notes while testing.
