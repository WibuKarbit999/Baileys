export declare enum XWAPaths {
    xwa2_newsletter_create = "xwa2_newsletter_create",
    xwa2_newsletter_subscribers = "xwa2_newsletter_followers",
    xwa2_newsletter_view = "xwa2_newsletter_view",
    xwa2_newsletter_metadata = "xwa2_newsletter",
    xwa2_newsletter_admin_count = "xwa2_newsletter_admin",
    xwa2_newsletter_update_user_setting = "xwa2_newsletter_update_user_setting",
    xwa2_newsletter_follow = "xwa2_newsletter_follow",
    xwa2_newsletter_unfollow = "xwa2_newsletter_unfollow",
    xwa2_newsletter_join_v2 = "xwa2_newsletter_join_v2",
    xwa2_newsletter_leave_v2 = "xwa2_newsletter_leave_v2",
    xwa2_newsletter_change_owner = "xwa2_newsletter_change_owner",
    xwa2_newsletter_demote = "xwa2_newsletter_admin_demote",
    xwa2_newsletter_delete_v2 = "xwa2_newsletter_delete_v2",
    xwa2_fetch_account_reachout_timelock = "xwa2_fetch_account_reachout_timelock",
    xwa2_message_capping_info = "xwa2_message_capping_info",
    xwa2_group_update_property = "xwa2_group_update_property",
    xwa_product_catalog_get_product_catalog = "xwa_product_catalog_get_product_catalog",
    xwa_product_catalog_get_collections = "xwa_product_catalog_get_collections"
}
export declare enum QueryIds {
    CREATE = "25149874324715067",
    UPDATE_METADATA = "24250201037901610",
    METADATA = "27456920720571478",
    SUBSCRIBERS = "27472091235714801",
    FOLLOW = "24404358912487870",
    UNFOLLOW = "9767147403369991",
    MUTE = "31938993655691868",
    UNMUTE = "31938993655691868",
    UPDATE_USER_SETTING = "31938993655691868",
    ADMIN_COUNT = "26278439461859188",
    CHANGE_OWNER = "9546742745432473",
    DEMOTE = "9880997548630971",
    DELETE = "30062808666639665",
    REACHOUT_TIMELOCK = "23983697327930364",
    MESSAGE_CAPPING_INFO = "27910975521856601",
    /** WAWebMexUpdateGroupPropertyJobMutation */
    GROUP_UPDATE_PROPERTY = "9418211574894172",
    /** WAWebQueryCatalogQuery */
    CATALOG = "29516483177936279",
    /** WAWebQueryProductCollectionsQuery */
    CATALOG_COLLECTIONS = "29398139243143451"
}
export type NewsletterUpdate = {
    name?: string;
    description?: string;
    picture?: string;
};
export interface NewsletterCreateResponse {
    id: string;
    state: {
        type: string;
    };
    thread_metadata: {
        creation_time: string;
        description: {
            id: string;
            text: string;
            update_time: string;
        } | null;
        handle: string | null;
        invite: string;
        name: {
            id: string;
            text: string;
            update_time: string;
        };
        picture: {
            direct_path: string;
            id: string;
            type: string;
        } | null;
        preview: {
            direct_path: string;
            id: string;
            type: string;
        } | null;
        subscribers_count: string;
        verification: 'VERIFIED' | 'UNVERIFIED';
    };
    viewer_metadata: {
        mute?: 'ON' | 'OFF';
        role: NewsletterViewRole;
    };
}
export type NewsletterViewRole = 'ADMIN' | 'GUEST' | 'OWNER' | 'SUBSCRIBER';
export interface NewsletterMetadata {
    id: string;
    owner?: string;
    name: string;
    description?: string;
    invite?: string;
    creation_time?: number;
    subscribers?: number;
    picture?: {
        url?: string;
        directPath?: string;
        mediaKey?: string;
        id?: string;
    };
    verification?: 'VERIFIED' | 'UNVERIFIED';
    reaction_codes?: {
        code: string;
        count: number;
    }[];
    mute_state?: 'ON' | 'OFF';
    thread_metadata?: {
        creation_time?: number;
        name?: string;
        description?: string;
    };
}
