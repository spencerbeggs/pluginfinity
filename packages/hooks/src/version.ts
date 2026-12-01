/**
 * This package's version. A build-time literal: the build replaces
 * `process.env.__PACKAGE_VERSION__`, and unbuilt source reads `0.0.0`.
 *
 * @public
 */
export const HOOKS_VERSION: string = process.env.__PACKAGE_VERSION__ ?? "0.0.0";
