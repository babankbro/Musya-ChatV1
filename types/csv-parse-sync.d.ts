declare module 'csv-parse/sync' {
  interface Options {
    columns?: boolean | string[];
    skip_empty_lines?: boolean;
    trim?: boolean;
    delimiter?: string;
  }
  export function parse(input: string, options?: Options): unknown[];
}
