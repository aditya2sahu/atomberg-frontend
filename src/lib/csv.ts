function parseRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;

  for (; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char !== '"') {
        field += char;
      } else if (text[i + 1] === '"') {
        field += '"'; 
        i++;
      } else {
        inQuotes = false;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }

  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((cell) => cell !== ""));
}

export interface CsvFile {
  headers: string[];
  rows: Record<string, string | null>[];
}

export function parseCsv(text: string): CsvFile {
  const [headerRow, ...body] = parseRows(text);
  if (!headerRow) return { headers: [], rows: [] };

  const headers = headerRow.map((h) => h.trim());

  const rows = body.map((cells) =>
    Object.fromEntries(
      headers.map((header, index) => {
        const value = cells[index]?.trim() ?? "";
        return [header, value === "" ? null : value];
      }),
    ),
  );

  return { headers, rows };
}


export function chunk<T>(items: T[], size: number): T[][] {
  const batches: T[][] = [];
  for (let i = 0; i < items.length; i += size) batches.push(items.slice(i, i + size));
  return batches;
}
