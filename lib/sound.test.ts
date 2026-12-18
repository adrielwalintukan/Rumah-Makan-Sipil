import { afterEach, describe, expect, it } from "vitest";
import { readSoundChoice, readSoundPreference, soundNotifier, writeSoundPreference } from "./sound";

const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

function stubStorage(storage: Partial<Storage> | undefined) {
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true, writable: true });
}

afterEach(() => {
  if (original) Object.defineProperty(globalThis, "localStorage", original);
  else delete (globalThis as { localStorage?: unknown }).localStorage;
});

describe("preferensi suara pesanan", () => {
  it("false bila localStorage tidak ada", () => {
    stubStorage(undefined);
    expect(readSoundPreference()).toBe(false);
    expect(() => writeSoundPreference(true)).not.toThrow();
  });

  it("true setelah writeSoundPreference(true)", () => {
    const data = new Map<string, string>();
    stubStorage({
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => void data.set(k, v),
    });
    writeSoundPreference(true);
    expect(data.get("rms_admin_sound")).toBe("true");
    expect(readSoundPreference()).toBe(true);
    writeSoundPreference(false);
    expect(readSoundPreference()).toBe(false);
  });

  it("false bila getItem melempar error", () => {
    stubStorage({
      getItem: () => {
        throw new Error("diblokir");
      },
    });
    expect(readSoundPreference()).toBe(false);
  });
});

describe("readSoundChoice", () => {
  it("null bila belum pernah memilih atau storage tidak ada", () => {
    stubStorage({ getItem: () => null });
    expect(readSoundChoice()).toBeNull();
    stubStorage(undefined);
    expect(readSoundChoice()).toBeNull();
  });

  it("true/false sesuai nilai tersimpan; null bila getItem melempar error", () => {
    stubStorage({ getItem: () => "true" });
    expect(readSoundChoice()).toBe(true);
    stubStorage({ getItem: () => "false" });
    expect(readSoundChoice()).toBe(false);
    stubStorage({
      getItem: () => {
        throw new Error("diblokir");
      },
    });
    expect(readSoundChoice()).toBeNull();
  });
});

describe("soundNotifier.isUnlocked", () => {
  it("false selama audio belum pernah dibuka (mis. di server)", () => {
    expect(soundNotifier.isUnlocked()).toBe(false);
  });
});
