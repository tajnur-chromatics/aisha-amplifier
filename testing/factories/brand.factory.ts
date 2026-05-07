import type {
  Brand,
  CreateBrandRequest,
  CreateBrandResponse,
  ConnectedPage,
  UserSocialToken,
  PaginationHeader,
} from "@/features/brand/types";

let brandCounter = 0;

/**
 * Creates a realistic Brand entity.
 * Defaults represent a typical active brand with reasonable content settings.
 */
export function createBrand(overrides: Partial<Brand> = {}): Brand {
  brandCounter++;
  return {
    brandId: brandCounter,
    name: `Test Brand ${brandCounter}`,
    categories: "Technology",
    description: `A test brand for automated testing - ${brandCounter}`,
    logoUrl: `https://example.com/logos/brand-${brandCounter}.png`,
    bannerMediaUrls: "",
    websites: "https://example.com",
    brandProfile: null,
    targetAudience: "Tech professionals aged 25-45",
    autonomyType: 1, // SemiAutomatic
    maxDailyPosts: 3,
    brandVoice: "Professional and informative",
    creativityRange: 50,
    riskSensitivity: 50,
    sensitiveTopics: "",
    forbiddenTopics: "",
    detectOffensiveLanguage: true,
    detectViolence: true,
    detectHateSpeech: true,
    detectMisinformation: true,
    detectPoliticalBias: true,
    detectSensitivePersonalInfo: true,
    isActive: true,
    commentReplyPreference: 0,
    ...overrides,
  };
}

/**
 * Brand in manual mode - human approves everything
 */
export function createManualBrand(overrides: Partial<Brand> = {}): Brand {
  return createBrand({
    autonomyType: 0,
    ...overrides,
  });
}

/**
 * Brand in full auto mode - AI posts without approval
 */
export function createAutoBrand(overrides: Partial<Brand> = {}): Brand {
  return createBrand({
    autonomyType: 2,
    maxDailyPosts: 5,
    ...overrides,
  });
}

/**
 * Inactive/archived brand
 */
export function createInactiveBrand(overrides: Partial<Brand> = {}): Brand {
  return createBrand({
    isActive: false,
    ...overrides,
  });
}

export function createBrandRequest(
  overrides: Partial<CreateBrandRequest> = {}
): CreateBrandRequest {
  return {
    name: "New Brand",
    categories: "Technology",
    description: "A new test brand",
    ...overrides,
  };
}

export function createBrandResponse(
  overrides: Partial<CreateBrandResponse> = {}
): CreateBrandResponse {
  return {
    id: brandCounter + 1,
    data: "Brand created successfully",
    isSuccess: true,
    message: "Success",
    ...overrides,
  };
}

export function createConnectedPage(
  overrides: Partial<ConnectedPage> = {}
): ConnectedPage {
  const id = brandCounter++;
  return {
    userPageTokenId: id,
    pageId: `page-${id}`,
    pageName: `Test Page ${id}`,
    instagramUserId: `ig-${id}`,
    instagramUsername: `testpage${id}`,
    isConnected: true,
    isActive: true,
    userSocialTokenId: id,
    connectedAtUtc: new Date().toISOString(),
    brandId: 1,
    loginMethod: "meta",
    ...overrides,
  };
}

export function createUserSocialToken(
  overrides: Partial<UserSocialToken> = {}
): UserSocialToken {
  const id = brandCounter++;
  return {
    userSocialTokenId: id,
    platformUserId: `meta-${id}`,
    platformUserLink: `https://facebook.com/user-${id}`,
    platformUserName: `Meta User ${id}`,
    isConnected: true,
    loginMethod: "meta",
    connectedPages: [createConnectedPage()],
    ...overrides,
  };
}

export function createPaginationHeader(
  overrides: Partial<PaginationHeader> = {}
): PaginationHeader {
  return {
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 1,
    totalPages: 1,
    ...overrides,
  };
}
