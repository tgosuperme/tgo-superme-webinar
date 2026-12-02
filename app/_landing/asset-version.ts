/* Bump in the same pass as any artwork swapped in place under /public. */
export const ASSET_V = '1';

export const asset = (path: string) => `${path}?v=${ASSET_V}`;
