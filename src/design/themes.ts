/** Original palettes and the optional Catppuccin reference themes. */
export interface Theme {
    name: string;
    light: boolean;
    base: string;
    mantle: string;
    surface: string;
    raised: string;
    text: string;
    muted: string;
    border: string;
    accent: string;
    onAccent: string;
    blue: string;
    green: string;
    yellow: string;
    red: string;
    teal: string;
}
export const themes = {
    tegridy: { name: 'Tegridy', light: false, base: '#191f2b', mantle: '#141925', surface: '#232c3b', raised: '#2d384a', text: '#e4eaf6', muted: '#aab8cc', border: '#3b495d', accent: '#a4b8f3', onAccent: '#172138', blue: '#91c4f2', green: '#95d9b4', yellow: '#f2d2a0', red: '#f2a4ac', teal: '#83d9cd' },
    iris: { name: 'Iris', light: false, base: '#1b1c2a', mantle: '#151622', surface: '#262839', raised: '#303346', text: '#e1e4f6', muted: '#aeb4ce', border: '#41455b', accent: '#bca5fa', onAccent: '#211a35', blue: '#8ab8f2', green: '#a3dfc0', yellow: '#f2d09d', red: '#f5a3b5', teal: '#82d8d0' },
    slate: { name: 'Slate', light: false, base: '#191f2b', mantle: '#141925', surface: '#232c3b', raised: '#2d384a', text: '#e4eaf6', muted: '#aab8cc', border: '#3b495d', accent: '#a4b8f3', onAccent: '#172138', blue: '#91c4f2', green: '#95d9b4', yellow: '#f2d2a0', red: '#f2a4ac', teal: '#83d9cd' },
    dusk: { name: 'Dusk', light: false, base: '#252032', mantle: '#1b1826', surface: '#352d43', raised: '#443852', text: '#f2e9f8', muted: '#c2b4d0', border: '#554762', accent: '#e1b1e9', onAccent: '#302138', blue: '#a9b9f7', green: '#a8e0ca', yellow: '#f2cf9e', red: '#f5a1b7', teal: '#87dcd5' },
    carbon: { name: 'Carbon', light: false, base: '#121820', mantle: '#0d1219', surface: '#1b242e', raised: '#24323e', text: '#e0e9ef', muted: '#a2b4c3', border: '#354550', accent: '#8fdecf', onAccent: '#122a29', blue: '#92bafa', green: '#9addb0', yellow: '#efd095', red: '#f3a2a4', teal: '#8fdecf' },
    citron: { name: 'Citron', light: true, base: '#f5f5ed', mantle: '#e9eee1', surface: '#fcfdf8', raised: '#e7eddb', text: '#24362e', muted: '#506554', border: '#b6c3ad', accent: '#c7e993', onAccent: '#26372b', blue: '#326c89', green: '#306744', yellow: '#815e19', red: '#a13b55', teal: '#316e69' },
    linen: { name: 'Linen', light: true, base: '#f6f1ed', mantle: '#ece5df', surface: '#fffaf6', raised: '#eee3dc', text: '#392f38', muted: '#6c5b66', border: '#cbbcbf', accent: '#b987a4', onAccent: '#241821', blue: '#395d9a', green: '#38694c', yellow: '#805d20', red: '#a33354', teal: '#386e6d' },
    tide: { name: 'Tide', light: false, base: '#14252b', mantle: '#101e24', surface: '#1d333b', raised: '#29434a', text: '#e0f1ef', muted: '#a4c4c5', border: '#3a555c', accent: '#87dccc', onAccent: '#12332e', blue: '#8abcf3', green: '#a8dfb5', yellow: '#eed29a', red: '#f2a3b2', teal: '#87dccc' },
    porcelain: { name: 'Porcelain', light: true, base: '#eef2f7', mantle: '#e2e8ef', surface: '#fbfdff', raised: '#e3eaf3', text: '#263850', muted: '#526680', border: '#b9c6d7', accent: '#91a9e8', onAccent: '#1b2949', blue: '#275cb1', green: '#35684c', yellow: '#815d19', red: '#a23854', teal: '#286c70' },
    mocha: { name: 'Mocha', light: false, base: '#1e1e2e', mantle: '#181825', surface: '#313244', raised: '#38394c', text: '#cdd6f4', muted: '#a6adc8', border: '#45475a', accent: '#cba6f7', onAccent: '#1e1e2e', blue: '#89b4fa', green: '#a6e3a1', yellow: '#f9e2af', red: '#f38ba8', teal: '#94e2d5' },
    latte: { name: 'Latte', light: true, base: '#eff1f5', mantle: '#e6e9ef', surface: '#ffffff', raised: '#e6e9ef', text: '#4c4f69', muted: '#62657a', border: '#ccd0da', accent: '#8839ef', onAccent: '#ffffff', blue: '#1e57c9', green: '#287b17', yellow: '#986100', red: '#b5214d', teal: '#147c76' },
    frappe: { name: 'Frappé', light: false, base: '#303446', mantle: '#292c3c', surface: '#414559', raised: '#51576d', text: '#c6d0f5', muted: '#b5bdd9', border: '#626880', accent: '#ca9ee6', onAccent: '#303446', blue: '#a5bbef', green: '#a6d189', yellow: '#e5c890', red: '#efa1a2', teal: '#81c8be' },
    macchiato: { name: 'Macchiato', light: false, base: '#24273a', mantle: '#1e2030', surface: '#363a4f', raised: '#414559', text: '#cad3f5', muted: '#a5adcb', border: '#494d64', accent: '#c6a0f6', onAccent: '#24273a', blue: '#8aadf4', green: '#a6da95', yellow: '#eed49f', red: '#ed8796', teal: '#8bd5ca' },
    ember: { name: 'Ember', light: false, base: '#201a19', mantle: '#171211', surface: '#302523', raised: '#3e302b', text: '#f3e5df', muted: '#c6b1a8', border: '#59423b', accent: '#f0b38b', onAccent: '#301a12', blue: '#a6c6ef', green: '#a9d8ae', yellow: '#f1cb85', red: '#f1a0a4', teal: '#9fd3c3' },
    moss: { name: 'Moss', light: false, base: '#18221d', mantle: '#121a15', surface: '#25332a', raised: '#344236', text: '#e6efe2', muted: '#b5c7b5', border: '#465b49', accent: '#b7d69a', onAccent: '#182a15', blue: '#9bc6e6', green: '#aed6a6', yellow: '#e7ce95', red: '#f1a2a1', teal: '#94d4c3' },
    nocturne: { name: 'Nocturne', light: false, base: '#171827', mantle: '#11121d', surface: '#242638', raised: '#33354a', text: '#e6e7f9', muted: '#b8bad6', border: '#494c65', accent: '#aab2ff', onAccent: '#1a2041', blue: '#90c7ee', green: '#a6e0c9', yellow: '#efcf99', red: '#f1a1bf', teal: '#92d7e2' },
    quartz: { name: 'Quartz', light: true, base: '#f1e9f0', mantle: '#e8dde7', surface: '#fff9ff', raised: '#e9dce9', text: '#3b3042', muted: '#69566e', border: '#c9b8cf', accent: '#d7b2dc', onAccent: '#38223f', blue: '#3d5895', green: '#376b48', yellow: '#785817', red: '#a12c52', teal: '#286968' },
    sand: { name: 'Sand', light: true, base: '#f4eddf', mantle: '#e9e0ce', surface: '#fffaf0', raised: '#eee3d1', text: '#3d3428', muted: '#695b45', border: '#c5b69d', accent: '#e6c28f', onAccent: '#3c2817', blue: '#365f91', green: '#416b43', yellow: '#795617', red: '#a33243', teal: '#306b68' },
    glacier: { name: 'Glacier', light: true, base: '#e9f1f2', mantle: '#dce7ea', surface: '#f7fcfc', raised: '#dcecef', text: '#263a43', muted: '#4e6470', border: '#aebfc6', accent: '#a8d6e6', onAccent: '#193846', blue: '#285c91', green: '#336747', yellow: '#785916', red: '#a23752', teal: '#28686c' },
    orchid: { name: 'Orchid', light: false, base: '#24192b', mantle: '#1a1221', surface: '#35263d', raised: '#43334d', text: '#f5e7fa', muted: '#cbb5d3', border: '#62476a', accent: '#eab4e1', onAccent: '#351b36', blue: '#adbef8', green: '#abe0be', yellow: '#f4ce9d', red: '#f6a5b9', teal: '#91d9d6' },
    graphite: { name: 'Graphite', light: false, base: '#1b1e21', mantle: '#141719', surface: '#292e32', raised: '#363c41', text: '#e9edef', muted: '#b9c2c8', border: '#4d5860', accent: '#d1dbe0', onAccent: '#212b32', blue: '#a0c5ee', green: '#b1ddbb', yellow: '#e9ce9d', red: '#f2a8a9', teal: '#9ad6cc' },
} as const satisfies Record<string, Theme>;
export type ThemeId = keyof typeof themes;
export function themeCSS(): string {
    return Object.entries(themes).map(([id, t]) => {
        const { name, light, onAccent, ...tokens } = t;
        return `[data-theme="${id}"]{color-scheme:${light ? 'light' : 'dark'};--on-accent:${onAccent};--accent-text:${light ? t.text : t.accent};--chart-accent:${light ? t.blue : t.accent};${Object.entries(tokens).map(([k, v]) => `--${k}:${v}`).join(';')}}`;
    }).join('\n');
}
