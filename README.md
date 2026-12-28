# Karthik Neelagiri — Security Engineer

[Karthik Neelagiri’s live security engineering portfolio](https://security-engineer-portfolio.vercel.app/)

## Preview on your computer

Extract the ZIP. In the folder containing index.html, start a local web server.
Serving the page over HTTP lets the browser process the portrait on its canvas.

On Windows with Python installed, run `py -m http.server 8000 --bind 127.0.0.1`.

On Linux or macOS, run `python3 -m http.server 8000 --bind 127.0.0.1`.

Open http://127.0.0.1:8000 in a browser. Press Ctrl+C in the terminal to stop.
Alternatively, open the folder with VS Code and use Live Server.

## Editing

- Edit index.html to change profile text, dates, contact details and links.
- Edit styles.css to change the palette, layout and responsive sizes.
- In app.js, each scene groups elements that start animating when they enter
  view. The add() arguments are the element, delay in milliseconds, duration
  in milliseconds and effect. If changing HTML classes, update the selectors.
- The portrait, fonts and their license files are in the repository root.
- On desktop, Play tour follows the scroll timing of the reference. Use the wheel,
  Stop tour or Escape to continue manually. Replay repeats the current section.
  Pause motion shows all content immediately. The tour and comparison use the same
  set of scroll cues near the end of app.js.
  The page honors the reduced motion preference in your operating system.

Deploy index.html, app.js, styles.css, the portrait, fonts and license files together on a static host.
There is no build step. This is Karthik's implementation of the design
in the supplied reference recording.

## v2 review candidate

This version keeps the original cinematic tour and uses a faster first-visit
manual scroll reveal. The Professional mode toggle pauses motion and remembers
the visitor's preference. Play tour and Replay restore the cinematic experience.
The public résumé omits the private phone number and certificate IDs.

The included vercel.json is for the production Vercel host. Test the headers in
a Vercel preview deployment before production. The CSP permits inline styles
used by the canvas choreography but does not permit inline scripts.
The case studies link to existing projects and label the sample SOC evidence as
synthetic. Confirm the public résumé, dates, and project evidence before publishing.
