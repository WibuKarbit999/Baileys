const cache = new Map();
const MESSAGES = {
    sharp: 'sharp is an optional dependency. Install it with: npm i sharp',
    'fluent-ffmpeg': 'fluent-ffmpeg is an optional dependency. Install it with: npm i fluent-ffmpeg'
};
const isMissingModule = (error, name) => {
    const code = error?.code;
    if (code !== 'ERR_MODULE_NOT_FOUND' && code !== 'MODULE_NOT_FOUND') {
        return false;
    }
    const message = String(error?.message ?? '');
    return message.includes(`'${name}'`) || message.includes(`"${name}"`);
};
const loadOptional = (name) => {
    if (!cache.has(name)) {
        cache.set(name, import(name).then(loaded => loaded?.default ?? loaded, (error) => {
            cache.delete(name);
            if (isMissingModule(error, name)) {
                throw new Error(MESSAGES[name] ?? `${name} is an optional dependency. Install it with: npm i ${name}`);
            }
            throw error;
        }));
    }
    return cache.get(name);
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadSharp = () => loadOptional('sharp');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadFfmpeg = () => loadOptional('fluent-ffmpeg');
export const hasOptionalMedia = async (name) => {
    try {
        await loadOptional(name);
        return true;
    }
    catch {
        return false;
    }
};
