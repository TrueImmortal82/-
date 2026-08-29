import { describe, expect, it } from "vitest";
import { cut, escapeHtml, shuffle } from "../src/utils";

describe("utils", () => {
  it("экранирует HTML-спецсимволы", () => {
    expect(escapeHtml('<a href="x">&')).toBe("&lt;a href=&quot;x&quot;&gt;&amp;");
  });

  it("обрезает строку с многоточием", () => {
    expect(cut("abcdef", 3)).toBe("abc…");
    expect(cut("abc", 10)).toBe("abc");
  });

  it("перемешивает массив, сохраняя длину и элементы", () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle([...src]);
    expect(out).toHaveLength(src.length);
    expect([...out].sort((a, b) => a - b)).toEqual(src);
  });
});
