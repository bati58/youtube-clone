# YouTube Clone

A responsive, front-end YouTube demo built with HTML, CSS and vanilla JavaScript. The home feed includes 16 videos and six Shorts. Titles, view counts, notifications and initial subscriptions come from a sample catalog.

![Desktop home feed](thumbnails/webpage-screenshot.jpg)

## Run locally

Run `npm ci` and `npm run dev`, then open [localhost:5173](http://localhost:5173). You can also serve this directory with `python -m http.server 8000` and open [localhost:8000](http://localhost:8000).

Use a local HTTP server for playback and consistent storage between pages. The sample thumbnails, icons and Roboto font are included. Playing a video loads the YouTube embed and requires internet access. Use **Watch on YouTube** if the uploader restricts embedded playback.

## Using the demo

- Press `/` to focus search. Filter by topic, channel or title. Voice search depends on browser support and microphone permission.
- Open a video's menu to like it, save it to Watch later, copy its YouTube link or browse its channel.
- Use the sidebar or mobile navigation to open Shorts, subscriptions and your library. History lists recently opened videos.
- Select **Create** to add a YouTube link and an optional custom thumbnail. You can find it again in **Your videos**.
- Select your profile picture to switch between light and dark themes.

Added links, thumbnails, theme, subscriptions, likes, saved videos, history and comments live in this browser's local storage. They do not change a YouTube account. Clearing site data removes local changes.

The optional **Sync to GitHub** action in the account menu writes the regular video catalog, including local additions and uploaded thumbnails, to `data/videos.json` in `bati58/youtube.com-clone`. It requires repository write access. The remember option stores the token in browser local storage. The site still loads its built-in catalog from `scripts/videos.js`.

## Development

- `npm run ci` runs ESLint, Stylelint and the Jest tests.
- `scripts/videos.js` contains the catalog. `scripts/library.js` manages local data and YouTube URL parsing.
- `scripts/ui.js`, `scripts/icons.js` and `scripts/cards.js` provide the shared navigation, icons, menus and video cards.
- `scripts/render.js` handles the feed. `scripts/create.js` handles adding videos and the optional GitHub sync. `scripts/watch.js` handles playback, recommendations and comments.

## Assets

Roboto is bundled under its [SIL Open Font License](fonts/LICENSE).

The Shorts shelf links to clips by [Jesser](https://www.youtube.com/shorts/VDprOBSMZzk), [GoPro](https://www.youtube.com/shorts/8sd5myz-qts), [Creative Savant](https://www.youtube.com/shorts/SA980y3PcIM), [That's Amazing Shorts](https://www.youtube.com/shorts/mZRKLe9ZQdo), [Nick DiGiovanni](https://www.youtube.com/shorts/ai_9qHgUxUs) and [MrBeast 2](https://www.youtube.com/shorts/hG8lvpNx8Oc). The local preview images come from the corresponding YouTube thumbnails.
