// Local single-user deployment only. No authentication is provided for remote access.
const localHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i;
export function allowedLocalRequest(host: string | undefined, origin: string | undefined, site: string | undefined): boolean {
    if (!host || !localHost.test(host) || site === 'cross-site') return false;
    if (!origin) return true; // CLI and same-origin navigation may omit Origin.
    try {
        const u = new URL(origin);
        return ['http:', 'https:'].includes(u.protocol) && u.host.toLowerCase() === host.toLowerCase() && u.origin === origin;
    } catch {
        return false;
    }
}
export function safeObject(value: unknown): value is Record<string, unknown> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const stack: {
        v: unknown;
        depth: number
    }[] = [{ v: value, depth: 0 }];
    while (stack.length) {
        const { v, depth } = stack.pop()!;
        if (depth > 32) return false;
        if (v && typeof v === 'object') {
            for (const [k, child] of Object.entries(v)) {
                if (['__proto__', 'prototype', 'constructor'].includes(k)) return false;
                stack.push({ v: child, depth: depth + 1 });
            }
        } else if (typeof v === 'number' && !Number.isFinite(v)) return false;
    }
    return true;
}
export function validActionEnvelope(body: unknown): boolean {
    return safeObject(body) && typeof body.version === 'number' && Number.isSafeInteger(body.version) && body.version >= 0 && safeObject(body.action) && typeof body.action.type === 'string' && body.action.type.length > 0 && body.action.type.length <= 80;
}
