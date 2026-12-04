# Landing-page video

The landing page looks for these files. Make them from any Brooklyn clip with:

```bash
npm run hero:encode -- path/to/clip.mp4 [start-second] [length-seconds]
```

| File | What it's for | Target size |
| --- | --- | --- |
| `brooklyn-poster-desktop.jpg`, `brooklyn-poster-mobile.jpg` | Still photo, shown right away and to anyone saving data | under 120 KB |
| `brooklyn-desktop.webm`, `brooklyn-desktop.mp4` | Video for large screens (AV1, with MP4 for Safari and older browsers) | about 1 to 1.5 MB |
| `brooklyn-mobile.webm`, `brooklyn-mobile.mp4` | Smaller portrait video for phones | about 400 to 600 KB |

The video only downloads after the page has loaded, and never when Data Saver or Low Data Mode is on, the connection is slow, or the device asks for reduced motion. Until footage is added, the landing page shows a drawn Brooklyn scene instead (`src/components/HeroScene.tsx`). The encode script switches it over by setting `HERO_FOOTAGE` to `true` in `src/lib/media/heroVideo.ts`.

Use footage you shot or have the rights to, and avoid recognizable faces or license plates.
