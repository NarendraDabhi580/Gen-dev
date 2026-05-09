export const isDateGapMoreThanOneMonth = (
  fromDateStr: string,
  toDateStr: string
): boolean => {
  try {
    const fromDate = new Date(fromDateStr);
    const toDate = new Date(toDateStr);

    // 🔹 Validate both dates
    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
      throw new Error(
        `Invalid date format: FROM_DT = ${fromDateStr}, TO_DT = ${toDateStr}`
      );
    }

    // 🔹 Prevent negative range (FROM > TO)
    if (fromDate > toDate) {
      throw new Error("FROM_DT cannot be greater than TO_DT");
    }

    // 🔹 Calculate the month difference
    const monthDiff =
      (toDate.getFullYear() - fromDate.getFullYear()) * 12 +
      (toDate.getMonth() - fromDate.getMonth());

    // 🔹 If same month, check day difference
    if (monthDiff === 0) {
      const dayDiff =
        (toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24);
      return dayDiff > 31;
    }

    return (
      monthDiff > 1 ||
      (monthDiff === 1 && toDate.getDate() > fromDate.getDate())
    );
  } catch (error) {
    console.error("Date validation failed:", (error as Error).message);
    throw error; // rethrow for caller to handle
  }
};
