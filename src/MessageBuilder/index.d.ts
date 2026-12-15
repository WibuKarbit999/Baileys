/**
 * Do not remove this watermark.
 *
 * NIXCODE - Advanced WhatsApp Interactive Message Builder
 * Built for creating buttons, carousels, native flows,
 * and AI rich response payloads using Baileys with
 * fluent chaining, flexible payload customization,
 * and scalable architecture for modern bot development.
 *
 * Runtime:
 * - Baileys: @rexxhayanasi/elaina-baileys
 *
 * Created by Nixel
 * Contributors: ~ Ahmad tumbuh kembang
 *
 * WhatsApp: wa.me/6285188349341
 * Channel: https://whatsapp.com/channel/0029VbCV1ck8fewpdNb2TY2k
 *
 * Copyright (c) 2026 Nixel
 *
 * Permission is granted to use and modify this library
 * for personal or commercial projects.
 *
 * Reuploading, reselling, relicensing, or redistributing
 * this library as a standalone product is prohibited.
 *
 * Do not claim this project as your own original work.
 */
declare const VERSION = "4.7";
declare class AIRichError extends Error {
    constructor(message: any, code: any, meta?: {});
}
declare class ItemNotFoundError extends AIRichError {
    constructor(id: any, availableIds?: never[]);
}
declare class DuplicateIdError extends AIRichError {
    constructor(id: any);
}
declare class InvalidTargetError extends AIRichError {
    constructor(message: any, meta?: {});
}
declare class ContentValidationError extends AIRichError {
    constructor(message: any, meta?: {});
}
declare class Toolkit {
    constructor();
    static extractIE(text: any, { extract, hyperlink, citation, latex, deeplink }?: {
        extract?: boolean | undefined;
        hyperlink?: boolean | undefined;
        citation?: boolean | undefined;
        latex?: boolean | undefined;
        deeplink?: boolean | undefined;
    }): {
        text: any;
        ie: never[];
        inline_entities: never[];
    } | {
        text: string;
        ie: ({
            type: string;
            ie: {
                key: string;
                text: any;
                url: any;
                width: any;
                height: any;
                font_height: any;
                padding: any;
                is_trusted?: undefined;
                reference_id?: undefined;
            };
        } | {
            type: string;
            ie: {
                key: string;
                text: any;
                url: any;
                width?: undefined;
                height?: undefined;
                font_height?: undefined;
                padding?: undefined;
                is_trusted?: undefined;
                reference_id?: undefined;
            };
        } | {
            type: string;
            ie: {
                key: string;
                text: any;
                url: any;
                is_trusted: boolean;
                width?: undefined;
                height?: undefined;
                font_height?: undefined;
                padding?: undefined;
                reference_id?: undefined;
            };
        } | {
            type: string;
            ie: {
                reference_id: number;
                key: string;
                text: string;
                url: any;
                width?: undefined;
                height?: undefined;
                font_height?: undefined;
                padding?: undefined;
                is_trusted?: undefined;
            };
        })[];
        inline_entities: ({
            key: any;
            metadata: {
                display_name: any;
                is_trusted: any;
                url: any;
                __typename: string;
                deeplink_url?: undefined;
                text?: undefined;
                reference_id?: undefined;
                reference_url?: undefined;
                reference_title?: undefined;
                reference_display_name?: undefined;
                sources?: undefined;
                latex_expression?: undefined;
                latex_image?: undefined;
                font_height?: undefined;
                padding?: undefined;
            };
        } | {
            key: any;
            metadata: {
                deeplink_url: any;
                text: any;
                __typename: string;
                display_name?: undefined;
                is_trusted?: undefined;
                url?: undefined;
                reference_id?: undefined;
                reference_url?: undefined;
                reference_title?: undefined;
                reference_display_name?: undefined;
                sources?: undefined;
                latex_expression?: undefined;
                latex_image?: undefined;
                font_height?: undefined;
                padding?: undefined;
            };
        } | {
            key: any;
            metadata: {
                reference_id: any;
                reference_url: any;
                reference_title: any;
                reference_display_name: any;
                sources: never[];
                __typename: string;
                display_name?: undefined;
                is_trusted?: undefined;
                url?: undefined;
                deeplink_url?: undefined;
                text?: undefined;
                latex_expression?: undefined;
                latex_image?: undefined;
                font_height?: undefined;
                padding?: undefined;
            };
        } | {
            key: any;
            metadata: {
                latex_expression: any;
                latex_image: {
                    url: any;
                    width: number;
                    height: number;
                };
                font_height: number;
                padding: number;
                __typename: string;
                display_name?: undefined;
                is_trusted?: undefined;
                url?: undefined;
                deeplink_url?: undefined;
                text?: undefined;
                reference_id?: undefined;
                reference_url?: undefined;
                reference_title?: undefined;
                reference_display_name?: undefined;
                sources?: undefined;
            };
        })[];
    };
    static resize(buffer: any, x: any, y: any, fit?: string): Promise<any>;
    static waitAllPromises(input: any): Promise<any>;
    static fetchBuffer(url: any, options?: {}, { silent }?: {
        silent?: boolean | undefined;
    }): Promise<Buffer<ArrayBufferLike>>;
    static toUrl(_client: any, path: any, mediaType?: string): Promise<any>;
    static resolveMedia(_client: any, media: any, mediaType?: string, { resolveUrl, resolveWAUrl, result, resize, width, height }?: {
        resolveUrl?: boolean | undefined;
        resolveWAUrl?: boolean | undefined;
        result?: string | undefined;
        resize?: boolean | undefined;
        width?: number | undefined;
        height?: number | undefined;
    }): any;
    static getMp4Duration(buffer: any, { silent }?: {
        silent?: boolean | undefined;
    }): number;
    static getMp4Preview(videoBuffer: any, { time, result, resize, width, height, silent }?: {
        result?: string | undefined;
        resize?: boolean | undefined;
        width?: number | undefined;
        height?: number | undefined;
        silent?: boolean | undefined;
    }): Promise<unknown>;
    static stringifyEscaped(obj: any): string;
}
declare class BaseBuilder {
    constructor();
    setTitle(title: any): this;
    setSubtitle(subtitle: any): this;
    setBody(body: any): this;
    setFooter(footer: any): this;
    setContextInfo(obj: any): this;
    addPayload(obj: any): this;
}
declare class Button extends BaseBuilder {
    #private;
    constructor(client: any);
    loadFrom(msg: any): this;
    setImage(path: any, options?: {}): this;
    setVideo(path: any, options?: {}): this;
    setDocument(path: any, options?: {}): this;
    setMedia(obj: any): this;
    clearButtons(): this;
    setParams(obj: any): this;
    addButton(name: any, params: any): this;
    makeRow(header?: string, title?: string, description?: string, id?: string): this;
    makeSection(title?: string, highlight_label?: string): this;
    addSelection(title: any, options?: {}): this;
    addReply(display_text?: string, id?: string, options?: {}): this;
    addCall(display_text?: string, id?: string, options?: {}): this;
    addReminder(display_text?: string, id?: string, options?: {}): this;
    addCancelReminder(display_text?: string, id?: string, options?: {}): this;
    addAddress(display_text?: string, id?: string, options?: {}): this;
    addLocation(options?: {}): this;
    addUrl(display_text?: string, url?: string, webview_interaction?: boolean, options?: {}): this;
    addCopy(display_text?: string, copy_code?: string, options?: {}): this;
    static paramsList: {
        limited_time_offer: {
            text: string;
            url: string;
            copy_code: string;
            expiration_time: string;
        };
        bottom_sheet: {
            in_thread_buttons_limit: string;
            divider_indices: string[];
            list_title: string;
            button_title: string;
        };
        tap_target_configuration: {
            title: string;
            description: string;
            canonical_url: string;
            domain: string;
            buttonIndex: string;
        };
    };
    toCard(): Promise<{
        body: {
            text: any;
        };
        footer: {
            text: any;
        };
        header: any;
        nativeFlowMessage: {
            messageParamsJson: string;
            buttons: any;
        };
    }>;
    build(jid: any, { messageId, ...options }?: {}): Promise<import("../index.js").WAMessage>;
    send(jid: any, { messageId, additionalNodes, ...options }?: {
        additionalNodes?: never[] | undefined;
    }): Promise<import("../index.js").WAMessage>;
}
declare class ButtonV2 extends BaseBuilder {
    #private;
    constructor(client: any);
    loadFrom(msg: any): this;
    addButton(displayText?: string, buttonId?: `${string}-${string}-${string}-${string}-${string}`): this;
    addRawButton(obj: any): this;
    setRawThumbnail(thumbnail: any): this;
    setThumbnail(path: any): this;
    setMedia(obj: any): this;
    build(jid: any, { messageId, ...options }?: {}): Promise<import("../index.js").WAMessage>;
    send(jid: any, { messageId, additionalNodes, ...options }?: {
        additionalNodes?: never[] | undefined;
    }): Promise<import("../index.js").WAMessage>;
}
declare class Carousel extends BaseBuilder {
    #private;
    constructor(client: any);
    loadFrom(msg: any): this;
    addCard(card: any): this;
    build(jid: any, { messageId, ...options }?: {}): import("../index.js").WAMessage;
    send(jid: any, { messageId, additionalNodes, ...options }?: {
        additionalNodes?: never[] | undefined;
    }): Promise<import("../index.js").WAMessage>;
}
declare class AIRich extends BaseBuilder {
    #private;
    constructor(client: any, { dynamic, unsupportedTypeAlert }?: {
        dynamic?: boolean | undefined;
        unsupportedTypeAlert?: boolean | undefined;
    });
    _dropSignature(): this;
    get isSignaturePreserved(): boolean;
    addEmbeddedScreen(screen: any): this;
    setBotMetadata(extra: any): this;
    addFooterSection(section: any): this;
    clearFooterSections(): this;
    loadFrom(msg: any): this;
    setResponseMeta(meta: any): this;
    setResponseId(id: any): this;
    refreshResponseId(): this;
    setBotResponseId(id: any): this;
    refreshBotResponseId(): this;
    createAlert(type: any): {
        messageType: number;
        messageText: string;
    } | undefined;
    addText(text: any, { hyperlink, citation, latex, deeplink, id, replace, insertAt }?: {
        hyperlink?: boolean | undefined;
        citation?: boolean | undefined;
        latex?: boolean | undefined;
        deeplink?: boolean | undefined;
    }): this;
    addFOAText(text: any, { id, replace, insertAt }?: {}): this;
    addCode(language: any, code: any, { id, replace, insertAt }?: {}): this;
    addTable(table: any, { hyperlink, citation, latex, deeplink, id, replace, insertAt }?: {
        hyperlink?: boolean | undefined;
        citation?: boolean | undefined;
        latex?: boolean | undefined;
        deeplink?: boolean | undefined;
    }): this;
    static MAP_DELTA: number;
    addMap(places?: never[], { center, latitudeDelta, longitudeDelta, showInfoList, motivation, staticMapUrl, staticMapDarkUrl, id, replace, insertAt }?: {
        latitudeDelta?: number | undefined;
        longitudeDelta?: number | undefined;
        showInfoList?: boolean | undefined;
    }): this;
    addSource(sources?: never[], { id, replace, insertAt }?: {}): this;
    addReels(reelsItems?: never[], { id, replace, insertAt }?: {}): this;
    addImage(imageUrl: any, { width, height, status, update_text, resolveUrl, id, replace, insertAt }?: {
        status?: string | undefined;
        resolveUrl?: boolean | undefined;
    }): this;
    addVideo(videoUrl: any, { autoFill, status, estimatedTime, id, replace, insertAt }?: {
        autoFill?: boolean | undefined;
        status?: string | undefined;
    }): this;
    addProduct(data?: {}, { id, replace, insertAt }?: {}): this;
    addPost(data?: {}, { id, replace, insertAt }?: {}): this;
    addMetadata(text: any, { id, replace, insertAt }?: {}): this;
    addTip(text: any, { id, replace, insertAt }?: {}): this;
    addWidget(data: any, { layout, id, replace, insertAt, ...options }?: {}): this;
    addFooterAction(data: any, { layout, id, replace, insertAt, ...options }?: {}): this;
    addSuggest(suggestion: any, { scroll, layout, id, replace, insertAt }?: {
        scroll?: boolean | undefined;
    }): this;
    build(jid: any, { forwarded, forwardWrapper, notification, includesUnifiedResponse, includesSubmessages, botJid, forwardingScore, botEntryPointOrigin, messageSharing, disclaimerText, verification, quoted, quotedParticipant, messageId, ...options }?: {
        forwarded?: boolean | undefined;
        forwardWrapper?: boolean | undefined;
        notification?: boolean | undefined;
        includesUnifiedResponse?: boolean | undefined;
        includesSubmessages?: boolean | undefined;
        botJid?: string | undefined;
        forwardingScore?: number | undefined;
        botEntryPointOrigin?: number | undefined;
        messageSharing?: boolean | undefined;
        disclaimerText?: string | undefined;
        verification?: string | undefined;
    }): Promise<import("../index.js").WAMessage>;
    buildEdit(targetJid: any, targetId: any, { msg, messageId, forwardWrapper, ...options }?: {
        forwardWrapper?: boolean | undefined;
    }): Promise<import("../index.js").WAMessage>;
    sendEdit(jid: any, id: any, { msg, messageId, additionalNodes, ...options }?: {
        additionalNodes?: never[] | undefined;
    }): Promise<import("../index.js").WAMessage>;
    send(jid: any, { bypassDownload, forwarded, notification, includesUnifiedResponse, includesSubmessages, messageId, additionalNodes, ...options }?: {
        bypassDownload?: boolean | undefined;
        forwarded?: boolean | undefined;
        notification?: boolean | undefined;
        includesUnifiedResponse?: boolean | undefined;
        includesSubmessages?: boolean | undefined;
        additionalNodes?: never[] | undefined;
    }): Promise<import("../index.js").WAMessage>;
    static tokenizer(code: any, lang?: string): {
        codeBlock: any[];
        unified_codeBlock: {
            content: any;
            type: any;
        }[];
    };
    static toTableMetadata(arr: any, { hyperlink, citation, latex, deeplink }?: {
        hyperlink?: boolean | undefined;
        citation?: boolean | undefined;
        latex?: boolean | undefined;
        deeplink?: boolean | undefined;
    }): {
        title: string;
        rows: {
            isHeading?: boolean | undefined;
            items: any[];
        }[];
        unified_rows: {
            markdown_cells?: {
                inline_entities?: never[] | ({
                    key: any;
                    metadata: {
                        display_name: any;
                        is_trusted: any;
                        url: any;
                        __typename: string;
                        deeplink_url?: undefined;
                        text?: undefined;
                        reference_id?: undefined;
                        reference_url?: undefined;
                        reference_title?: undefined;
                        reference_display_name?: undefined;
                        sources?: undefined;
                        latex_expression?: undefined;
                        latex_image?: undefined;
                        font_height?: undefined;
                        padding?: undefined;
                    };
                } | {
                    key: any;
                    metadata: {
                        deeplink_url: any;
                        text: any;
                        __typename: string;
                        display_name?: undefined;
                        is_trusted?: undefined;
                        url?: undefined;
                        reference_id?: undefined;
                        reference_url?: undefined;
                        reference_title?: undefined;
                        reference_display_name?: undefined;
                        sources?: undefined;
                        latex_expression?: undefined;
                        latex_image?: undefined;
                        font_height?: undefined;
                        padding?: undefined;
                    };
                } | {
                    key: any;
                    metadata: {
                        reference_id: any;
                        reference_url: any;
                        reference_title: any;
                        reference_display_name: any;
                        sources: never[];
                        __typename: string;
                        display_name?: undefined;
                        is_trusted?: undefined;
                        url?: undefined;
                        deeplink_url?: undefined;
                        text?: undefined;
                        latex_expression?: undefined;
                        latex_image?: undefined;
                        font_height?: undefined;
                        padding?: undefined;
                    };
                } | {
                    key: any;
                    metadata: {
                        latex_expression: any;
                        latex_image: {
                            url: any;
                            width: number;
                            height: number;
                        };
                        font_height: number;
                        padding: number;
                        __typename: string;
                        display_name?: undefined;
                        is_trusted?: undefined;
                        url?: undefined;
                        deeplink_url?: undefined;
                        text?: undefined;
                        reference_id?: undefined;
                        reference_url?: undefined;
                        reference_title?: undefined;
                        reference_display_name?: undefined;
                        sources?: undefined;
                    };
                })[] | undefined;
                text: any;
            }[] | undefined;
            is_header: boolean;
            cells: any[];
        }[];
    };
    static isMetaSignature(verificationMetadata: any): boolean;
    static _warnPlaceholderSignature(client: any): void;
    static PLACEHOLDER_MARKER: Buffer<ArrayBuffer>;
    static generateVerificationMetadata(): {
        proofs: {
            version: number;
            useCase: number;
            signature: string;
            certificateChain: string[];
        }[];
    };
    static DEFAULT_BOT_JID: string;
    static FORWARD_ORIGIN_META_AI: number;
    static BOT_ENTRY_POINT_META_AI_FORWARD: number;
    static wrapRichResponse(richResponseMessage: any, forwardWrapper?: boolean): {
        botForwardedMessage: {
            message: {
                richResponseMessage: any;
            };
        };
        richResponseMessage?: undefined;
    } | {
        richResponseMessage: any;
        botForwardedMessage?: undefined;
    };
    static LAYOUT_FIELDS: Readonly<{
        Single: "primitive";
        Grid: "primitives";
        HScroll: "primitives";
        VStack: "primitives";
        ActionRow: "primitives";
        AddonAction: "primitives";
        FlexibleCountGrid: "primitives";
        RichListItem: "text_content";
        MultipleResponse: "responses";
        IGSuggestedBloomCard: "primitives";
    }>;
    static SECTION_TYPENAME: string;
    static UNIFIED_RESPONSE_TYPENAME: string;
    static normalizeSection(section: any): any;
    static newLayout(name: any, data: any, extra?: {}): {
        view_model: {
            [x: number]: any;
            __typename: string;
        };
        __typename: string;
    };
    _makeNode(id: any, section: any, submessage: any): {
        id: any;
        section: any;
        submessage: any;
    };
    _registerId(node: any, id: any): void;
    _unregisterId(node: any): void;
    hasId(id: any): any;
    getIds(): any[];
    peek(id: any): {
        id: any;
        section: any;
        submessage: any;
    } | null;
    assignId(index: any, id: any): this;
    _getNode(id: any): any;
    _resolveTarget(target: any): {
        id: string;
        offset: any;
    };
    _resolveNodeIndex(target: any): {
        id: string;
        offset: any;
        baseIndex: any;
        index: any;
    };
    _validateSections(section: any): any[];
    _validateSubmessages(submessage: any): any[];
    _pairSubmessages(sections: any, submessages: any): any;
    _addContent(section: any, submessage: any, { id, replace, insertAt }?: {}): this;
    addSection(section: any, { submessage, text, ...options }?: {}): this;
    addSubmessage(submessage: any, { id, replace, insertAt }?: {}): this;
    delete(target: any): this;
    get _sections(): any;
    get _submessages(): any;
    get sections(): any;
    get items(): any;
}
export { VERSION, VERSION as MESSAGE_BUILDER_VERSION, Button, ButtonV2, Carousel, AIRich, Toolkit, AIRichError, ItemNotFoundError, DuplicateIdError, InvalidTargetError, ContentValidationError };
export declare const MessageBuilder: {
    VERSION: string;
    Button: typeof Button;
    ButtonV2: typeof ButtonV2;
    Carousel: typeof Carousel;
    AIRich: typeof AIRich;
    Toolkit: typeof Toolkit;
    AIRichError: typeof AIRichError;
    ItemNotFoundError: typeof ItemNotFoundError;
    DuplicateIdError: typeof DuplicateIdError;
    InvalidTargetError: typeof InvalidTargetError;
    ContentValidationError: typeof ContentValidationError;
};
export declare const MB: {
    VERSION: string;
    Button: typeof Button;
    ButtonV2: typeof ButtonV2;
    Carousel: typeof Carousel;
    AIRich: typeof AIRich;
    Toolkit: typeof Toolkit;
    AIRichError: typeof AIRichError;
    ItemNotFoundError: typeof ItemNotFoundError;
    DuplicateIdError: typeof DuplicateIdError;
    InvalidTargetError: typeof InvalidTargetError;
    ContentValidationError: typeof ContentValidationError;
};
