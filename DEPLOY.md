# Orchard House hosting

GitHub Pages serves the root of the main branch of [musazay/orchard-floorplan](https://github.com/musazay/orchard-floorplan). A push to main triggers a public deployment. The project has no separate build step.

## Local review

Open index.html in a browser. For a loopback preview, run this command in the website folder.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the gallery](http://127.0.0.1:8000/) and [the archive](http://127.0.0.1:8000/v0/). For video seeking, open the page directly or use a server supporting HTTP byte ranges.

## Public release

Keep existing study folders, V32 assets and scripts intact. Add each approved design in a new folder. Prepend its entry to studies.js with paths relative to the gallery root. Include only reviewed public files under 100 MB each. Test the [comparison](http://127.0.0.1:8000/compare/), model, both plans and any video before pushing. Check the same links on Pages after deployment.

The historical Firebase setup in v0 applies only to the archive. It is already configured. The database is separate from GitHub Pages. Avoid editing shared notes while testing.
