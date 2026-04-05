export interface JournalSearchParams {
  term: string;
  page?: number;
  size?: number;
  strict?: boolean;
  title?: boolean;
  author?: boolean;
  abstract?: boolean;
}

export interface IJournalService {
  search(params: JournalSearchParams): Promise<unknown>;
}
