// Read the public path of this remote's own Rspack runtime.
declare const __webpack_public_path__: string;
export const entry = new URL('mf-manifest.json', new URL(__webpack_public_path__, location.href)).href;
