# So Quoteable Style Guide

Baseline style direction from `docs/mockups/20260610-1919-baseline-style-2.html`.

## Principles

- Dark interface by default.
- Minimal operational surfaces, not a marketing dashboard.
- No gradients, decorative blobs, glass effects, or heavy shadows.
- Prefer dense but readable layouts for admin and data surfaces.
- Use color sparingly for state, identity, and emphasis.

## Color Tokens

| Token | Hex | Use |
|---|---:|---|
| `--bg` | `#0b0d10` | Page background. |
| `--nav` | `#111419` | Top navigation background. |
| `--panel` | `#151922` | Primary panels, cards, tables. |
| `--panel-2` | `#101318` | Nested panels, metric cells, quieter surfaces. |
| `--line` | `#2b303a` | Borders, dividers, table rows. |
| `--text` | `#f7f7f4` | Primary text. |
| `--muted` | `#9fa6b2` | Secondary text, table headers, metadata. |
| `--accent` | `#f0d36a` | Brand emphasis, admin role, selected highlights. |
| `--blue` | `#98b4ff` | Informational activity/state accent. |
| `--green` | `#8ee0a1` | Success activity/state accent. |

Additional derived colors:

- Active nav background: `#222733`
- Button background: `#1a1f29`
- Monospace secondary text: `#cdd3df`
- Admin badge border: `rgba(240, 211, 106, .45)`

## Typography

Use the system sans stack:

```css
font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

Use the system monospace stack for IDs and technical values:

```css
font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
```

Default rules:

- Letter spacing is `0`.
- Body text: `14px` to `15px`.
- Top nav: `14px`.
- User/account pill: `13px`.
- Page title: `28px`, `line-height: 1.15`.
- Panel title: `16px`, `font-weight: 720`.
- Table header: `12px`, uppercase, `font-weight: 700`.
- Metadata: `12px`, muted.
- Metric number: `28px`, `line-height: 1`.
- Brand weight: `780`.

## Layout

### Page

- Page background uses `--bg`.
- Main content width:

```css
width: min(1180px, calc(100% - 32px));
margin: 0 auto;
padding: 28px 0 44px;
```

- Default section gap: `18px`.
- Page header bottom margin: `22px`.

### Top Nav

- Top nav is always present.
- Height: `min-height: 60px`.
- Horizontal padding: `24px`.
- Background: `--nav`.
- Bottom border: `1px solid --line`.
- Layout: brand left, nav center, account/status right.
- Gap between major regions: `24px`.
- Nav item padding: `8px 12px`.
- Active nav item uses `#222733` with primary text.

### Responsive Nav

At widths below `820px`:

- Top nav stacks vertically.
- Padding changes to `14px 16px`.
- Nav wraps when needed.

## Surfaces

Use `6px` as the baseline radius:

```css
--radius: 6px;
```

Panels:

- Border: `1px solid --line`.
- Radius: `6px`.
- Background: `--panel`.
- No box shadow by default.

Panel headers:

- Padding: `16px 18px`.
- Border bottom: `1px solid --line`.
- Align title and metadata on a horizontal row.

Nested surfaces:

- Use `--panel-2`.
- Keep padding between `14px` and `18px`.

## Tables

Tables are dense and scan-friendly:

- Full width.
- `border-collapse: collapse`.
- Font size: `14px`.
- Header cells: muted, uppercase, `12px`.
- Cell padding: `13px 18px`.
- Row divider: `1px solid --line`.
- Last row removes the bottom border.
- Technical IDs use monospace at `12px`.

On mobile:

- Table panels may scroll horizontally.
- Keep table cell content on one line when the table is horizontally scrollable.

## Buttons And Pills

Buttons:

- Display: `inline-flex`.
- Minimum height: `38px`.
- Padding: `0 14px`.
- Border: `1px solid --line`.
- Radius: `6px`.
- Background: `#1a1f29`.
- Text: `--text`.
- Font size: `14px`.
- Font weight: `650`.

User/account pill:

- Padding: `6px 10px`.
- Border: `1px solid --line`.
- Radius: `999px`.
- Text: `--muted`.
- Font size: `13px`.

Badges:

- Minimum height: `24px`.
- Padding: `0 8px`.
- Radius: `999px`.
- Border: `1px solid --line`.
- Font size: `12px`.
- Font weight: `650`.
- Admin badge uses `--accent` text and `rgba(240, 211, 106, .45)` border.

## Data And Activity Layouts

Primary admin/data layout:

```css
display: grid;
grid-template-columns: 1.45fr .85fr;
gap: 18px;
```

Right-side stack:

```css
display: grid;
gap: 18px;
```

Metric grid:

```css
display: grid;
grid-template-columns: 1fr 1fr;
gap: 10px;
padding: 18px;
```

Activity rows:

- Use a `9px` circular state dot.
- Use muted `13px` copy with `line-height: 1.45`.
- Use `--green`, `--accent`, and `--blue` only for meaningful state cues.

## Responsive Breakpoint

Use `820px` as the first layout breakpoint.

Below `820px`:

- Stack the top nav vertically.
- Stack page headers vertically.
- Collapse two-column grids to one column.
- Allow data panels to scroll horizontally.
- Preserve readable padding and avoid shrinking text below the baseline sizes.
