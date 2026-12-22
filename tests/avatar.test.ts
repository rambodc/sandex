import { describe, expect, it } from "vitest";
import { validateAvatarFile } from "../src/avatar";

describe("avatar validation", () => {
  it("accepts a small image", () => {
    const file = new File(["avatar"], "face.png", { type: "image/png" });
    expect(validateAvatarFile(file)).toBe("");
  });

  it("rejects non-images and files that are 5 MB or larger", () => {
    const text = new File(["notes"], "notes.txt", { type: "text/plain" });
    expect(validateAvatarFile(text)).toBe("Choose an image file.");
    const huge = new File([new Uint8Array(5 * 1024 * 1024)], "huge.png", {
      type: "image/png",
    });
    expect(validateAvatarFile(huge)).toBe("Images must be smaller than 5 MB.");
  });
});
