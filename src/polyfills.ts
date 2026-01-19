// Polyfills for third-party libraries (GSAP, PixiJS) that expect Node.js-like globals
if (typeof window !== 'undefined') {
  if (!(window as any).global) {
    (window as any).global = window;
  }
  if (!(window as any).process) {
    (window as any).process = { env: {} };
  }
}

export {};