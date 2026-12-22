# Syncfusion wrappers

Thin wrappers live in this folder so a later app can use Syncfusion without copying business types into the control. The catalog at `/catalog` is the browser for this set. It is driven by the per-group files in `src/app/features/catalog/registry/`, which `sf-catalog.registry.ts` assembles and checks. The catalog types and demo context live in `catalog-demo/` here, so `shared` never imports `features`.

## File contract

- Path: `src/app/shared/sf/sf-<name>/sf-<name>.ts`
- Selector: `app-sf-<name>`
- Export the component, its public types, and any opt-in provider arrays from `index.ts`. `npm run catalog-coverage` fails when a wrapper is missing from the barrel. The `SF_*_PROVIDERS` arrays are public opt-in API: only the barrel exports some of them, and having no caller inside this repo is expected.
- Standalone component. `ChangeDetectionStrategy.OnPush`.
- Use `input()`, `output()`, and `model()` signals. Do not use business or domain types. Mock data stays in the catalog demo.

## Inputs

Expose a small set of first-class inputs for the common case. Also expose a typed `options` input:

```ts
readonly options = input<Partial<GridModel>>({});
```

Pass `options()` through to the Syncfusion component so a caller can set any property without forking the wrapper. When both a first-class input and `options` set the same property, `options` wins.

Feature services are opt-in. Export a provider array and let the caller add it only on screens that need the feature:

```ts
export const SF_GRID_EDIT_PROVIDERS = [EditService];
```

Do not register editing, export, or other heavy services on the wrapper by default.

## Option helpers

`sf-options.ts` is the only place for option plumbing: `sfOption` and `bindSfOptions` (the typed `options` input), `sfPickOption`, `sfHas` and `sfRest` (read a first-class input or `options`, pass the rest through), `watchSfOptions`, `applySfModel`, and the list and icon helpers `sfStringList`, `sfFields` and `sfIconTemplate`. `sf-model.ts` keeps `isMotionOff` and `copyDate`. Do not add another options helper file.

## Motion, theme, locale

- Accept the shared `motion` input (`MotionInput` from `shared/motion`) where the control is wrapped in `app-motion-wrapper`. Layout widgets that measure themselves pass `'none'`.
- Canvas and SVG controls (charts, gauges, maps, diagram) read `ThemeService.sfTheme()` so they repaint when the shell switches light and dark.
- Add Thai strings for every new package in `src/app/core/syncfusion-th.ts`. Do not hard-code locale text inside the wrapper.

## Grid rows

`app-sf-grid` is skinned centrally in `src/styles/sf/_grid.scss`. Rows rise in one by one and progress bars grow when the grid is drawn; paging or sorting redraws them. Virtual and infinite scroll turn this off. `selectionChange` emits every selected record, and `clearSelection()` resets it. Cell templates receive the row as `$implicit` and the column as `column`.
## Preview components

Modern Rich Text Editor, Form Builder, and Form Renderer are Preview. Put them behind `SF_PREVIEW_ENABLED` from `sf-preview.ts`. The token defaults to `false`. The `/catalog` route provides `true`, which is the only place a preview control should render. Do not import a preview wrapper from a business screen.

Form Builder (`@syncfusion/ej2-angular-form-builder`) and Form Renderer (`@syncfusion/ej2-angular-form-renderer`) have no 32.2.x release. Do not install a later major just to wrap them.

## Demos and remote features

Catalog demos use in-file mock data. Upload, file manager, and AI features stay offline:

- `SfAiMockService` (`sf-ai-mock/sf-ai-mock.ts`) returns canned Smart Paste lines, Smart TextArea `OK:[...]` suggestions, and a streamed AssistView reply. Pass `smartPasteHandler` and `smartSuggestHandler` straight to those components. For AI AssistView, pass `stream` to `SfAiAssistViewComponent.assist`. The wrapper calls `addPromptResponse(chunk.text, chunk.final)`.
- Smart Paste reads `data-smartpaste-description` on each form control (Syncfusion 32.2.9). The button and the fields must sit in the same `<form>`. A textarea with `id="custom-clipboard"` supplies offline clipboard text.
- Inline AI Assist is not a component in `@syncfusion/ej2-angular-interactive-chat` 32.2.9. That package exports AIAssistView and ChatUI only. `SfInlineAiAssistComponent` is a local placeholder: it anchors a prompt popup to a target and streams through `SfAiMockService`. `SF_INLINE_AI_ASSIST_GAP` states that limit. Do not treat the placeholder as a Syncfusion control, and do not put it behind `SF_PREVIEW_ENABLED` (that token is only for Modern Rich Text Editor, Form Builder, and Form Renderer).
- Colocated demos for the AI wrappers live next to the component (`sf-<name>.demo.ts`). The catalog loader should import those classes. They read `CatalogDemoContext` when the host provides it, except the inline placeholder demo, which always shows the gap.
- File upload and file manager demos use an HTTP interceptor or an in-memory provider. Do not call a real backend.
- Colocated form demos live next to the component (`sf-<name>.demo.ts`). The catalog loader should import those classes. They read `CatalogDemoContext` when the host provides it. Form Builder and Form Renderer demos render the preview gap.

## Packages and themes

Angular packages are pinned to the newest 32.2.x build each package actually published. `scripts/build-sf-themes.mjs` concatenates each package's `styles/tailwind3-lite.css` into `public/assets/themes/`. Charts, gauges, heatmap, maps, treemap, and progress bar do not ship that file in 32.2.x. They take color from the theme token header.
