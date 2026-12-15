export declare const HTML_APP_MESSAGE_CEILING: number;
export declare const HTML_APP_BYTE_BUDGET: number;
export declare const HTML_APP_BYTE_LIMIT: number;
export declare const wireBytes: (html: string) => number;
export interface HtmlAppCheckOptions {
    height?: number;
    maxBytes?: number;
}
export interface HtmlAppCheckResult {
    ok: boolean;
    bytes: number;
    wireBytes: number;
    embeddedBytes: number;
    problems: string[];
    warnings: string[];
}
export declare const checkHtmlApp: (html: string, { height, maxBytes }?: HtmlAppCheckOptions) => HtmlAppCheckResult;
