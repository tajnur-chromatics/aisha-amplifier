import { describe, expect, it } from "vitest";
import { containsSocialDomain, extractDomain, getSocialDomainIfPresent } from "@/lib/url-utils";

describe("Social Domain Detection", () => {
  describe("extractDomain", () => {
    it("should extract domain from full URL", () => {
      expect(extractDomain("https://www.facebook.com/page")).toBe("facebook.com");
      expect(extractDomain("https://instagram.com/user")).toBe("instagram.com");
      expect(extractDomain("http://tiktok.com/@user")).toBe("tiktok.com");
    });

    it("should extract domain from URL without protocol", () => {
      expect(extractDomain("www.facebook.com/page")).toBe("facebook.com");
      expect(extractDomain("instagram.com/user")).toBe("instagram.com");
    });

    it("should extract domain from plain domain", () => {
      expect(extractDomain("facebook.com")).toBe("facebook.com");
      expect(extractDomain("mywebsite.com")).toBe("mywebsite.com");
    });

    it("should handle subdomains", () => {
      expect(extractDomain("https://sub.facebook.com/page")).toBe("sub.facebook.com");
      expect(extractDomain("https://business.tiktok.com")).toBe("business.tiktok.com");
    });

    it("should return null for invalid input", () => {
      expect(extractDomain("")).toBeNull();
      expect(extractDomain("   ")).toBeNull();
    });
  });

  describe("getSocialDomainIfPresent", () => {
    it("should detect major social platforms", () => {
      expect(getSocialDomainIfPresent("https://facebook.com/page")).toBe("facebook.com");
      expect(getSocialDomainIfPresent("https://www.instagram.com/user")).toBe("instagram.com");
      expect(getSocialDomainIfPresent("https://tiktok.com/@user")).toBe("tiktok.com");
      expect(getSocialDomainIfPresent("https://twitter.com/user")).toBe("twitter.com");
      expect(getSocialDomainIfPresent("https://x.com/user")).toBe("x.com");
      expect(getSocialDomainIfPresent("https://linkedin.com/company")).toBe("linkedin.com");
      expect(getSocialDomainIfPresent("https://youtube.com/channel")).toBe("youtube.com");
    });

    it("should detect social platforms with subdomains", () => {
      expect(getSocialDomainIfPresent("https://www.facebook.com")).toBe("facebook.com");
      expect(getSocialDomainIfPresent("https://business.tiktok.com")).toBe("tiktok.com");
      expect(getSocialDomainIfPresent("https://app.linkedin.com")).toBe("linkedin.com");
    });

    it("should detect emerging platforms", () => {
      expect(getSocialDomainIfPresent("https://threads.net/user")).toBe("threads.net");
      expect(getSocialDomainIfPresent("https://bsky.app/profile")).toBe("bsky.app");
      expect(getSocialDomainIfPresent("https://mastodon.social/@user")).toBe("mastodon.social");
    });

    it("should detect messaging platforms", () => {
      expect(getSocialDomainIfPresent("https://whatsapp.com")).toBe("whatsapp.com");
      expect(getSocialDomainIfPresent("https://discord.com/invite")).toBe("discord.com");
      expect(getSocialDomainIfPresent("https://telegram.org")).toBe("telegram.org");
    });

    it("should detect streaming and creator platforms", () => {
      expect(getSocialDomainIfPresent("https://twitch.tv/channel")).toBe("twitch.tv");
      expect(getSocialDomainIfPresent("https://patreon.com/creator")).toBe("patreon.com");
      expect(getSocialDomainIfPresent("https://vimeo.com/video")).toBe("vimeo.com");
    });

    it("should return null for non-social domains", () => {
      expect(getSocialDomainIfPresent("https://mybrand.com")).toBeNull();
      expect(getSocialDomainIfPresent("https://company.org")).toBeNull();
      expect(getSocialDomainIfPresent("https://example.net")).toBeNull();
      expect(getSocialDomainIfPresent("")).toBeNull();
    });
  });

  describe("containsSocialDomain", () => {
    it("should return true for social domains", () => {
      expect(containsSocialDomain("https://facebook.com")).toBe(true);
      expect(containsSocialDomain("instagram.com/user")).toBe(true);
      expect(containsSocialDomain("tiktok.com/@user")).toBe(true);
    });

    it("should return false for non-social domains", () => {
      expect(containsSocialDomain("https://mybrand.com")).toBe(false);
      expect(containsSocialDomain("company.org")).toBe(false);
      expect(containsSocialDomain("example.net")).toBe(false);
    });

    it("should return false for empty input", () => {
      expect(containsSocialDomain("")).toBe(false);
      expect(containsSocialDomain("   ")).toBe(false);
    });
  });
});
