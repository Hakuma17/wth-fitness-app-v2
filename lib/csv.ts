// lib/csv.ts
// Utility functions for generating CSV files with proper escaping

/**
 * Escapes a value for CSV format
 * - Wraps in quotes if contains comma, quote, or newline
 * - Doubles any quotes inside the value
 */
export function escapeCSVValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  const str = String(value);
  
  // Check if we need to quote this value
  const needsQuoting = str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r");
  
  if (needsQuoting) {
    // Escape quotes by doubling them
    const escaped = str.replace(/"/g, '""');
    return `"${escaped}"`;
  }
  
  return str;
}

/**
 * Converts an array of objects to CSV format
 * @param data Array of objects to convert
 * @param headers Optional array of header names. If not provided, uses keys from first object
 * @returns CSV string with headers and data
 */
export function toCSV<T extends Record<string, unknown>>(
  data: T[],
  headers?: string[]
): string {
  if (data.length === 0) {
    return headers ? headers.join(",") + "\n" : "";
  }

  // Use provided headers or extract from first object
  const columnNames = headers || Object.keys(data[0]);
  
  // Build header row
  const headerRow = columnNames.map(escapeCSVValue).join(",");
  
  // Build data rows
  const dataRows = data.map((row) => {
    return columnNames
      .map((col) => escapeCSVValue(row[col]))
      .join(",");
  });
  
  return [headerRow, ...dataRows].join("\n") + "\n";
}
