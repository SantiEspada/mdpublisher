/**
 * Unicode characters that work correctly with Bun's bundler.
 * Using String.fromCodePoint() ensures these characters are generated
 * at runtime rather than being embedded as literals, which can cause
 * encoding issues during bundling.
 */
export const ARROW = String.fromCodePoint(0x2192); // →
export const CHECK = String.fromCodePoint(0x2713); // ✓
export const CHECK_BOX = String.fromCodePoint(0x2705); // ✅
export const CROSS_BOX = String.fromCodePoint(0x274c); // ❌
export const DOCUMENT = String.fromCodePoint(0x1f4c4); // 📄
export const WARNING = String.fromCodePoint(0x26a0); // ⚠
export const LIGHTNING = String.fromCodePoint(0x26a1, 0xfe0f); // ⚡️ (with emoji variant selector)

