describe('Journal View Page', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Navigation', () => {
    it('should navigate to journal view from list', () => {
      cy.login();

      cy.intercept('GET', 'http://localhost:3000/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: [
            {
              journalId: 'journal-123',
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

      cy.visit('/journals');
      cy.contains('Test Journal').click();
      cy.url().should('include', '/journals/journal-123');
    });

    it('should not allow access when not authenticated', () => {
      cy.visit('/journals/journal-123');
      cy.url().should('include', '/login');
    });
  });

  describe('Journal Display', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display journal with title and body', () => {
      const mockJournal = {
        journalId: 'journal-123',
        userId: 'test-user-123',
        title: 'My Journal Title',
        body: 'This is the full body of my journal entry.',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
      };

      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: mockJournal,
      }).as('getJournal');

      cy.visit('/journals/journal-123');
      cy.wait('@getJournal');

      cy.contains('h1', 'My Journal Title').should('be.visible');
      cy.contains('This is the full body of my journal entry.').should(
        'be.visible'
      );
    });

    it('should display "Untitled" for journals without title', () => {
      const mockJournal = {
        journalId: 'journal-456',
        userId: 'test-user-123',
        body: 'Journal body without a title.',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
      };

      cy.intercept('GET', 'http://localhost:3000/journals/journal-456', {
        statusCode: 200,
        body: mockJournal,
      }).as('getJournal');

      cy.visit('/journals/journal-456');
      cy.wait('@getJournal');

      cy.contains('h1', 'Untitled').should('be.visible');
    });

    it('should display created date', () => {
      const mockJournal = {
        journalId: 'journal-789',
        userId: 'test-user-123',
        title: 'Date Test',
        body: 'Testing date display',
        createdAt: '2024-01-15T14:30:00Z',
        updatedAt: '2024-01-15T14:30:00Z',
      };

      cy.intercept('GET', 'http://localhost:3000/journals/journal-789', {
        statusCode: 200,
        body: mockJournal,
      }).as('getJournal');

      cy.visit('/journals/journal-789');
      cy.wait('@getJournal');

      cy.contains('Created:').should('be.visible');
    });

    it('should display updated date when different from created date', () => {
      const mockJournal = {
        journalId: 'journal-updated',
        userId: 'test-user-123',
        title: 'Updated Journal',
        body: 'This journal was updated',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-02T15:30:00Z',
      };

      cy.intercept('GET', 'http://localhost:3000/journals/journal-updated', {
        statusCode: 200,
        body: mockJournal,
      }).as('getJournal');

      cy.visit('/journals/journal-updated');
      cy.wait('@getJournal');

      cy.contains('Created:').should('be.visible');
      cy.contains('Updated:').should('be.visible');
    });

    it('should preserve whitespace and line breaks in body', () => {
      const mockJournal = {
        journalId: 'journal-whitespace',
        userId: 'test-user-123',
        title: 'Whitespace Test',
        body: 'Line 1\n\nLine 3 after empty line\n  Indented line',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
      };

      cy.intercept('GET', 'http://localhost:3000/journals/journal-whitespace', {
        statusCode: 200,
        body: mockJournal,
      }).as('getJournal');

      cy.visit('/journals/journal-whitespace');
      cy.wait('@getJournal');

      cy.get('div').contains('Line 1').should('be.visible');
    });
  });

  describe('Navigation Buttons', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should show Back to Journals button', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'Test',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/journal-123');
      cy.wait('@getJournal');

      cy.contains('button', 'Back to Journals').should('be.visible');
    });

    it('should navigate back to journals list', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'Test',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.intercept('GET', 'http://localhost:3000/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: [],
          page: 1,
          pageSize: 10,
          total: 0,
          totalPages: 0,
        },
      });

      cy.visit('/journals/journal-123');
      cy.wait('@getJournal');

      cy.contains('button', 'Back to Journals').click();
      cy.url().should('include', '/journals');
    });

    it('should show Edit Journal button', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'Test',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/journal-123');
      cy.wait('@getJournal');

      cy.contains('button', 'Edit Journal').should('be.visible');
    });

    it('should navigate to edit page', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'Test',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/journal-123');
      cy.wait('@getJournal');

      cy.contains('button', 'Edit Journal').click();
      cy.url().should('include', '/journals/edit/journal-123');
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display error when journal not found', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/nonexistent', {
        statusCode: 404,
        body: { message: 'Journal not found' },
        headers: {
          'content-type': 'application/json',
        },
      }).as('getJournalNotFound');

      cy.visit('/journals/nonexistent', { failOnStatusCode: false });
      cy.wait('@getJournalNotFound');

      cy.contains('Error: Journal not found').should('be.visible');
      cy.contains('button', 'Back to Journals').should('be.visible');
    });

    it('should display error when fetch fails', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-error', {
        statusCode: 500,
        body: { message: 'Internal server error' },
        headers: {
          'content-type': 'application/json',
        },
      }).as('getJournalError');

      cy.visit('/journals/journal-error', { failOnStatusCode: false });
      cy.wait('@getJournalError');

      cy.contains('Error: Failed to fetch journal').should('be.visible');
    });

    it('should navigate back to journals from error state', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-error', {
        statusCode: 404,
        body: { message: 'Journal not found' },
        headers: {
          'content-type': 'application/json',
        },
      }).as('getJournalError');

      cy.intercept('GET', 'http://localhost:3000/journals?page=1&pageSize=10', {
        statusCode: 200,
        body: {
          journals: [],
          page: 1,
          pageSize: 10,
          total: 0,
          totalPages: 0,
        },
      });

      cy.visit('/journals/journal-error', { failOnStatusCode: false });
      cy.wait('@getJournalError');

      cy.contains('button', 'Back to Journals').click();
      cy.url().should('include', '/journals');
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

      cy.intercept('GET', 'http://localhost:3000/journals/journal-auth-test', {
        statusCode: 200,
        body: {
          journalId: 'journal-auth-test',
          userId: 'auth-test-user',
          title: 'Auth Test',
          body: 'Testing auth',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/journal-auth-test');

      cy.wait('@getJournal').then((interception) => {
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
      cy.intercept('GET', 'http://localhost:3000/journals/journal-refresh-test', (req) => {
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
              journalId: 'journal-refresh-test',
              userId: 'token-refresh-user',
              title: 'Refresh Test Journal',
              body: 'Testing token refresh on view',
              createdAt: '2024-01-01T10:00:00Z',
              updatedAt: '2024-01-01T10:00:00Z',
            },
          });
        }
      }).as('getJournal');

      // Mock the refresh token endpoint
      cy.intercept('POST', 'http://localhost:3000/auth/refresh', {
        statusCode: 200,
        body: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
        },
      }).as('refreshToken');

      cy.visit('/journals/journal-refresh-test');

      // Verify refresh token was called
      cy.wait('@refreshToken').then((interception) => {
        expect(interception.request.body.userId).to.equal('token-refresh-user');
        expect(interception.request.body.refreshToken).to.equal('valid-refresh-token');
      });

      // Verify the page loaded successfully with the journal
      cy.contains('h1', 'Refresh Test Journal').should('be.visible');
      cy.contains('Testing token refresh on view').should('be.visible');
    });
  });

  describe('Loading State', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should show loading state while fetching', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-slow', (req) => {
        req.reply({
          delay: 1000,
          statusCode: 200,
          body: {
            journalId: 'journal-slow',
            userId: 'test-user-123',
            title: 'Slow Journal',
            body: 'This took a while',
            createdAt: '2024-01-01T10:00:00Z',
            updatedAt: '2024-01-01T10:00:00Z',
          },
        });
      }).as('getJournal');

      cy.visit('/journals/journal-slow');

      cy.contains('Loading journal...').should('be.visible');
    });
  });
});
