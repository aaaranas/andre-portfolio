/**
 * True only in the build under one-file/, where the whole site is one file on
 * somebody's disk: no server to post to, and no other pages to link to.
 */
export const IN_FILE = process.env.NEXT_PUBLIC_IN_FILE === "1";

/** This very file, without the #stop. Only meaningful in the browser. */
export const self = () => location.href.split("#")[0];
