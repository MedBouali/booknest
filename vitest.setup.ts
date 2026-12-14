import "@testing-library/jest-dom/vitest";

class MockResizeObserver implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(globalThis, "ResizeObserver", {
  configurable: true,
  writable: true,
  value: MockResizeObserver,
});

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
  configurable: true,
  writable: true,
  value() {},
});

Object.defineProperty(HTMLElement.prototype, "hasPointerCapture", {
  configurable: true,
  writable: true,
  value() {
    return false;
  },
});

Object.defineProperty(HTMLElement.prototype, "setPointerCapture", {
  configurable: true,
  writable: true,
  value() {},
});

Object.defineProperty(HTMLElement.prototype, "releasePointerCapture", {
  configurable: true,
  writable: true,
  value() {},
});

class MockImage extends EventTarget {
  onload: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  complete = true;
  naturalWidth = 1;
  referrerPolicy = "";
  crossOrigin: string | null = null;

  private _src = "";

  get src() {
    return this._src;
  }

  set src(value: string) {
    this._src = value;
    queueMicrotask(() => {
      this.dispatchEvent(new Event("load"));
    });
  }
}

Object.defineProperty(globalThis, "Image", {
  configurable: true,
  writable: true,
  value: MockImage,
});
