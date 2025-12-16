describe('Journal Creation', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Navigation', () => {
    it('should show "Create New Journal" button on home page when authenticated', () => {
      cy.login();
      cy.contains('button', 'Create New Journal').should('be.visible');
    });

    it('should navigate to journal creation page when button is clicked', () => {
      cy.login();
      cy.contains('button', 'Create New Journal').click();
      cy.url().should('include', '/journals/new');
      cy.contains('h1', 'Create New Journal Entry').should('be.visible');
    });

    it('should not show create journal button when not authenticated', () => {
      cy.visit('/');
      cy.url().should('include', '/login');
      cy.contains('button', 'Create New Journal').should('not.exist');
    });
  });

  describe('Form Elements', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/journals/new');
    });

    it('should display all form elements', () => {
      cy.get('label[for="title"]').should('contain', 'Title (Optional)');
      cy.get('input#title').should('be.visible');
      cy.get('label[for="body"]').should('contain', 'Body');
      cy.get('textarea#body').should('be.visible');
      cy.contains('button', 'Cancel').should('be.visible');
      cy.contains('button', 'Create Journal').should('be.visible');
    });

    it('should show character count for title', () => {
      cy.get('input#title').type('Test Title');
      cy.contains('10/50 characters').should('be.visible');
    });

    it('should enforce 50 character limit on title', () => {
      const longTitle = 'a'.repeat(60);
      cy.get('input#title').type(longTitle);
      cy.get('input#title').should('have.value', 'a'.repeat(50));
    });

    it('should mark body as required', () => {
      cy.get('textarea#body').should('have.attr', 'required');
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

      cy.get('input#title').type('My Test Journal');
      cy.get('textarea#body').type('This is the body of my test journal.');
      cy.contains('button', 'Create Journal').click();

      cy.wait('@createJournal').then((interception) => {
        expect(interception.request.body).to.deep.equal({
          title: 'My Test Journal',
          body: 'This is the body of my test journal.',
        });
        expect(interception.request.headers.authorization).to.equal(
          'Bearer mock-access-token'
        );
      });

      cy.contains('Journal created successfully!').should('be.visible');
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

      cy.get('textarea#body').type('This is a journal entry without a title.');
      cy.contains('button', 'Create Journal').click();

      cy.wait('@createJournal').then((interception) => {
        expect(interception.request.body).to.deep.equal({
          body: 'This is a journal entry without a title.',
        });
      });

      cy.contains('Journal created successfully!').should('be.visible');
    });

    it('should show error when body is empty', () => {
      cy.get('input#title').type('Title Only');
      cy.contains('button', 'Create Journal').click();

      cy.contains('Body is required').should('be.visible');
      cy.url().should('include', '/journals/new');
    });

    it('should handle API error gracefully', () => {
      cy.intercept('POST', '**/journals', {
        statusCode: 500,
        body: {
          message: 'Internal server error',
        },
      }).as('createJournalError');

      cy.get('textarea#body').type('Test body');
      cy.contains('button', 'Create Journal').click();

      cy.wait('@createJournalError');
      cy.contains('Internal server error').should('be.visible');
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

      cy.get('input#title').type('  Trimmed Title  ');
      cy.get('textarea#body').type('  Trimmed body  ');
      cy.contains('button', 'Create Journal').click();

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

      cy.get('textarea#body').type('Body without title');
      cy.contains('button', 'Create Journal').click();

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
      cy.get('input#title').type('Test Title');
      cy.get('textarea#body').type('Test body');
      cy.contains('button', 'Cancel').click();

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

      cy.get('textarea#body').type('Test body');
      cy.contains('button', 'Create Journal').click();

      cy.wait('@createJournal');
      cy.contains('Journal created successfully!').should('be.visible');
    });

    it('should allow manual close of toast', () => {
      cy.get('textarea#body').type('   ');
      cy.contains('button', 'Create Journal').click();

      cy.contains('Body is required').should('be.visible');
      cy.get('button[aria-label="Close"]').click();
      cy.contains('Body is required').should('not.exist');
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

      cy.get('textarea#body').type('Test body');
      cy.contains('button', 'Create Journal').click();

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

      cy.get('textarea#body').type('Testing token refresh on create');
      cy.contains('button', 'Create Journal').click();

      // Verify refresh token was called
      cy.wait('@refreshToken').then((interception) => {
        expect(interception.request.body.userId).to.equal('token-refresh-user');
        expect(interception.request.body.refreshToken).to.equal('valid-refresh-token');
      });

      // Verify the journal was created successfully
      cy.contains('Journal created successfully!').should('be.visible');
    });
  });
});
