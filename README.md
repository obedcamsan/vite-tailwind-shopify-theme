# Custom Shopify Theme

Shopify Online Store 2.0 theme with JSON/Liquid templates and a custom frontend build pipeline based on Vite, TypeScript, PostCSS, TailwindCSS, and `css-minify`.

This README documents the actual build process used by the project and the key points to watch before developing, publishing, or changing assets.

## Architecture Overview

The theme follows the standard Shopify theme structure:

- `layout/`: main storefront layouts, including `theme.liquid` and `password.liquid`.
- `templates/`: Shopify OS 2.0 JSON/Liquid templates.
- `sections/`: sections available to the Shopify theme editor.
- `snippets/`: reusable Liquid fragments.
- `config/`: theme schema and settings.
- `locales/`: translations.
- `modules/`: project frontend source code.
- `assets/`: compiled output consumed by Shopify through `asset_url`.

The main rule is: edit source files in `modules/` and Liquid/JSON files in the Shopify theme structure; treat `assets/*.min.css` and `assets/*.min.js` as generated artifacts.

## Build Stack

The project uses:

- `vite@6.2.2` to bundle JS/CSS from `modules/`.
- `typescript@4.8.4` with `noEmit` for static validation before bundling.
- `tailwindcss@3.3.2` and `autoprefixer` through PostCSS.
- `css-minify@2.0.2` to create `*.min.css` files.
- `@shopify/theme-currency` inside the global bundle.
- Shopify CLI for `shopify theme dev`.
- Theme Kit only for legacy `theme get` / `theme deploy` scripts.

The lockfile is `package-lock.json` with `lockfileVersion: 3`. For reproducible installs, use `npm ci` when the lockfile is available.

## Available Commands

```bash
npm run build
```

Runs the full build:

1. `tsc`: validates TypeScript according to `tsconfig.json`.
2. `vite build`: cleans and rebuilds `assets/` from `modules/`.
3. `npm run css`: minifies CSS and removes non-minified `.css` files.

```bash
npm run dev
```

Starts `shopify theme dev`. This command depends on Shopify CLI and the local Shopify configuration. Important: it does not run Vite in watch mode and does not automatically rebuild `modules/`.

```bash
npm run css
```

Minifies the CSS files already generated in `assets/`, then runs `scripts/clean-css.js` to remove non-minified CSS files.

```bash
npm run clean-css
```

Only removes `.css` files inside `assets/` that do not end with `.min.css`.

```bash
npm run vite-config
```

Invokes Vite with the explicit configuration. Useful for inspection, but it does not replace the full build.

```bash
npm run get-theme-kit
npm run deploy-theme-kit
npm run get-theme-kit-e
npm run deploy-theme-kit-e
```

Legacy Theme Kit scripts. They require the `theme` binary and a local `config.yml`. That file is ignored by Git and is not present in this repository.

```bash
npm run push
```

Currently points to `push-script.js`, but that file is not present in the project. Treat this script as obsolete until it is restored or removed.

## Recommended Development Flow

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Compile assets before starting the theme preview:

   ```bash
   npm run build
   ```

3. Start the Shopify preview:

   ```bash
   npm run dev
   ```

4. If JS/CSS changes are made in `modules/`, run the build again:

   ```bash
   npm run build
   ```

5. Validate the affected templates or sections in the Shopify preview.

The project does not currently have a Vite watch script. For longer frontend sessions, adding a dedicated watch script would be a useful improvement, but the reliable flow today is to rebuild manually.

## Internal `npm run build` Flow

The build configuration lives in `vite.config.ts`:

- `outDir: 'assets'`.
- `emptyOutDir: true`.
- `minify: false` in Vite.
- `entryFileNames: '[name].min.js'`.
- `assetFileNames: '[name].css'`.

Inputs processed by Rollup/Vite:

- `./modules/**/*.(js)`
- `./modules/components/**/*.(css)`
- `./modules/theme.css`

After Vite, `npm run css` runs:

```bash
css-minify --dir ./assets/ --output /assets/
node ./scripts/clean-css.js
```

As a result, the final output keeps `*.min.css` files and removes non-minified CSS files.

Critical point: because `emptyOutDir` is enabled, every build deletes `assets/` before writing the new output. Do not keep manual assets in `assets/` if they are not part of the pipeline, because they will be lost on the next build.

## Sources and Artifacts

Main CSS inputs:

- `modules/theme.css`: generates `assets/theme.min.css`.
- `modules/components/*/*.css`: generates CSS bundles by component/section.
- `modules/global/index.css`: imported by `modules/theme.css`; centralizes Tailwind and global CSS.
- `modules/global/tailwind.css`: declares `@tailwind base`, `@tailwind components`, and `@tailwind utilities`.

Main JS inputs:

- `modules/global/global.js`: generates `assets/global.min.js`.
- `modules/components/*/*.js`: generates JS bundles by component when the file is not empty.
- `modules/global/secret.js` and `modules/global/secret-response.js`: also get bundled as entries because the glob includes every JS file under `modules/`.

Currently generated artifacts:

