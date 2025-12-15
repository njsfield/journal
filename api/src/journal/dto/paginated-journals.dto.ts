import { JournalSummaryDto } from './journal-summary.dto';

export class PaginatedJournalsDto {
  journals: JournalSummaryDto[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;

  constructor(
    journals: JournalSummaryDto[],
    page: number,
    pageSize: number,
    total: number
  ) {
    this.journals = journals;
    this.page = page;
    this.pageSize = pageSize;
    this.total = total;
    this.totalPages = Math.ceil(total / pageSize);
  }
}
