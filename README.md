# YouTube Clone

A responsive, front-end YouTube demo built with HTML, CSS and vanilla JavaScript. The default Home feed includes 60 videos and six Shorts. The Shorts shelf follows two complete video rows in all five grid layouts. View counts, upload ages, notifications and initial subscriptions come from a static sample catalog.

## Run locally

Run `npm ci` and `npm run dev`, then open [localhost:5173](http://localhost:5173). You can also serve this directory with `python -m http.server 8000` and open [localhost:8000](http://localhost:8000).

Use a local HTTP server for playback and consistent storage between pages. The sample thumbnails, icons and Roboto font are included. Playing a video loads the YouTube embed and requires internet access. Use **Watch on YouTube** if the uploader restricts embedded playback.

## Using the demo

- Press `/` to search. Use the arrow keys to select a suggestion, then filter results by video type or duration. Voice search requires browser support and microphone permission.
- Open a video's menu to save it to Watch later or a custom playlist, add it to the queue, share its YouTube link or browse its channel. Start playback from the queue to advance automatically. **Play all** replaces the queue with the selected playlist.
- Open **You** for history, playlists, Watch later and liked videos. Choose **Your channel** to customize your profile or manage local videos.
- Use the arrows beside **You**, **Subscriptions**, **Explore** and **More from YouTube** to collapse or expand each group. The sidebar remembers your choices for each profile.
- On a phone, tap the compass next to the Home topics to open the sidebar. Tap **…more** on a video for details or open **Comments** to read and post comments. Swipe up or down on a Short’s preview to switch clips. During playback, use the previous and next buttons below the player.
- Select **Create** to add a YouTube link and an optional thumbnail. Remove added links from the **Your videos** menu.
- On the watch page, use `T` for theater mode on desktop. Use the up and down arrow keys to browse Shorts. Press `?` for keyboard shortcuts.

## Profiles and privacy

Open **Your channel** and select **Add banner** or **Edit banner**. Adjust the vertical position in the preview, then select **Save**. Your custom banner appears on **Your channel** and **You**. Choose **Reset** and save to restore the original banner.

Use **Edit profile** to change your picture and banner together. Choose a PNG, JPG or WebP up to 10 MB per image and check the previews before saving. The browser resizes each image and stores it with the local profile. Use the same browser, profile and site address to see your changes. For example, `localhost:5173`, `127.0.0.1:5173` and GitHub Pages each have separate storage. Clearing site data removes these images.

Select the avatar to edit your name, handle, picture and channel description. **Switch account** lets you add or select a local profile. The original PixelRoots Studio profile retains saved activity from earlier versions. **Sign out** starts a guest session whose activity lasts for the tab. Anyone using this browser can select an existing profile. There is no Google sign-in.

Each profile keeps its own local videos, subscriptions, comments, likes, playlists, history and preferences. Queues last for the tab. Choose **Your data in YouTube** to pause or clear search and watch history. Clearing watch history also removes saved playback positions. **Appearance** offers light, dark and device themes. **Settings** controls progress bars, the notification badge and the Home Shorts shelf.

The optional **Settings → Sync to GitHub** action writes the regular video catalog, including local additions and uploaded thumbnails, to `data/videos.json` in `bati58/youtube.com-clone`. It requires repository write access. The remember option stores the token in browser local storage. The site still loads its built-in catalog from `scripts/videos.js`.

## Development

- `npm run ci` runs ESLint, Stylelint and the Jest tests.
- `scripts/videos.js` contains the catalog. `scripts/library.js` manages local data and YouTube URL parsing.
- `scripts/ui.js`, `scripts/icons.js` and `scripts/cards.js` provide the shared navigation, icons, menus and video cards.
- `scripts/profiles.js` and `scripts/account.js` handle local profiles and preferences. `scripts/collections.js` manages playlists and the queue.
- `scripts/render.js`, `scripts/search.js` and `scripts/sections.js` handle the feed, search and library pages. `scripts/create.js` handles adding videos and the optional GitHub sync. `scripts/watch.js` uses the YouTube IFrame API for playback progress and queue navigation.

## Assets

Roboto is bundled under its [SIL Open Font License](fonts/LICENSE).

The video entries in `scripts/videos.js` link to the original uploads on YouTube. The project stores thumbnails and channel pictures locally. Video playback uses the YouTube player.

The Shorts shelf links to clips by [Jesser](https://www.youtube.com/shorts/VDprOBSMZzk), [GoPro](https://www.youtube.com/shorts/8sd5myz-qts), [Creative Savant](https://www.youtube.com/shorts/SA980y3PcIM), [That's Amazing Shorts](https://www.youtube.com/shorts/mZRKLe9ZQdo), [Nick DiGiovanni](https://www.youtube.com/shorts/ai_9qHgUxUs) and [MrBeast 2](https://www.youtube.com/shorts/hG8lvpNx8Oc). The local preview images come from the corresponding YouTube thumbnails.
