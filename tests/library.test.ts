import { test, expect } from 'bun:test';
import * as ui from '../src/library/index.ts';
import { themeCSS as templateCSS } from '../src/design/themes.ts';

test('public component factories are importable without a document', () => {
  for (const name of ['Stack','Row','Grid','Panel','Surface','Button','Switch','TextInput','Select','Range','Inspector','Stepper','DataTable','TokenInput','Tabs','Disclosure','ActivityMatrix','MaterialComparator','DensityList','StateView'] as const) {
    expect(typeof ui[name]).toBe('function');
  }
});
test('library theme attributes are distinct from template attributes', () => {
  expect(ui.themeCSS()).toContain('[data-tg-theme="iris"]');
  expect(ui.themeCSS()).not.toContain('[data-theme=');
  expect(templateCSS()).toContain('[data-theme="iris"]');
  expect(Object.keys(ui.themes)).toHaveLength(21);
});
