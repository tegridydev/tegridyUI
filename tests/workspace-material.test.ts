import { describe, expect, test } from 'bun:test';
import { appearanceTokens, appearanceCSS, boundedInteger, materialDefaults, type Appearance } from '../src/workspace/material.ts';
import { themes } from '../src/design/themes.ts';
const defaults:Appearance={theme:'tegridy',...materialDefaults};
describe('workspace appearance',()=>{
    test('literal tint endpoints for every theme',()=>{
        for(const theme of Object.keys(themes)){
            expect(appearanceTokens({...defaults,theme,transparency:0})['--ws-alpha']).toBe('1');
            expect(appearanceTokens({...defaults,theme,transparency:100})['--ws-alpha']).toBe('0');
        }
    });
    test('reduced transparency and opaque overrides',()=>{
        for(const tokens of [appearanceTokens({...defaults,opaque:true}),appearanceTokens(defaults,true)]){
            expect(tokens['--ws-alpha']).toBe('1');expect(tokens['--ws-filter']).toBe('none');
        }
    });
    test('export is generated from exact live tokens',()=>{
        const p={...defaults,theme:'tide',transparency:63,blur:7,auraStrength:80,aura:true,compact:true};
        const tokens=appearanceTokens(p);const css=appearanceCSS(p);
        for(const [k,v] of Object.entries(tokens))expect(css).toContain(`${k}: ${v};`);
        expect(tokens['--ws-alpha']).toBe('0.37');expect(tokens['--ws-blur']).toBe('7px');
    });
    test('finite bounded integer inputs',()=>{
        expect(boundedInteger(7.613,0,100,20)).toBe(8);expect(boundedInteger(Infinity,0,100,20)).toBe(20);expect(boundedInteger(-2,0,100,20)).toBe(0);expect(boundedInteger(102,0,100,20)).toBe(100);
    });
    test('disabled auras and zero blur',()=>{
        const tokens=appearanceTokens({...defaults,aura:false,blur:0});expect(tokens['--ws-aura-primary']).toBe('0');expect(tokens['--ws-filter']).toBe('none');
    });
});

test('Tegridy defaults match the supplied export',()=>{const t=appearanceTokens(defaults);expect(t['--ws-alpha']).toBe('0');expect(t['--ws-blur']).toBe('12px');expect(t['--ws-aura-primary']).toBe('0');expect(t['--base']).toBe('#191f2b');expect(t['--accent']).toBe('#a4b8f3');});
