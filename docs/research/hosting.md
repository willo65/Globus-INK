# Hosting the first demonstration

[Research index](README.md) · Decision note, 16 December 2026

**Recommendation:** build a standalone static exhibit. Preview it on GitHub Pages if a public preview is desirable. For the intended address, publish the build into the existing website's `/globus/` directory if that host supports static subdirectories. Confirm the current site's deployment process first. No hosting settings have been changed.

| Path | Advantage | Constraint |
| --- | --- | --- |
| Existing site at `oconnelltx.com/globus/` | Preserves the project brief's address and keeps site navigation together. | Need a safe way to publish a subdirectory without replacing the rest of the site. Check redirects, cache and fallback rules. |
| GitHub Pages project site at `willo65.github.io/Globus-INK/` | A public, reviewable build from this repository with no app server. | Separate URL. Project path is case sensitive. A public preview is visible before formal release. |
| Dedicated static host at `globus.oconnelltx.com` | Independent releases and rollback if the parent site is awkward to update. | Separate DNS and TLS setup. A subdomain alone does not serve the intended subdirectory. |

DNS selects a host. To keep the exact path while hosting separately, the existing web server or edge service must route the path, or its build must include the exhibit files. Keep the emulator independent of mail infrastructure.

## Build contract

- Proposed stack: TypeScript for deterministic state and tests, a replaceable WebGL globe renderer and HTML controls. Choose Three.js after a small sphere trial. Keep the clock independent of animation frames.
- With [Vite's public base path](https://vite.dev/guide/build.html#public-base-path), build for `/globus/` on the main site or `/Globus-INK/` on Pages. Bundle textures through imports or use the configured base for dynamic URLs. Test under the final prefix, including a hard refresh. A successful local root build can hide broken asset paths.
- Start with one HTML entry point and no router, account, database, telemetry or advertising. Ship a keyboard-accessible text readout even when the 3D context fails. Defer live ISS data and its freshness, licensing and network requirements.
- On changes, run math fixtures, build and smoke-test the page, fonts and textures on desktop and phone. Release only the built directory. Preserve the last known good bundle, publish versioned assets before HTML and roll back by restoring the previous entry point and assets. Verify the parent home page is unchanged.

## Decision for the owner

If the parent site's publisher can accept a directory of files, use it. If early feedback matters more than the final URL, use a separate Pages preview first. No domain migration is necessary to start development.

Further reading: [GitHub Pages site types](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Vite deployment guide](https://vite.dev/guide/static-deploy.html#github-pages).
