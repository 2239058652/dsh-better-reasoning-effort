/**
 * Shared vitest setup, applied to every test file after its environment is
 * established.
 *
 * jsdom implements no canvas: every `getContext('2d')` call prints a
 * "Not implemented" error to the console before answering null. The
 * ComposerSlider's radiation effect already treats a null context as "draw
 * nothing" (the reduced-motion degradation path), so stubbing the method to
 * answer null up front keeps that exact path under test without one noise
 * line per mounted slider.
 */
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext
}

/**
 * Node 26 defines a global `localStorage` accessor that answers `undefined`
 * without `--localstorage-file`. Vitest's jsdom environment skips copying a
 * window key that already exists on the global object, so `window.localStorage`
 * resolved to that Node accessor and every localStorage-backed test failed in
 * `beforeEach`. Bind the global to the real jsdom storage instead.
 */
const jsdom = (globalThis as unknown as { jsdom?: { window: Window } }).jsdom
if (jsdom !== undefined) {
  const storage = jsdom.window.localStorage
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    enumerable: true,
    get: () => storage,
  })
}
