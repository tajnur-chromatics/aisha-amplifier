import { describe, it, expect } from 'vitest';
import { getFacebookPageProfileUrl, getAccountAvatarUrl } from '../get-facebook-page-profile-url';

describe('getFacebookPageProfileUrl', () => {
  it('should return the correct URL with default small size', () => {
    expect(getFacebookPageProfileUrl('12345')).toBe('https://graph.facebook.com/12345/picture?type=small');
  });

  it('should return the correct URL when size is specified', () => {
    expect(getFacebookPageProfileUrl('12345', 'large')).toBe('https://graph.facebook.com/12345/picture?type=large');
    expect(getFacebookPageProfileUrl('12345', 'normal')).toBe('https://graph.facebook.com/12345/picture?type=normal');
    expect(getFacebookPageProfileUrl('12345', 'square')).toBe('https://graph.facebook.com/12345/picture?type=square');
    expect(getFacebookPageProfileUrl('12345', 'thumbnail')).toBe('https://graph.facebook.com/12345/picture?type=thumbnail');
  });
});

describe('getAccountAvatarUrl', () => {
  it('should prefer pageProfilePicUrl for Facebook pages', () => {
    expect(getAccountAvatarUrl({
      pageId: '12345',
      pageProfilePicUrl: 'https://cdn.example.com/pic.jpg',
      loginMethod: 'facebook',
    })).toBe('https://cdn.example.com/pic.jpg');
  });

  it('should return instagramProfilePicUrl for Instagram pages', () => {
    expect(getAccountAvatarUrl({
      pageId: 'ig-direct-123',
      instagramProfilePicUrl: 'https://cdn.example.com/ig.jpg',
      loginMethod: 'instagram',
    })).toBe('https://cdn.example.com/ig.jpg');
  });

  it('should fall back to pageProfilePicUrl for Instagram pages without instagramProfilePicUrl', () => {
    expect(getAccountAvatarUrl({
      pageId: '17841477266173765',
      pageProfilePicUrl: 'https://cdn.example.com/page-pic.jpg',
      loginMethod: 'instagram',
    })).toBe('https://cdn.example.com/page-pic.jpg');
  });

  it('should return undefined for Instagram pages without any profile pic', () => {
    expect(getAccountAvatarUrl({
      pageId: 'ig-direct-123',
      loginMethod: 'instagram',
    })).toBeUndefined();
  });

  it('should fall back to Graph API URL when no pageProfilePicUrl', () => {
    expect(getAccountAvatarUrl({
      pageId: '12345',
      loginMethod: 'facebook',
    })).toBe('https://graph.facebook.com/12345/picture?type=small');
  });

  it('should return undefined when no pageId and no profile pic URL', () => {
    expect(getAccountAvatarUrl({})).toBeUndefined();
  });
});
