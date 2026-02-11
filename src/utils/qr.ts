export const normalizeQrResult = (data: string | null | undefined): string | null => {
  if (!data) return null;
  return data.trim();
};

