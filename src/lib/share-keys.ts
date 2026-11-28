// Shared between the app and the service worker, so keep this file free of imports.
/** Where the service worker keeps images shared into Loopee until the app picks them up. */
export const SHARE_CACHE = "loopee-shared"
export const sharedFileKey = (i: number) => `/__shared/${i}`