- CSS: `banners-slider.min.css`, `cart-drawer.min.css`, `cart-items.min.css`, `collection-list.min.css`, `contact-form.min.css`, `footer.min.css`, `header.min.css`, `hero-slider.min.css`, `image-banner.min.css`, `login.min.css`, `main-collection.min.css`, `main-page.min.css`, `main-search.min.css`, `navigation-drawer.min.css`, `policies.min.css`, `product-image-mosaic.min.css`, `product-page.min.css`, `search-drawer.min.css`, `theme-filters.min.css`, `theme.min.css`.
- JS: `cart-drawer.min.js`, `cart-items.min.js`, `customer.min.js`, `flying-message.min.js`, `global.min.js`, `header.min.js`, `hero-slider.min.js`, `main-collection.min2.js`, `product-page.min.js`, `search-drawer.min.js`, `secret-response.min.js`, `secret.min.js`, `theme-filters.min.js`.

`customer.min.js` and `main-collection.min2.js` are emitted as empty chunks because their current source files do not contain effective code. Vite reports this during the build.

## Tailwind and PostCSS

`postcss.config.cjs` loads TailwindCSS and Autoprefixer.

`tailwind.config.js` scans:

- `assets/*.{liquid,js}`
- `config/*.json`
- `layout/*.liquid`
- `sections/*.liquid`
- `snippets/*.liquid`
- `templates/*.{liquid,json}`
- `templates/**/*.{liquid,json}`
- `node_modules/flowbite/**/*.js`

Tailwind is included through `modules/global/tailwind.css`, imported from `modules/global/index.css`, which is then pulled into `modules/theme.css`.

## Liquid Integration

The theme consumes bundles from Liquid using `asset_url`.

Main examples:

- `layout/theme.liquid` loads `global.min.js`, `search-drawer.min.js`, `hero-slider.min.js`, `theme.min.css`, `search-drawer.min.css`, `hero-slider.min.css`, and `policies.min.css`.
- `sections/header.liquid` loads `header.min.css`, `navigation-drawer.min.css`, and `header.min.js`.
- `sections/main-product.liquid` loads `product-page.min.css`, `product-image-mosaic.min.css`, and `product-page.min.js`.
- `snippets/cart-drawer.liquid` loads `cart-drawer.min.css` and `cart-drawer.min.js`.
- `sections/main-collection-product-grid.liquid` loads `main-collection.min.css`, `theme-filters.min.css`, and `theme-filters.min.js`.

When adding a new file under `modules/components/<name>/<name>.css`, the expected bundle is `assets/<name>.min.css`. For JS, the expected bundle is `assets/<name>.min.js`, except in cases of naming collisions or empty chunks.

## Shopify Configuration

`shopify.theme.toml` contains the local Shopify CLI configuration, including environment, store, theme, and password/token information. Do not copy credentials into documentation, issues, or commits. If the token is rotated, update only the required local file.

`.shopifyignore` prevents development files from being uploaded to the theme, including:

- `scripts/`
- `src`
- `package.json`
- `package-lock.json`
- `README.md`
- `postcss.config.cjs`
- `tsconfig.json`
- `vite.config.ts`

This means Shopify receives Liquid/JSON/config/locales/snippets/sections/templates and compiled assets, not the build toolchain.

## Verified Build

Build verified with:

```bash
npm run build
```

Result:

- `tsc` passed successfully.
- `vite build` passed successfully.
- `css-minify` generated the `*.min.css` files.
- `scripts/clean-css.js` removed non-minified CSS files.

Observed warnings:

- Browserslist/caniuse-lite is outdated.
- Vite generated empty chunks for `customer` and `main-collection`.

The Browserslist warning does not block the build, but the database should be refreshed when the team decides to update dependencies.

## Build Risks and Technical Debt

1. `assets/` is deleted on every build.

   Any manual asset that does not come from `modules/` will disappear. If the theme needs static images, scripts, or CSS that are not generated, move them to a controlled source or adjust `vite.config.ts`.

2. There are Liquid references to legacy assets that are not present in `assets/`.

   The static audit found 96 `asset_url` references: 31 exist and 65 do not. Many appear to come from Dawn or legacy sections, for example `component-card.css`, `quick-add.js`, `product-form.js`, `section-main-product.css`, `base.css`, `global.js`, and `whatsapp-button.css`.

   If a section that uses those files is rendered, Shopify may return 404s for those assets. Before enabling legacy sections, validate that their dependencies exist or migrate them into the current pipeline.

3. `npm run dev` does not rebuild frontend assets.

   Shopify CLI serves the theme, but it does not transform changes in `modules/`. Run `npm run build` after modifying JS/CSS.

4. The Vite glob includes every JS file under `modules/`.

   Helper files such as `secret.js` and `secret-response.js` are also generated as independent entries. If a file should only be an internal dependency, review the Vite inputs.

5. `npm run push` is broken.

   The script references `push-script.js`, which does not exist. Do not use it for deployments.

6. Theme Kit is legacy in this project.

   The `theme get/deploy` scripts depend on external configuration that is not included. The documented primary flow should be Shopify CLI.

## Pre-Publish Checklist

1. Run `npm run build`.
2. Check that no required assets were lost.
3. Test the modified templates/sections with `npm run dev`.
4. Confirm that `shopify.theme.toml` and local credentials are not shared.
5. Upload/publish using Shopify CLI or the team's approved flow.

