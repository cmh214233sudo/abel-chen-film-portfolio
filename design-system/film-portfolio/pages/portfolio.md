# Film portfolio page

The generated master selects Portfolio/Personal and Scroll-Triggered Storytelling. The home page uses the following film-specific decisions.

| Surface | Design decision |
| --- | --- |
| Opening | The production still shows Lin, Peng and the phone. The original English title uses the locally hosted Barlow display face. Chinese body text uses the platform’s Chinese UI font. |
| Motion | A native sticky section maps scrolling to a contiguous 16-second shot, from 20:49.60 to 21:05.60. The opening still dissolves into the footage as scrolling starts. A button advances to the synopsis. The clip also opens with sound and native controls. |
| Glass | One frosted dock holds the film format, synopsis and player control. A dark backing ensures text remains readable even when the film frame or blur support changes. |
| Color | The paper directory uses the master background, foreground and secondary text tokens. The film and profiles use dark fields. The accent is sampled visually from the green phone light in the film. |
| Reading order | Film → synopsis → character profiles → selected work → filmmaker. Reduced motion, short views and enlarged text use a static reading layout. |
| Profiles | Both biographies are adapted from the supplied character setting document. The role, original still, romanized name and biography update together. Arrow keys, Home and End select a profile. |
| Navigation | Character and film links accept direct URLs. Native dialogs support Escape and return focus. The director has a permanent section. |
| Web delivery | Semantic HTML, native scrolling and browser video controls. Poster images render without waiting for the clip. The original cut includes subtitles. Mobile photo cropping prioritizes both faces. |

## Browser acceptance

Run `checks/preview.py` with a local HTTP server and ChromeDriver. The preview workflow also compares the published HTML, scripts, styles, tokens and media to the commit. The layout checks cover 375, 768, 1024 and 1440 pixels, a short landscape viewport and reduced motion.
