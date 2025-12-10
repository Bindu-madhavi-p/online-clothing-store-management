// Convert date format from ISO string to YYYY-MM-DD for the date input
export const formatDateForInput = (dateString?: string | null) => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  } catch (_e) {
    return "";
  }
};
