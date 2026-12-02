import { expect, test } from 'bun:test';
import { themes } from '../src/design/themes.ts';
const luminance = (hex: string): number => {
    const channels = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
    return channels[0]!*0.2126+channels[1]!*0.7152+channels[2]!*0.0722;
};
const contrast = (a:string,b:string):number => (Math.max(luminance(a),luminance(b))+0.05)/(Math.min(luminance(a),luminance(b))+0.05);
for (const [id,t] of Object.entries(themes)) test(`${id}: opaque token contrast`,()=>{
    expect(contrast(t.text,t.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.muted,t.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.onAccent,t.accent)).toBeGreaterThanOrEqual(4.5);
});
