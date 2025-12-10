export const formatDate = (date: Date) => {
  // Handle UTC dates properly by using UTC methods
  const utcDate = new Date(date);
  return utcDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
  });
};
