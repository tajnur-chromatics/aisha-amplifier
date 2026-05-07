import { describe, expect, it, vi } from "vitest";
import {
  formatFileSize,
  getMediaTypeFromFile,
  getMediaTypeFromUrl,
  isValidMediaUrl,
  MAX_FILE_SIZE,
  stripExtension,
  validateFile,
} from "../utils";

function fakeFile(name: string, type: string, size: number): File {
  const f = new File([""], name, { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

describe("validateFile", () => {
  it("accepts an image at the size limit", () => {
    const f = fakeFile("a.png", "image/png", MAX_FILE_SIZE);
    expect(validateFile(f)).toEqual({ valid: true });
  });

  it("rejects a file that exceeds the size limit", () => {
    const f = fakeFile("a.png", "image/png", MAX_FILE_SIZE + 1);
    const r = validateFile(f);
    expect(r.valid).toBe(false);
    expect(r.error).toContain("File too large");
  });

  it("rejects an unsupported MIME type", () => {
    const f = fakeFile("a.exe", "application/octet-stream", 1);
    const r = validateFile(f);
    expect(r.valid).toBe(false);
    expect(r.error).toContain("Invalid file type");
  });

  it("respects a custom maxSize", () => {
    const f = fakeFile("a.png", "image/png", 100);
    expect(validateFile(f, 50)).toEqual({ valid: false, error: expect.stringContaining("Maximum size") });
    expect(validateFile(f, 200)).toEqual({ valid: true });
  });
});

describe("getMediaTypeFromFile", () => {
  it("classifies known audio MIME types", () => {
    expect(getMediaTypeFromFile(fakeFile("a.mp3", "audio/mpeg", 1))).toBe("audio");
    expect(getMediaTypeFromFile(fakeFile("a.wav", "audio/wav", 1))).toBe("audio");
  });

  it("classifies arbitrary audio/* via prefix fallback", () => {
    expect(getMediaTypeFromFile(fakeFile("a.weird", "audio/x-vendor", 1))).toBe("audio");
  });

  it("classifies video and image types", () => {
    expect(getMediaTypeFromFile(fakeFile("a.mp4", "video/mp4", 1))).toBe("video");
    expect(getMediaTypeFromFile(fakeFile("a.png", "image/png", 1))).toBe("image");
  });

  it("defaults unknown types to image", () => {
    expect(getMediaTypeFromFile(fakeFile("a.xyz", "", 1))).toBe("image");
  });
});

describe("getMediaTypeFromUrl", () => {
  it("classifies audio extensions", () => {
    for (const ext of ["mp3", "wav", "m4a", "aac", "ogg", "flac"]) {
      expect(getMediaTypeFromUrl(`https://x/y.${ext}`)).toBe("audio");
    }
  });

  it("classifies video extensions", () => {
    for (const ext of ["mp4", "mov", "webm", "avi", "mkv"]) {
      expect(getMediaTypeFromUrl(`https://x/y.${ext}`)).toBe("video");
    }
  });

  it("strips query string and fragment", () => {
    expect(getMediaTypeFromUrl("https://x/y.mp3?token=abc")).toBe("audio");
    expect(getMediaTypeFromUrl("https://x/y.mp4#t=10")).toBe("video");
  });

  it("is case-insensitive on extension", () => {
    expect(getMediaTypeFromUrl("https://x/y.MP3")).toBe("audio");
  });

  it("defaults to image for unknown or missing extension", () => {
    expect(getMediaTypeFromUrl("https://x/y.weird")).toBe("image");
    expect(getMediaTypeFromUrl("https://x/y")).toBe("image");
  });
});

describe("isValidMediaUrl", () => {
  it("accepts http and https", () => {
    expect(isValidMediaUrl("http://x/y")).toBe(true);
    expect(isValidMediaUrl("https://x/y")).toBe(true);
  });

  it("rejects other protocols", () => {
    expect(isValidMediaUrl("ftp://x/y")).toBe(false);
    expect(isValidMediaUrl("javascript:alert(1)")).toBe(false);
    expect(isValidMediaUrl("data:image/png;base64,AAAA")).toBe(false);
  });

  it("rejects malformed URLs", () => {
    expect(isValidMediaUrl("not a url")).toBe(false);
    expect(isValidMediaUrl("")).toBe(false);
  });
});

describe("formatFileSize", () => {
  it("renders bytes when below 1KB", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1023)).toBe("1023 B");
  });

  it("renders KB at the 1KB boundary", () => {
    expect(formatFileSize(1024)).toBe("1.0 KB");
  });

  it("renders MB above 1MB", () => {
    expect(formatFileSize(1024 * 1024)).toBe("1.0 MB");
    expect(formatFileSize(5 * 1024 * 1024)).toBe("5.0 MB");
  });
});

describe("stripExtension", () => {
  it("strips a single trailing extension", () => {
    expect(stripExtension("photo.jpg")).toBe("photo");
  });

  it("preserves dots inside the basename", () => {
    expect(stripExtension("my.file.name.txt")).toBe("my.file.name");
  });

  it("returns the input when there is no extension", () => {
    expect(stripExtension("Untitled")).toBe("Untitled");
  });

  it("trims surrounding whitespace", () => {
    expect(stripExtension("  spaced.png  ")).toBe("spaced");
  });
});

describe("createPreviewUrl side effects", () => {
  it("delegates to URL.createObjectURL", async () => {
    const original = (URL as unknown as { createObjectURL?: (b: Blob) => string }).createObjectURL;
    const stub = vi.fn().mockReturnValue("blob:test");
    (URL as unknown as { createObjectURL: (b: Blob) => string }).createObjectURL = stub;
    try {
      const { createPreviewUrl } = await import("../utils");
      const result = createPreviewUrl(fakeFile("a.png", "image/png", 1));
      expect(result).toBe("blob:test");
      expect(stub).toHaveBeenCalledOnce();
    } finally {
      if (original) (URL as unknown as { createObjectURL: (b: Blob) => string }).createObjectURL = original;
      else delete (URL as unknown as { createObjectURL?: unknown }).createObjectURL;
    }
  });
});
