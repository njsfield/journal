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
      cy.get('[data-testid="journal-item"]').first().click();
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

      cy.get('[data-testid="journal-title"]').should('contain', 'My Journal Title');
      cy.get('[data-testid="journal-body"]').should('contain', 'This is the full body of my journal entry.');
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

      cy.get('[data-testid="journal-title"]').should('contain', 'Untitled');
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

      cy.get('[data-testid="created-date"]').should('contain', 'Created:');
      cy.get('[data-testid="created-date"]').should('contain', 'January 15, 2024');
    });

    it('should display updated date when different from created', () => {
      const mockJournal = {
        journalId: 'journal-update',
        userId: 'test-user-123',
        title: 'Updated Journal',
        body: 'This was updated',
        createdAt: '2024-01-15T14:30:00Z',
        updatedAt: '2024-01-20T10:00:00Z',
      };

      cy.intercept('GET', 'http://localhost:3000/journals/journal-update', {
        statusCode: 200,
        body: mockJournal,
      }).as('getJournal');

      cy.visit('/journals/journal-update');
      cy.wait('@getJournal');

      cy.get('[data-testid="updated-date"]').should('contain', 'Updated:');
      cy.get('[data-testid="updated-date"]').should('contain', 'January 20, 2024');
    });
  });

  describe('Action Buttons', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display Back to Journals and Edit buttons', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          body: 'Test body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/journal-123');
      cy.wait('@getJournal');

      cy.get('[data-testid="back-to-journals-button"]').should('be.visible');
      cy.get('[data-testid="edit-journal-button"]').should('be.visible');
    });

    it('should navigate back to journals list', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          body: 'Test body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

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
      cy.get('[data-testid="back-to-journals-button"]').click();
      cy.url().should('include', '/journals');
      cy.url().should('not.include', '/journals/journal-123');
    });

    it('should navigate to edit page', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          body: 'Test body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/journal-123');
      cy.wait('@getJournal');

      cy.get('[data-testid="edit-journal-button"]').click();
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
      }).as('getJournalNotFound');

      cy.visit('/journals/nonexistent');
      cy.wait('@getJournalNotFound');

      cy.get('[data-testid="error-message"]').should('contain', 'Journal not found');
      cy.get('[data-testid="back-to-journals-button"]').should('be.visible');
    });

    it('should navigate back to journals from error state', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-error', {
        statusCode: 404,
      });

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

      cy.visit('/journals/journal-error');
      cy.get('[data-testid="back-to-journals-button"]').click();
      cy.url().should('include', '/journals');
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
            body: 'Body',
            createdAt: '2024-01-01T10:00:00Z',
            updatedAt: '2024-01-01T10:00:00Z',
          },
        });
      });

      cy.visit('/journals/journal-slow');
      cy.get('[data-testid="loading-spinner"]').should('be.visible');
    });
  });

  describe('Authentication', () => {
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

      cy.intercept('GET', 'http://localhost:3000/journals/journal-refresh-view', (req) => {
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
              journalId: 'journal-refresh-view',
              userId: 'token-refresh-user',
              title: 'Refresh Test View',
              body: 'Testing token refresh on view',
              createdAt: '2024-01-01T10:00:00Z',
              updatedAt: '2024-01-01T10:00:00Z',
            },
          });
        }
      }).as('getJournal');

      cy.intercept('POST', 'http://localhost:3000/auth/refresh', {
        statusCode: 200,
        body: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
        },
      }).as('refreshToken');

      cy.visit('/journals/journal-refresh-view');

      cy.wait('@refreshToken').then((interception) => {
        expect(interception.request.body.userId).to.equal('token-refresh-user');
        expect(interception.request.body.refreshToken).to.equal('valid-refresh-token');
      });

      cy.get('[data-testid="journal-title"]').should('contain', 'Refresh Test View');
      cy.get('[data-testid="journal-body"]').should('contain', 'Testing token refresh on view');
    });
  });
});
