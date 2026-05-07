import { describe, it, expect } from 'vitest';
import { extractFacebookPageIdFromUrl } from '../extract-facebook-page-id-from-url';

describe('extractFacebookPageIdFromUrl', () => {
  it('should return null for empty URL', () => {
    expect(extractFacebookPageIdFromUrl('')).toBeNull();
  });

  it('should return null for invalid URL format', () => {
    expect(extractFacebookPageIdFromUrl('not a valid url')).toBeNull();
  });

  it('should extract ID from profile.php URL', () => {
    expect(extractFacebookPageIdFromUrl('https://www.facebook.com/profile.php?id=100063688222378')).toBe('100063688222378');
  });

  it('should extract ID from URL with hyphen and numbers at the end', () => {
    expect(extractFacebookPageIdFromUrl('https://www.facebook.com/Some-Page-Name-123456789')).toBe('123456789');
  });

  it('should extract ID from URL with pure numbers as path', () => {
    expect(extractFacebookPageIdFromUrl('https://www.facebook.com/123456789')).toBe('123456789');
  });

  it('should return vanity username if no numeric ID is found', () => {
    expect(extractFacebookPageIdFromUrl('https://www.facebook.com/BentoStudio')).toBe('BentoStudio');
  });
});
