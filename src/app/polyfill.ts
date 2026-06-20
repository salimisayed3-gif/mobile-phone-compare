if (typeof window === "undefined" && typeof globalThis.localStorage !== "undefined" && typeof (globalThis.localStorage as any).getItem !== "function") {
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
      key: () => null,
      length: 0,
    },
    writable: true,
    configurable: true,
  });
}
export {};
