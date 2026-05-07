/**
 * Splits a full name into first name and last name
 * @param fullName - The full name to split
 * @returns Object with firstName and lastName
 *
 * Examples:
 * - "John Doe" → { firstName: "John", lastName: "Doe" }
 * - "Mary Jane Smith" → { firstName: "Mary", lastName: "Jane Smith" }
 * - "Rafi" → { firstName: "Rafi", lastName: "" }
 */
export const splitFullName = (fullName: string): { firstName: string; lastName: string } => {
  if (!fullName) {
    return { firstName: "", lastName: "" };
  }

  const trimmedName = fullName.trim();
  const parts = trimmedName.split(/\s+/); // Split by one or more spaces

  if (parts.length > 1) {
    const firstName = parts[0];
    const lastName = parts.slice(1).join(" "); // Join remaining parts with space
    return { firstName, lastName };
  } else {
    return { firstName: trimmedName, lastName: "" };
  }
};
