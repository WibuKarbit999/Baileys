export declare const TAGS: {
    LIST_EMPTY: number;
    DICTIONARY_0: number;
    DICTIONARY_1: number;
    DICTIONARY_2: number;
    DICTIONARY_3: number;
    INTEROP_JID: number;
    FB_JID: number;
    AD_JID: number;
    LIST_8: number;
    LIST_16: number;
    JID_PAIR: number;
    HEX_8: number;
    BINARY_8: number;
    BINARY_20: number;
    BINARY_32: number;
    NIBBLE_8: number;
    PACKED_MAX: number;
};
/**
 * The WABinary token dictionaries come from WhatsApp Web (WAWapDict), vendored in Defaults/wap-dict
 * and refreshed with npm run sync:tokens whenever the client revision moves.
 */
export declare const DOUBLE_BYTE_TOKENS: string[][];
/** Index 0 is the empty list tag, so token `i` of the dictionary is byte `i + 1`. */
export declare const SINGLE_BYTE_TOKENS: string[];
export declare const TOKEN_MAP: {
    [token: string]: {
        dict?: number;
        index: number;
    };
};
