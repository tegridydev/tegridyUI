# Component API

## Lifecycle

```ts
interface ComponentHandle<P> {
  readonly element: HTMLElement;
  readonly destroyed: boolean;
  update(props: P): void;
  destroy(): void;
}
type Component<P> = (host: HTMLElement, props: P) => ComponentHandle<P>;
```

Mounting appends a component-owned root to the host; it never clears sibling content. Each instance has independent state. Configuration objects should be treated as immutable snapshots, and application state should be kept by the consumer. `update` takes the entire next configuration, not a partial patch. A successful update preserves the outer root but replaces its rendered contents, resetting internal interaction state and focus. Failed rendering leaves the previous DOM and listeners intact; arbitrary side effects in user callbacks cannot be rolled back. User events update local state and notify callbacks without remounting. Calling `destroy` twice is safe. Calling `update` after destruction throws. Explicitly destroy an instance before removing it or its host; there is no mutation observer for automatic unmounting.

The browser event callbacks are synchronous. If asynchronous work is needed, use `scope.signal` and register cleanup via `scope.cleanup`. Do not mutate the root or call its lifecycle recursively from render or cleanup callbacks. Render callbacks run in a detached staging root and should not rely on layout measurement or focus until after the component has mounted.

## Composition

`Content` is either literal text or a trusted render callback `(scope, host) => void`. Use `scope.mount(host, Component, props)` within callbacks to register children automatically. Parents destroy their children on update and teardown. Do not reuse an externally owned DOM node in a render callback if it must remain mounted elsewhere. Render callbacks are executable code, not a serialisable untrusted configuration format.

```ts
import { Grid, Panel, TokenInput, Button } from 'tegridyui';

const workspace = Grid(host, {
  minWidth: 220,
  gap: 12,
  children: [
    (scope, target) => scope.mount(target, Panel, {
      title: 'Labels',
      material: 'glass',
      children: [
        (scope, target) => scope.mount(target, TokenInput, {
          values: ['local'],
          onChange: values => console.log(values),
        }),
      ],
    }),
    (scope, target) => scope.mount(target, Button, {
      label: 'Save', variant: 'primary', onClick: () => console.log('Save'),
    }),
  ],
});
workspace.destroy();
```

## Layouts

All accept `children: readonly Content[]`. `gap` is one of `4, 8, 12, 16, 20, 24, 32` on Stack, Row, Grid and Surface. Panel provides its own spacing.

| Export | Additional props |
| --- | --- |
| `Stack` | `gap?` |
| `Row` | `gap?`, `align?` (`start`, `center`, `end`, `stretch`), `justify?` (`start`, `between`, `end`) |
| `Grid` | `gap?`, `minWidth?` (100–640 px, default 220) |
| `Panel` | `title?`, `description?`, `material?` (`solid`, `glass`, `flat`) |
| `Surface` | `gap?`, `theme?`, `aura?` (0–45%), `opacity?` (55–100%), `blur?` (0–24 px) |

Grid adapts to available container width, not just device width. Row wraps. Inspector uses a container query and a viewport fallback.

## Controls

| Export | Required props | Optional props |
| --- | --- | --- |
| `Button` | `label` | `variant`, `disabled`, `onClick` |
| `Switch` | `label` | `checked`, `disabled`, `onChange(boolean)` |
| `TextInput` | `label` | `value`, `placeholder`, `disabled`, `onChange(string)` |
| `Select` | `label`, `options: {value,label}[]` | `value`, `onChange(string)` |
| `Range` | `label`, `value` | `min`, `max`, `step`, `formatValue`, `onChange(number)` |

Select option values must be non-empty and unique. Range requires finite bounds with `min < max`.

## Advanced components

