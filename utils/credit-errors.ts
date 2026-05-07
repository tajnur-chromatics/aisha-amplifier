type AxiosLikeError = { response?: { status?: number; data?: { message?: string } }; message?: string };

export function parseCreditError(rawError: unknown): { isInsufficientCredits: boolean; error: AxiosLikeError } {
  const error = rawError as AxiosLikeError;
  const isInsufficientCredits =
    error?.response?.status === 402 ||
    !!error?.response?.data?.message?.includes("Insufficient credits") ||
    (typeof error?.message === "string" && error.message.includes("Insufficient credits"));
  return { isInsufficientCredits, error };
}
