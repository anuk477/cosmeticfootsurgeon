export function pathSegment(value: string) {
  return encodeURIComponent(value);
}

export function decodedPathSegment(value?: string) {
  if (!value) return value;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}