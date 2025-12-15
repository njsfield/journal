export class JournalSummaryDto {
  journalId: string;
  title?: string;
  summary: string;
  createdAt: Date;

  constructor(
    journalId: string,
    body: string,
    createdAt: Date,
    title?: string
  ) {
    this.journalId = journalId;
    this.title = title;
    this.summary = body.substring(0, 400);
    this.createdAt = createdAt;
  }
}
