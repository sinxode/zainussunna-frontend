// jest-dom adds custom jest matchers for asserting on DOM nodes.
import '@testing-library/jest-dom';

if (typeof window !== 'undefined') {
  window.scrollTo = jest.fn();

  if (!window.IntersectionObserver) {
    window.IntersectionObserver = class IntersectionObserver {
      constructor(callback) {
        this.callback = callback;
      }
      observe(element) {
        if (typeof this.callback === 'function') {
          this.callback([{ isIntersecting: true, target: element }]);
        }
      }
      unobserve() {}
      disconnect() {}
    };
  }
}

if (typeof global !== 'undefined' && !global.fetch) {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({}),
    })
  );
}
