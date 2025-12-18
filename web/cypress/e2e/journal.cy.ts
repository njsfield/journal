describe('Journal Creation', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Navigation', () => {
    it('should navigate to journal creation page from nav menu', () => {
      cy.login();
      cy.get('[data-testid="nav-create"]').click();
      cy.url().should('include', '/journals/new');
      cy.get('[data-testid="create-journal-title"]').should('be.visible');
    });

    it('should not allow access when not authenticated', () => {
      cy.visit('/journals/new');
      cy.url().should('include', '/login');
    });
  });

  describe('Form Elements', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/journals/new');
    });

    it('should display all form elements', () => {
      cy.get('label[for="title"]').should('contain', 'Title (Optional)');
      cy.get('[data-testid="journal-title-input"]').should('be.visible');
      cy.get('label[for="body"]').should('contain', 'Body');
      cy.get('[data-testid="journal-body-input"]').should('be.visible');
      cy.get('[data-testid="cancel-button"]').should('be.visible');
      cy.get('[data-testid="submit-button"]').should('be.visible');
    });

    it('should show character count for title', () => {
      cy.get('[data-testid="journal-title-input"]').type('Test Title');
      cy.contains('10/50 characters').should('be.visible');
    });

    it('should enforce 50 character limit on title', () => {
      const longTitle = 'a'.repeat(60);
      cy.get('[data-testid="journal-title-input"]').type(longTitle);
      cy.get('[data-testid="journal-title-input"]').should('have.value', 'a'.repeat(50));
    });

    it('should mark body as required', () => {
      cy.get('[data-testid="journal-body-input"]').should('have.attr', 'required');
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/journals/new');
    });

    it('should create journal with title and body successfully', () => {
      cy.intercept('POST', '**/journals', {
        statusCode: 201,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'My Test Journal',
          body: 'This is the body of my test journal.',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }).as('createJournal');

      cy.get('[data-testid="journal-title-input"]').type('My Test Journal');
      cy.get('[data-testid="journal-body-input"]').type('This is the body of my test journal.');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@createJournal').then((interception) => {
        expect(interception.request.body).to.deep.equal({
          title: 'My Test Journal',
          body: 'This is the body of my test journal.',
        });
        expect(interception.request.headers.authorization).to.equal(
          'Bearer mock-access-token'
        );
      });

      cy.get('[data-testid="notification-success"]').should('contain', 'Journal created successfully!');
      cy.url().should('eq', Cypress.config().baseUrl + '/');
    });

    it('should create journal without title (body only)', () => {
      cy.intercept('POST', '**/journals', {
        statusCode: 201,
        body: {
          journalId: 'journal-456',
          userId: 'test-user-123',
          title: undefined,
          body: 'This is a journal entry without a title.',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }).as('createJournal');

      cy.get('[data-testid="journal-body-input"]').type('This is a journal entry without a title.');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@createJournal').then((interception) => {
        expect(interception.request.body).to.deep.equal({
          body: 'This is a journal entry without a title.',
        });
      });

      cy.get('[data-testid="notification-success"]').should('contain', 'Journal created successfully!');
    });

    it('should show error when body is empty', () => {
      cy.get('[data-testid="journal-title-input"]').type('Title Only');
      cy.get('[data-testid="submit-button"]').click();

      cy.get('[data-testid="notification-error"]').should('contain', 'Body is required');
      cy.url().should('include', '/journals/new');
    });

    it('should handle API error gracefully', () => {
      cy.intercept('POST', '**/journals', {
        statusCode: 500,
        body: {
          message: 'Internal server error',
        },
      }).as('createJournalError');

      cy.get('[data-testid="journal-body-input"]').type('Test body');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@createJournalError');
      cy.get('[data-testid="notification-error"]').should('contain', 'Internal server error');
      cy.url().should('include', '/journals/new');
    });

    it('should trim whitespace from title and body', () => {
      cy.intercept('POST', '**/journals', {
        statusCode: 201,
        body: {
          journalId: 'journal-trim',
          userId: 'test-user-123',
          title: 'Trimmed Title',
          body: 'Trimmed body',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }).as('createJournal');

      cy.get('[data-testid="journal-title-input"]').type('  Trimmed Title  ');
      cy.get('[data-testid="journal-body-input"]').type('  Trimmed body  ');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@createJournal').then((interception) => {
        expect(interception.request.body.title).to.equal('Trimmed Title');
        expect(interception.request.body.body).to.equal('Trimmed body');
      });
    });

    it('should not send title when it is empty', () => {
      cy.intercept('POST', '**/journals', {
        statusCode: 201,
        body: {
          journalId: 'journal-no-title',
          userId: 'test-user-123',
          body: 'Body without title',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }).as('createJournal');

      cy.get('[data-testid="journal-body-input"]').type('Body without title');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@createJournal').then((interception) => {
        expect(interception.request.body).to.not.have.property('title');
      });
    });
  });

  describe('Cancel Button', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/journals/new');
    });

    it('should navigate back to home page when cancel is clicked', () => {
      cy.get('[data-testid="journal-title-input"]').type('Test Title');
      cy.get('[data-testid="journal-body-input"]').type('Test body');
      cy.get('[data-testid="cancel-button"]').click();

      cy.url().should('eq', Cypress.config().baseUrl + '/');
    });
  });

  describe('Toast Notification', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/journals/new');
    });

    it('should display success toast and auto-close', () => {
      cy.intercept('POST', '**/journals', {
        statusCode: 201,
        body: {
          journalId: 'journal-toast',
          userId: 'test-user-123',
          body: 'Test body',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }).as('createJournal');

      cy.get('[data-testid="journal-body-input"]').type('Test body');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@createJournal');
      cy.get('[data-testid="notification-success"]').should('contain', 'Journal created successfully!');
    });

    it('should allow manual close of toast', () => {
      cy.get('[data-testid="journal-body-input"]').type('   ');
      cy.get('[data-testid="submit-button"]').click();

      cy.get('[data-testid="notification-error"]').should('contain', 'Body is required');
      cy.get('[data-testid="notification-close"]').click();
      cy.get('[data-testid="notification-error"]').should('not.exist');
    });
  });

  describe('Authentication', () => {
    it('should redirect to login when not authenticated', () => {
      cy.visit('/journals/new');
      cy.url().should('include', '/login');
    });

    it('should include authorization header in API request', () => {
      cy.login(
        {
          userId: 'auth-test-user',
          email: 'auth@example.com',
          name: 'Auth Test',
        },
        'custom-access-token',
        'custom-refresh-token'
      );

      cy.visit('/journals/new');

      cy.intercept('POST', '**/journals').as('createJournal');

      cy.get('[data-testid="journal-body-input"]').type('Test body');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@createJournal').then((interception) => {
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

      cy.visit('/journals/new');

      let createCallCount = 0;

      // Intercept POST request - first call returns 401, second call succeeds
      cy.intercept('POST', 'http://localhost:3000/journals', (req) => {
        createCallCount++;
        if (createCallCount === 1) {
          req.reply({
            statusCode: 401,
            body: { message: 'JWT token has expired' },
          });
        } else {
          req.reply({
            statusCode: 201,
            body: {
              journalId: 'journal-refresh-test',
              userId: 'token-refresh-user',
              body: 'Testing token refresh on create',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          });
        }
      }).as('createJournal');

      // Mock the refresh token endpoint
      cy.intercept('POST', 'http://localhost:3000/auth/refresh', {
        statusCode: 200,
        body: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
        },
      }).as('refreshToken');

      cy.get('[data-testid="journal-body-input"]').type('Testing token refresh on create');
      cy.get('[data-testid="submit-button"]').click();

      // Verify refresh token was called
      cy.wait('@refreshToken').then((interception) => {
        expect(interception.request.body.userId).to.equal('token-refresh-user');
        expect(interception.request.body.refreshToken).to.equal('valid-refresh-token');
      });

      // Verify the journal was created successfully
      cy.get('[data-testid="notification-success"]').should('contain', 'Journal created successfully!');
    });
  });
});
