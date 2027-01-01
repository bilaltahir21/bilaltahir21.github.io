<a href="https://peelku.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://peelku.com/assets/img/banner-dusk.svg">
    <img src="https://peelku.com/assets/img/banner-morning.svg" width="100%" alt="Hi, I'm Bilal. An orange rises over a painted orange grove and peels itself.">
  </picture>
</a>

# peelku.com

My personal site: a [blog](https://peelku.com/blog/), my [resume](https://peelku.com/resume/) and an orange grove you can play with.

The grove is painted stroke by stroke in the browser. It is plain JavaScript on a canvas, with no libraries, no image files for the scene and no audio files.

## Things to try

- Shake a tree, then pick up the oranges and throw them
- Drag, spin or tap the big orange
- Make it rain juice and watch it fill up
- Click the cow

| Key | What it does |
|---|---|
| <kbd>D</kbd> | Switch between morning and dusk |
| <kbd>G</kbd> | Open ten small retro games |
| <kbd>R</kbd> | Start or stop the juice rain, on the home page |
| <kbd>M</kbd> | Sound on or off |

Everything works by touch too. If your device asks for reduced motion, the scene stays still until you play with it.

## Development

You need Ruby 3 and Bundler.

```sh
git clone https://github.com/bilaltahir21/bilaltahir21.github.io.git
cd bilaltahir21.github.io
bundle install
bundle exec jekyll serve
```

Then open http://127.0.0.1:4000.

## Write a post

Add a file such as `_posts/2027-01-15-my-first-post.md`:

```markdown
---
title: My first post
description: One sentence for search results.
---

Write here in Markdown.
```

Push to `main` and GitHub Pages publishes it. The blog list, sitemap and RSS feed update by themselves.

## Where things are

```
├── index.html            Home page
├── resume.html           Resume
├── blog/                 List of posts
├── _posts/               Blog posts, one Markdown file each
├── 404.html              Page not found
├── _layouts/             Page templates: default, grove and post
├── _includes/            Shared parts: head, header, scripts, grove, structured data
│   └── site.css          All styles, and the one colour palette the painting also uses
├── assets/
│   ├── js/
│   │   ├── site.js       Dark mode, shortcuts and fast page changes, on every page
│   │   ├── grove.js      The painting, physics, animals and weather
│   │   ├── games.js      The games, loaded only when opened
│   │   └── sound.js      Every sound, made in the browser
│   └── img/              Icon, link preview and GitHub banners
├── feed.xml              RSS feed
├── sitemap.xml
├── robots.txt
└── _config.yml           Site settings
```

Styles are built into each page instead of being a separate file, so pages appear sooner.

## How it is hosted

Built with [Jekyll](https://jekyllrb.com) and hosted on [GitHub Pages](https://pages.github.com).

## Contact

[hello@peelku.com](mailto:hello@peelku.com) or [LinkedIn](https://www.linkedin.com/in/bilaltahir2178/)

## License

All rights reserved. You are welcome to read the code, but not to use or copy it without my permission. See [LICENSE](LICENSE).
