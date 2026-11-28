import {parsePhoneNumberFromString} from "libphonenumber-js/max";

export function normaliseNigerianMobile(
  value: string,
): string | null {
  const input = value.trim();

  // Reject letters, extensions, and unrelated text.
  if (!input || !/^\+?[\d\s().-]+$/.test(input)) {
    return null;
  }

  const parsed = parsePhoneNumberFromString(input, {
    defaultCountry: "NG",
    extract: false,
  });

  if (
    !parsed ||
    parsed.country !== "NG" ||
    !parsed.isValid() ||
    parsed.getType() !== "MOBILE"
  ) {
    return null;
  }

  return parsed.number;
}