| Export | Configuration |
| --- | --- |
| `Inspector` | `items: {key,title,detail:Content,status?}[]`, `selected?`, `width?`, `onSelect(key)?`, `onResize(width)?` |
| `Stepper` | `steps: string[]`, `completed?`, `nextLabel?`, `onChange(completed)?` |
| `DataTable<T>` | `label`, `rows: T[]`, `columns: Column<T>[]`, `filter?`, `emptyMessage?` |
| `TokenInput` | `label?`, `values?`, `maxTokens?`, `maxLength?`, `onChange(values)?` |
| `Tabs` | `label`, `items: {key,label,body:Content}[]`, `active?`, `onChange(key)?` |
| `Disclosure` | `items: {title,body:Content,open?}[]` |
| `ActivityMatrix` | `label`, `days: {label,count}[]`, `columns?`, `onSelect(index)?` |
| `MaterialComparator` | `title`, `description`, `coverage?`, `onChange(coverage)?` |
| `DensityList` | `rows: {label,detail}[]`, `density?`, `onChange(density)?` |
| `StateView` | `state` (`ready`, `loading`, `empty`, `error`), `title`, `description`, `action?: {label,run}`, `body?: Content` |

Keys in Inspector, Tabs and DataTable must be unique and non-empty. TokenInput enforces trimmed unique labels, case-insensitively. By default it supports eight labels of up to 24 characters. Its callback receives a fresh array. ActivityMatrix accepts 1–14 columns. Use a sensible amount of data for small interfaces. Stepper and StateView do not execute actual network or workflow operations.

### Generic data table

```ts
import { DataTable } from 'tegridyui/data';

interface Service { name: string; latency: number; state: string }
const rows: Service[] = [
  { name: 'Gateway', latency: 24, state: 'Healthy' },
  { name: 'Cache', latency: 4, state: 'Healthy' },
];
const table = DataTable(host, {
  label: 'Services', rows,
  columns: [
    { key: 'name', label: 'Service', value: row => row.name, sortable: true },
    { key: 'latency', label: 'Latency (ms)', value: row => row.latency, sortable: true },
  ],
  filter: { label: 'Status', value: row => row.state },
});
```

Sorting and filtering operate on local data; numeric columns sort numerically. Rows are not virtualised. For generic nested mounting, use an explicit instantiation such as `scope.mount(host, DataTable<Service>, config)` so TypeScript can infer column callbacks.

## Custom components

```ts
import { defineComponent, node } from 'tegridyui/core';

const Counter = defineComponent<{ initial: number }>('counter', (scope, props) => {
  let count = props.initial;
  const button = node(scope.document, 'button', '', String(count));
  button.type = 'button';
  scope.root.append(button);
  scope.on(button, 'click', () => { button.textContent = String(++count); });
  // scope.cleanup(() => releaseYourResource());
});
```

`scope.root` is the staging content element. `scope.document` is the host's owner document. `scope.id(prefix?)` generates unique IDs for ARIA relationships. `scope.on` registers abort-scoped listeners; it accepts common DOM event names. `scope.signal` aborts during disposal. `scope.cleanup(fn)` registers a synchronous callback, run in reverse registration order; cleanup exceptions are reported without preventing other cleanup. `scope.mount` owns nested handles. `node` sets text via `textContent`, and `content` inserts literal text or executes an explicitly trusted render callback.

## Themes and materials

```ts
import 'tegridyui/styles.css';
import { applyTheme } from 'tegridyui';
applyTheme(host, 'tide');
host.dataset.tgTransparency = 'off';
```

The library stylesheet uses `.tg-ui` for component styles and `[data-tg-theme]` for theme declarations. It does not load the template stylesheet or reset the host document. CSS custom properties are inherited, so a host can override `--surface`, `--text`, `--accent`, `--border` and other semantic tokens. Nested `Surface` instances can select independent themes. A host application can still override component styles because there is no Shadow DOM. Reduced motion and reduced transparency preferences are respected; the explicit transparency setting provides a fallback.

## Compatibility

Browser-only DOM rendering, modern ES2022 JavaScript, native form controls and modern CSS. The package can be imported without a DOM, but mounting requires one. No SSR renderer, hydration, reactive scheduler, network client, sanitiser for arbitrary custom render functions, or component marketplace. No formal WCAG certification.
