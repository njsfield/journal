describe('Journal List Page', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Navigation', () => {
    it('should show "View All Journals" button on home page when authenticated', () => {
      cy.login();
      cy.contains('button', 'View All Journals').should('be.visible');
    });

    it('should navigate to journals list when button is clicked', () => {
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

      cy.contains('button', 'View All Journals').click();
      cy.url().should('include', '/journals');
      cy.contains('h1', 'My Journals').should('be.visible');
    });

    it('should not allow access when not authenticated', () => {
      cy.visit('/journals');
      cy.url().should('include', '/login');
    });
  });

  describe('Page Elements', () => {
    beforeEach(() => {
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
    });

    it('should display all page elements', () => {
      cy.visit('/journals');
      cy.contains('h1', 'My Journals').should('be.visible');
      cy.contains('button', 'New Journal').should('be.visible');
      cy.contains('button', 'Home').should('be.visible');
    });

    it('should navigate to home when Home button is clicked', () => {
      cy.visit('/journals');
      cy.contains('button', 'Home').click();
      cy.url().should('eq', Cypress.config().baseUrl + '/');
    });

    it('should navigate to create journal when New Journal button is clicked', () => {
      cy.visit('/journals');
      cy.contains('button', 'New Journal').click();
      cy.url().should('include', '/journals/new');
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

      cy.contains('No journals yet').should('be.visible');
      cy.contains('button', 'Create Your First Journal').should('be.visible');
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
      cy.contains('button', 'Create Your First Journal').click();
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
          summary: 'This is the first journal entry',
          createdAt: '2024-01-01T10:00:00Z',
        },
        {
          journalId: 'journal-2',
          summary: 'This is the second journal entry without a title',
          createdAt: '2024-01-02T15:30:00Z',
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

      cy.contains('First Journal').should('be.visible');
      cy.contains('Untitled').should('be.visible');
      cy.contains('This is the first journal entry').should('be.visible');
      cy.contains('This is the second journal entry').should('be.visible');
    });

    it('should display truncated summary with ellipsis for long content', () => {
      const longContent = 'a'.repeat(400);
      const mockJournals = [
        {
          journalId: 'journal-long',
          title: 'Long Journal',
          summary: longContent,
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
      cy.contains(longContent + '...').should('be.visible');
    });

    it('should navigate to journal detail when clicked', () => {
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
      cy.contains('Clickable Journal').click();
      cy.url().should('include', '/journals/journal-123');
    });
  });

  describe('Pagination', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should not show pagination for single page', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: Array(5)
            .fill(null)
            .map((_, i) => ({
              journalId: `journal-${i}`,
              title: `Journal ${i}`,
              summary: `Summary ${i}`,
              createdAt: '2024-01-01T10:00:00Z',
            })),
          page: 1,
          pageSize: 10,
          total: 5,
          totalPages: 1,
        },
      });

      cy.visit('/journals');
      cy.contains('button', 'Previous').should('not.exist');
      cy.contains('button', 'Next').should('not.exist');
    });

    it('should show pagination controls for multiple pages', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: Array(10)
            .fill(null)
            .map((_, i) => ({
              journalId: `journal-${i}`,
              title: `Journal ${i}`,
              summary: `Summary ${i}`,
              createdAt: '2024-01-01T10:00:00Z',
            })),
          page: 1,
          pageSize: 10,
          total: 25,
          totalPages: 3,
        },
      }).as('getPage1');

      cy.visit('/journals');
      cy.wait('@getPage1');

      cy.contains('Page 1 of 3').should('be.visible');
      cy.contains('button', 'Previous').should('be.disabled');
      cy.contains('button', 'Next').should('not.be.disabled');
    });

    it('should navigate to next page', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: Array(10)
            .fill(null)
            .map((_, i) => ({
              journalId: `journal-page1-${i}`,
              title: `Page 1 Journal ${i}`,
              summary: `Summary ${i}`,
              createdAt: '2024-01-01T10:00:00Z',
            })),
          page: 1,
          pageSize: 10,
          total: 20,
          totalPages: 2,
        },
      }).as('getPage1');

      cy.intercept('GET', '**/journals?page=2&pageSize=10', {
        statusCode: 200,
        body: {
          journals: Array(10)
            .fill(null)
            .map((_, i) => ({
              journalId: `journal-page2-${i}`,
              title: `Page 2 Journal ${i}`,
              summary: `Summary ${i}`,
              createdAt: '2024-01-01T10:00:00Z',
            })),
          page: 2,
          pageSize: 10,
          total: 20,
          totalPages: 2,
        },
      }).as('getPage2');

      cy.visit('/journals');
      cy.wait('@getPage1');

      cy.contains('button', 'Next').click();
      cy.wait('@getPage2');

      cy.url().should('include', 'page=2');
      cy.contains('Page 2 of 2').should('be.visible');
      cy.contains('Page 2 Journal 0').should('be.visible');
    });

    it('should navigate to previous page', () => {
      cy.intercept('GET', '**/journals?page=2&pageSize=10', {
        statusCode: 200,
        body: {
          journals: Array(10)
            .fill(null)
            .map((_, i) => ({
              journalId: `journal-page2-${i}`,
              title: `Page 2 Journal ${i}`,
              summary: `Summary ${i}`,
              createdAt: '2024-01-01T10:00:00Z',
            })),
          page: 2,
          pageSize: 10,
          total: 20,
          totalPages: 2,
        },
      }).as('getPage2');

      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: Array(10)
            .fill(null)
            .map((_, i) => ({
              journalId: `journal-page1-${i}`,
              title: `Page 1 Journal ${i}`,
              summary: `Summary ${i}`,
              createdAt: '2024-01-01T10:00:00Z',
            })),
          page: 1,
          pageSize: 10,
          total: 20,
          totalPages: 2,
        },
      }).as('getPage1');

      cy.visit('/journals?page=2');
      cy.wait('@getPage2');

      cy.contains('button', 'Previous').click();
      cy.wait('@getPage1');

      cy.url().should('include', 'page=1');
      cy.contains('Page 1 of 2').should('be.visible');
    });

    it('should disable Next button on last page', () => {
      cy.intercept('GET', '**/journals?page=3&pageSize=10', {
        statusCode: 200,
        body: {
          journals: Array(5)
            .fill(null)
            .map((_, i) => ({
              journalId: `journal-${i}`,
              title: `Journal ${i}`,
              summary: `Summary ${i}`,
              createdAt: '2024-01-01T10:00:00Z',
            })),
          page: 3,
          pageSize: 10,
          total: 25,
          totalPages: 3,
        },
      });

      cy.visit('/journals?page=3');

      cy.contains('Page 3 of 3').should('be.visible');
      cy.contains('button', 'Previous').should('not.be.disabled');
      cy.contains('button', 'Next').should('be.disabled');
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display error message when fetch fails', () => {
      cy.intercept('GET', '**/journals?page=1&pageSize=10', {
        statusCode: 500,
        body: { message: 'Internal server error' },
      }).as('getJournalsError');

      cy.visit('/journals');
      cy.wait('@getJournalsError');

      cy.contains('Error: Failed to fetch journals').should('be.visible');
      cy.contains('button', 'Retry').should('be.visible');
    });

    it('should retry fetching journals', () => {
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
      }).as('getJournalsSuccess');

      cy.contains('button', 'Retry').click();
      cy.wait('@getJournalsSuccess');

      cy.contains('No journals yet').should('be.visible');
    });
  });

  describe('Authentication', () => {
    it('should include authorization header in request', () => {
      cy.login(
        {
          userId: 'auth-test-user',
          email: 'auth@example.com',
          name: 'Auth Test',
        },
        'custom-access-token',
        'custom-refresh-token'
      );

      cy.intercept('GET', '**/journals?page=1&pageSize=10').as('getJournals');

      cy.visit('/journals');

      cy.wait('@getJournals').then((interception) => {
        expect(interception.request.headers.authorization).to.equal(
          'Bearer custom-access-token'
        );
      });
    });

    it('should refresh token and retry request when token expires', () => {
      cy.login(
        {
          userId: 'token-refresh-user',
          email: 'refresh@example.com',
          name: 'Refresh Test',
        },
        'expired-access-token',
        'valid-refresh-token'
      );

      let journalCallCount = 0;

      // Intercept journals request - first call returns 401, second call succeeds
      cy.intercept('GET', 'http://localhost:3000/journals?page=1&pageSize=10', (req) => {
        journalCallCount++;
        if (journalCallCount === 1) {
          req.reply({
            statusCode: 401,
            body: { message: 'JWT token has expired' },
          });
        } else {
          req.reply({
            statusCode: 200,
            body: {
              journals: [
                {
                  journalId: 'journal-1',
                  title: 'Test Journal',
                  summary: 'Test summary',
                  createdAt: '2024-01-01T10:00:00Z',
                },
              ],
              page: 1,
              pageSize: 10,
              total: 1,
              totalPages: 1,
            },
          });
        }
      }).as('getJournals');

      // Mock the refresh token endpoint
      cy.intercept('POST', 'http://localhost:3000/auth/refresh', {
        statusCode: 200,
        body: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
        },
      }).as('refreshToken');

      cy.visit('/journals');

      // Verify refresh token was called
      cy.wait('@refreshToken').then((interception) => {
        expect(interception.request.body.userId).to.equal('token-refresh-user');
        expect(interception.request.body.refreshToken).to.equal('valid-refresh-token');
      });

      // Verify the page loaded successfully with the journal
      cy.contains('Test Journal').should('be.visible');
    });
  });
});
