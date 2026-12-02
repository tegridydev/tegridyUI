import { defineComponent, node, button, label, content, clamp, requireUnique, type Content } from './core.ts';
export interface ButtonProps {
    label: string;
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    disabled?: boolean;
    onClick?: () => void;
}
export const Button = defineComponent<ButtonProps>('button', (s, p) => {
    const b = button(s, p.label, () => p.onClick?.(), p.variant ?? 'secondary');
    b.disabled = !!p.disabled;
    s.root.append(b);
});
export interface SwitchProps {
    label: string;
    checked?: boolean;
    disabled?: boolean;
    onChange?: (checked: boolean) => void;
}
export const Switch = defineComponent<SwitchProps>('switch', (s, p) => {
    const input = node(s.document, 'input', 'tg-switch');
    input.type = 'checkbox';
    input.setAttribute('role', 'switch');
    input.checked = !!p.checked;
    input.disabled = !!p.disabled;
    s.on(input, 'change', () => p.onChange?.(input.checked));
    const l = label(s, p.label, input);
    l.classList.add('tg-switch-label');
    s.root.append(l);
});
export interface InputProps {
    label: string;
    value?: string;
    placeholder?: string;
    disabled?: boolean;
    onChange?: (value: string) => void;
}
export const TextInput = defineComponent<InputProps>('input', (s, p) => {
    const i = node(s.document, 'input', 'tg-input');
    i.type = 'text';
    i.value = p.value ?? '';
    i.placeholder = p.placeholder ?? '';
    i.disabled = !!p.disabled;
    s.on(i, 'input', () => p.onChange?.(i.value));
    s.root.append(label(s, p.label, i));
});
export interface SelectProps {
    label: string;
    options: readonly {
        value: string;
        label: string;
    }[];
    value?: string;
    onChange?: (value: string) => void;
}
export const Select = defineComponent<SelectProps>('select', (s, p) => {
    requireUnique(p.options.map(o => o.value));
    const el = node(s.document, 'select', 'tg-input');
    for (const o of p.options) {
        const opt = node(s.document, 'option', '', o.label);
        opt.value = o.value;
        el.append(opt);
    }
    if (p.value !== undefined && p.options.some(o => o.value === p.value))
        el.value = p.value;
    el.disabled = !p.options.length;
    s.on(el, 'change', () => p.onChange?.(el.value));
    s.root.append(label(s, p.label, el));
});
export interface RangeProps {
    label: string;
    min?: number;
    max?: number;
    value: number;
    step?: number;
    formatValue?: (value: number) => string;
    onChange?: (value: number) => void;
}
export const Range = defineComponent<RangeProps>('range', (s, p) => {
    const min = p.min ?? 0, max = p.max ?? 100;
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min)
        throw new Error('Invalid range');
    const input = node(s.document, 'input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    if(p.step!==undefined&&(!Number.isFinite(p.step)||p.step<=0))throw new Error('Invalid range step');
    input.step = p.step===undefined?'any':String(p.step);
    input.value = String(clamp(p.value, min, max));
    const display=()=>p.formatValue?.(input.valueAsNumber)??input.value;
    const output = node(s.document, 'output', 'tg-muted', display());
    s.on(input, 'input', () => {
        output.value = display();
        p.onChange?.(input.valueAsNumber);
    });
    const l = label(s, p.label, input);
    l.append(output);
    s.root.append(l);
});
export interface DisclosureProps {
    items: readonly {
        title: string;
        body: Content;
        open?: boolean;
    }[];
}
export const Disclosure = defineComponent<DisclosureProps>('disclosure', (s, p) => {
    s.root.classList.add('tg-disclosures');
    for (const item of p.items) {
        const d = node(s.document, 'details');
        d.open = !!item.open;
        d.append(node(s.document, 'summary', '', item.title));
        const body = node(s.document, 'div', 'tg-disclosure-body');
        d.append(body);
        s.root.append(d);
        content(s, body, item.body);
    }
});
export interface TabsProps {
    label: string;
    items: readonly {
        key: string;
        label: string;
        body: Content;
    }[];
    active?: string;
    onChange?: (key: string) => void;
}
export const Tabs = defineComponent<TabsProps>('tabs', (s, p) => {
    requireUnique(p.items.map(x => x.key));
    const list = node(s.document, 'div', 'tg-tabs');
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', p.label);
    s.root.append(list);
    const tabs: HTMLButtonElement[] = [], panels: HTMLElement[] = [];
    let active = Math.max(0, p.items.findIndex(x => x.key === p.active));
    const select = (n: number, notify: boolean) => {
        const changed = active !== n;
        active = n;
        tabs.forEach((t, i) => {
            t.tabIndex = i === n ? 0 : -1;
            t.setAttribute('aria-selected', String(i === n));
            panels[i]!.hidden = i !== n;
        });
        if (notify && changed && p.items[n])
            p.onChange?.(p.items[n]!.key);
    };
    p.items.forEach((x, i) => {
        const t = button(s, x.label, () => select(i, true), 'tg-tab');
        t.id = s.id('tab');
        t.setAttribute('role', 'tab');
        const panel = node(s.document, 'div', 'tg-tabpanel');
        panel.id = s.id('panel');
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', t.id);
        panel.tabIndex = 0;
        t.setAttribute('aria-controls', panel.id);
        list.append(t);
        s.root.append(panel);
        tabs.push(t);
        panels.push(panel);
        content(s, panel, x.body);
        s.on(t, 'keydown', e => {
            const n = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
            if (n >= 0) {
                e.preventDefault();
                select(n, true);
                tabs[n]?.focus();
            }
        });
    });
    select(active, false);
});
export interface TokenInputProps {
    label?: string;
    values?: readonly string[];
    maxTokens?: number;
    maxLength?: number;
    onChange?: (values: readonly string[]) => void;
}
export const TokenInput = defineComponent<TokenInputProps>('token-input', (s, p) => {
    const max = Math.floor(clamp(p.maxTokens ?? 8, 1, 100, 8)), length = Math.floor(clamp(p.maxLength ?? 24, 1, 256, 24));
    const values = [...p.values ?? []].map(x => x.trim());
    requireUnique(values.map(x => x.toLowerCase()));
    if (values.length > max || values.some(x => x.length > length))
        throw new Error('Initial tokens exceed limits');
    const list = node(s.document, 'div', 'tg-tokens');
    const form = node(s.document, 'form', 'tg-row');
    const input = node(s.document, 'input', 'tg-input');
    input.maxLength = length;
    input.required = true;
    const field = label(s, p.label ?? 'New label', input);
    field.classList.add('tg-grow');
    const add = node(s.document, 'button', 'tg-button primary', 'Add label');
    add.type = 'submit';
    const message = node(s.document, 'p', 'tg-muted', `Up to ${max} unique labels.`);
    message.setAttribute('role', 'status');
    form.append(field, add);
    s.root.classList.add('tg-stack');
    s.root.append(list, form, message);
    const draw = () => {
        list.replaceChildren();
        for (const [i, v] of values.entries()) {
            const b = node(s.document, 'button', 'tg-token', `${v} ×`);
            b.type = 'button';
            b.dataset.index = String(i);
            b.setAttribute('aria-label', `Remove ${v}`);
            list.append(b);
        }
    };
    s.on(list, 'click', e => {
        const b = (e.target as Element).closest<HTMLButtonElement>('button[data-index]');
        if (!b || !list.contains(b))
            return;
        const n = Number(b.dataset.index);
        if (!Number.isInteger(n) || n < 0 || n >= values.length)
            return;
        const removed = values.splice(n, 1)[0];
        draw();
        input.focus();
        message.textContent = `Removed ${removed}`;
        p.onChange?.([...values]);
    });
    s.on(form, 'submit', e => {
        e.preventDefault();
        const v = input.value.trim();
        if (!v || v.length > length || values.length >= max || values.some(x => x.toLowerCase() === v.toLowerCase())) {
            message.textContent = 'Use a unique label within the limits.';
            return;
        }
        values.push(v);
        input.value = '';
        draw();
        input.focus();
        message.textContent = `Added ${v}`;
        p.onChange?.([...values]);
    });
    draw();
});
