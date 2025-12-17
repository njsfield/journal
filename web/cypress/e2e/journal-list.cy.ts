describe('Journal List Page', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Navigation', () => {
    it('should navigate to journals list from nav', () => {
      cy.login();

      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: [],
          page: 1,
          pageSize: 10,
          total: 0,
          totalPages: 0,
        },
      });

      cy.get('[data-testid="nav-journals"]').click();
      cy.url().should('include', '/journals');
      cy.get('[data-testid="journals-title"]').should('be.visible');
    });

    it('should not allow access when not authenticated', () => {
      cy.visit('/journals');
      cy.url().should('include', '/login');
    });
  });

  describe('Empty State', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display empty state when no journals exist', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: [],
          page: 1,
          pageSize: 10,
          total: 0,
          totalPages: 0,
        },
      }).as('getEmptyJournals');

      cy.visit('/journals');
      cy.wait('@getEmptyJournals');

      cy.get('[data-testid="empty-message"]').should('contain', 'No journals yet');
      cy.get('[data-testid="create-first-journal-button"]').should('be.visible');
    });

    it('should navigate to create journal from empty state', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: [],
          page: 1,
          pageSize: 10,
          total: 0,
          totalPages: 0,
        },
      });

      cy.visit('/journals');
      cy.get('[data-testid="create-first-journal-button"]').click();
      cy.url().should('include', '/journals/new');
    });
  });

  describe('Journal List Display', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display list of journals', () => {
      const mockJournals = [
        {
          journalId: 'journal-1',
          title: 'First Journal',
          summary: 'This is the first journal summary',
          createdAt: '2024-01-01T10:00:00Z',
        },
        {
          journalId: 'journal-2',
          title: 'Second Journal',
          summary: 'This is the second journal summary',
          createdAt: '2024-01-02T10:00:00Z',
        },
      ];

      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: mockJournals,
          page: 1,
          pageSize: 10,
          total: 2,
          totalPages: 1,
        },
      }).as('getJournals');

      cy.visit('/journals');
      cy.wait('@getJournals');

      cy.get('[data-testid="journal-item"]').should('have.length', 2);
      cy.get('[data-testid="journal-item-title"]').first().should('contain', 'First Journal');
      cy.get('[data-testid="journal-item-summary"]').first().should('contain', 'This is the first journal summary');
    });

    it('should navigate to journal view when clicking a journal', () => {
      const mockJournals = [
        {
          journalId: 'journal-123',
          title: 'Clickable Journal',
          summary: 'Click me',
          createdAt: '2024-01-01T10:00:00Z',
        },
      ];

      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: mockJournals,
          page: 1,
          pageSize: 10,
          total: 1,
          totalPages: 1,
        },
      });

      cy.visit('/journals');
      cy.get('[data-testid="journal-item"]').first().click();
      cy.url().should('include', '/journals/journal-123');
    });
  });

  describe('Pagination', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display pagination controls when multiple pages exist', () => {
      const mockJournals = Array.from({ length: 10 }, (_, i) => ({
        journalId: `journal-${i}`,
        title: `Journal ${i}`,
        summary: `Summary ${i}`,
        createdAt: '2024-01-01T10:00:00Z',
      }));

      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: mockJournals,
          page: 1,
          pageSize: 10,
          total: 25,
          totalPages: 3,
        },
      }).as('getJournalsPage1');

      cy.visit('/journals');
      cy.wait('@getJournalsPage1');

      cy.get('[data-testid="page-info"]').should('contain', 'Page 1 of 3');
      cy.get('[data-testid="previous-page-button"]').should('be.disabled');
      cy.get('[data-testid="next-page-button"]').should('not.be.disabled');
    });

    it('should navigate to next page', () => {
      const mockJournals = Array.from({ length: 10 }, (_, i) => ({
        journalId: `journal-${i}`,
        title: `Journal ${i}`,
        summary: `Summary ${i}`,
        createdAt: '2024-01-01T10:00:00Z',
      }));

      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: mockJournals,
          page: 1,
          pageSize: 10,
          total: 20,
          totalPages: 2,
        },
      });

      cy.intercept('GET', '**/journals?page=2&pageSize=10', {
        statusCode: 200,
        body: {
          journals: mockJournals,
          page: 2,
          pageSize: 10,
          total: 20,
          totalPages: 2,
        },
      }).as('getJournalsPage2');

      cy.visit('/journals');
      cy.get('[data-testid="next-page-button"]').click();
      cy.wait('@getJournalsPage2');
      cy.url().should('include', 'page=2');
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display error when API fails', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 500,
        body: { message: 'Internal server error' },
      }).as('getJournalsError');

      cy.visit('/journals');
      cy.wait('@getJournalsError');

      cy.get('[data-testid="error-message"]').should('contain', 'Failed to fetch journals');
      cy.get('[data-testid="retry-button"]').should('be.visible');
    });

    it('should retry fetching journals when retry button is clicked', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 500,
      }).as('getJournalsError');

      cy.visit('/journals');
      cy.wait('@getJournalsError');

      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: [],
          page: 1,
          pageSize: 10,
          total: 0,
          totalPages: 0,
        },
      }).as('getJournalsRetry');

      cy.get('[data-testid="retry-button"]').click();
      cy.wait('@getJournalsRetry');
      cy.get('[data-testid="empty-message"]').should('be.visible');
    });
  });

  describe('Loading State', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should show loading state while fetching', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', (req) => {
        req.reply({
          delay: 1000,
          statusCode: 200,
          body: {
            journals: [],
            page: 1,
            pageSize: 10,
            total: 0,
            totalPages: 0,
          },
        });
      });

      cy.visit('/journals');
      cy.get('[data-testid="loading-spinner"]').should('be.visible');
    });
  });
});
