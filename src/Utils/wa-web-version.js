// sw.js answers 400 without the browser navigation headers WhatsApp Web sends for its service worker
export async function requestWaWebVersion(options = {}) {
    const defaultHeaders = {
        accept: '*/*',
        'accept-language': 'en-US,en;q=0.9',
        'sec-fetch-site': 'none',
        'sec-fetch-mode': 'no-cors',
        'sec-fetch-dest': 'serviceworker',
        'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    };
    const headers = new Headers(defaultHeaders);
    new Headers(options.headers).forEach((value, key) => headers.set(key, value));
    const response = await fetch('https://web.whatsapp.com/sw.js', {
        ...options,
        method: 'GET',
        headers
    });
    if (!response.ok) {
        return { response };
    }
    const regex = /\\?"client_revision\\?":\s*(\d+)/;
    const revision = (await response.text()).match(regex)?.[1];
    return { response, version: revision ? [2, 3000, +revision] : undefined };
}
