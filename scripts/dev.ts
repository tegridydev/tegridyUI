import { build, csp } from './build.ts';

const port = Number(process.env.PORT ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
const html = await build();
const server = Bun.serve({
    hostname: '127.0.0.1', port,
    fetch(request) {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
            return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
        }
        const path = new URL(request.url).pathname;
        if (path !== '/' && path !== '/index.html') return new Response('Not found', { status: 404 });
        return new Response(request.method === 'HEAD' ? null : html, { headers: {
            'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
            'Content-Security-Policy': `${csp}; frame-ancestors 'none'`,
        } });
    },
});
console.log(`TegridyUI: ${server.url}`);
console.log('Restart after editing source.');
