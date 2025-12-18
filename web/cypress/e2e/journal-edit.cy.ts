describe('Journal Edit Page', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Navigation', () => {
    it('should navigate to edit page from view page', () => {
      cy.login();

      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'Test Journal',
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

    it('should not allow access when not authenticated', () => {
      cy.visit('/journals/edit/journal-123');
      cy.url().should('include', '/login');
    });
  });

  describe('Form Elements', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display form with pre-populated data', () => {
      const mockJournal = {
        journalId: 'journal-123',
        userId: 'test-user-123',
        title: 'Existing Title',
        body: 'Existing body content',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
      };

      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: mockJournal,
      }).as('getJournal');

      cy.visit('/journals/edit/journal-123');
      cy.wait('@getJournal');

      cy.get('[data-testid="journal-title-input"]').should('have.value', 'Existing Title');
      cy.get('[data-testid="journal-body-input"]').should('have.value', 'Existing body content');
    });

    it('should display empty title when journal has no title', () => {
      const mockJournal = {
        journalId: 'journal-456',
        userId: 'test-user-123',
        body: 'Body without title',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
      };

      cy.intercept('GET', 'http://localhost:3000/journals/journal-456', {
        statusCode: 200,
        body: mockJournal,
      }).as('getJournal');

      cy.visit('/journals/edit/journal-456');
      cy.wait('@getJournal');

      cy.get('[data-testid="journal-title-input"]').should('have.value', '');
      cy.get('[data-testid="journal-body-input"]').should('have.value', 'Body without title');
    });

    it('should show character count for title', () => {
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

      cy.visit('/journals/edit/journal-123');
      cy.wait('@getJournal');

      cy.get('[data-testid="journal-title-input"]').clear().type('New Title');
      cy.contains('9/50 characters').should('be.visible');
    });

    it('should enforce 50 character limit on title', () => {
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

      cy.visit('/journals/edit/journal-123');
      cy.wait('@getJournal');

      const longTitle = 'a'.repeat(60);
      cy.get('[data-testid="journal-title-input"]').clear().type(longTitle);
      cy.get('[data-testid="journal-title-input"]').should('have.value', 'a'.repeat(50));
    });

    it('should show Cancel and Save Changes buttons', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/edit/journal-123');
      cy.wait('@getJournal');

      cy.get('[data-testid="cancel-button"]').should('be.visible');
      cy.get('[data-testid="submit-button"]').should('be.visible');
    });
  });

  describe('Form Submission', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should update journal with title and body', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'Old Title',
          body: 'Old body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.intercept('PUT', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'Updated Title',
          body: 'Updated body content',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-02T15:30:00Z',
        },
      }).as('updateJournal');

      cy.visit('/journals/edit/journal-123');

      cy.get('[data-testid="journal-title-input"]').clear().type('Updated Title');
      cy.get('[data-testid="journal-body-input"]').clear().type('Updated body content');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@updateJournal').then((interception) => {
        expect(interception.request.body).to.deep.equal({
          title: 'Updated Title',
          body: 'Updated body content',
        });
        expect(interception.request.headers.authorization).to.equal(
          'Bearer mock-access-token'
        );
      });

      cy.contains('Journal updated successfully!').should('be.visible');
      cy.url().should('include', '/journals/journal-123');
    });

    it('should update journal with only title changed', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-456', {
        statusCode: 200,
        body: {
          journalId: 'journal-456',
          userId: 'test-user-123',
          title: 'Original Title',
          body: 'Original body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.intercept('PUT', 'http://localhost:3000/journals/journal-456', {
        statusCode: 200,
        body: {
          journalId: 'journal-456',
          userId: 'test-user-123',
          title: 'New Title',
          body: 'Original body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-02T10:00:00Z',
        },
      }).as('updateJournal');

      cy.visit('/journals/edit/journal-456');

      cy.get('[data-testid="journal-title-input"]').clear().type('New Title');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@updateJournal').then((interception) => {
        expect(interception.request.body.title).to.equal('New Title');
        expect(interception.request.body.body).to.equal('Original body');
      });
    });

    it('should update journal with only body changed', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-789', {
        statusCode: 200,
        body: {
          journalId: 'journal-789',
          userId: 'test-user-123',
          title: 'Title',
          body: 'Original body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.intercept('PUT', 'http://localhost:3000/journals/journal-789', {
        statusCode: 200,
        body: {
          journalId: 'journal-789',
          userId: 'test-user-123',
          title: 'Title',
          body: 'Updated body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-02T10:00:00Z',
        },
      }).as('updateJournal');

      cy.visit('/journals/edit/journal-789');

      cy.get('[data-testid="journal-body-input"]').clear().type('Updated body');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@updateJournal').then((interception) => {
        expect(interception.request.body.body).to.equal('Updated body');
      });
    });

    it('should show error when body is empty', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          title: 'Title',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/edit/journal-123');
      cy.wait('@getJournal');

      cy.get('[data-testid="journal-body-input"]').invoke('prop', 'required', false).clear();
      cy.get('[data-testid="submit-button"]').click();

      cy.contains('Body is required').should('be.visible');
      cy.url().should('include', '/journals/edit/journal-123');
    });

    it('should show error when title exceeds 50 characters', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/edit/journal-123');
      cy.wait('@getJournal');

      const longTitle = 'a'.repeat(51);
      cy.get('[data-testid="journal-title-input"]').invoke('removeAttr', 'maxLength').clear().type(longTitle);
      cy.get('[data-testid="submit-button"]').click();

      cy.contains('Title must be at most 50 characters').should('be.visible');
    });

    it('should handle API error gracefully', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-error', {
        statusCode: 200,
        body: {
          journalId: 'journal-error',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.intercept('PUT', 'http://localhost:3000/journals/journal-error', {
        statusCode: 500,
        body: { message: 'Internal server error' },
      }).as('updateError');

      cy.visit('/journals/edit/journal-error');

      cy.get('[data-testid="journal-body-input"]').clear().type('New body');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@updateError');
      cy.contains('Internal server error').should('be.visible');
      cy.url().should('include', '/journals/edit/journal-error');
    });

    it('should disable form during submission', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-slow', {
        statusCode: 200,
        body: {
          journalId: 'journal-slow',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.intercept('PUT', 'http://localhost:3000/journals/journal-slow', (req) => {
        req.reply({
          delay: 1000,
          statusCode: 200,
          body: {
            journalId: 'journal-slow',
            userId: 'test-user-123',
            body: 'Updated',
            createdAt: '2024-01-01T10:00:00Z',
            updatedAt: '2024-01-02T10:00:00Z',
          },
        });
      });

      cy.visit('/journals/edit/journal-slow');

      cy.get('[data-testid="journal-body-input"]').clear().type('Updated');
      cy.get('[data-testid="submit-button"]').click();

      cy.contains('button', 'Saving...').should('be.visible');
      cy.get('[data-testid="journal-title-input"]').should('be.disabled');
      cy.get('[data-testid="journal-body-input"]').should('be.disabled');
      cy.get('[data-testid="cancel-button"]').should('be.disabled');
    });

    it('should trim whitespace from title and body', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-trim', {
        statusCode: 200,
        body: {
          journalId: 'journal-trim',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.intercept('PUT', 'http://localhost:3000/journals/journal-trim', {
        statusCode: 200,
        body: {
          journalId: 'journal-trim',
          userId: 'test-user-123',
          title: 'Trimmed Title',
          body: 'Trimmed body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-02T10:00:00Z',
        },
      }).as('updateJournal');

      cy.visit('/journals/edit/journal-trim');

      cy.get('[data-testid="journal-title-input"]').clear().type('  Trimmed Title  ');
      cy.get('[data-testid="journal-body-input"]').clear().type('  Trimmed body  ');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@updateJournal').then((interception) => {
        expect(interception.request.body.title).to.equal('Trimmed Title');
        expect(interception.request.body.body).to.equal('Trimmed body');
      });
    });

    it('should not send title when it is empty', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-no-title', {
        statusCode: 200,
        body: {
          journalId: 'journal-no-title',
          userId: 'test-user-123',
          title: 'Old Title',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.intercept('PUT', 'http://localhost:3000/journals/journal-no-title', {
        statusCode: 200,
        body: {
          journalId: 'journal-no-title',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-02T10:00:00Z',
        },
      }).as('updateJournal');

      cy.visit('/journals/edit/journal-no-title');

      cy.get('[data-testid="journal-title-input"]').clear();
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@updateJournal').then((interception) => {
        expect(interception.request.body).to.not.have.property('title');
        expect(interception.request.body.body).to.equal('Body');
      });
    });
  });

  describe('Cancel Button', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should navigate back to journal view when cancel is clicked', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.visit('/journals/edit/journal-123');

      cy.get('[data-testid="journal-title-input"]').clear().type('Modified');
      cy.get('[data-testid="cancel-button"]').click();

      cy.url().should('include', '/journals/journal-123');
      cy.url().should('not.include', '/edit');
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

      cy.visit('/journals/edit/nonexistent');
      cy.wait('@getJournalNotFound');

      cy.contains('Error: Journal not found').should('be.visible');
      cy.get('[data-testid="back-to-journals-button"]').should('be.visible');
    });

    it('should navigate back to journals from error state', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-error', {
        statusCode: 404,
      });

      cy.visit('/journals/edit/journal-error');

      cy.get('[data-testid="back-to-journals-button"]').click();
      cy.url().should('include', '/journals');
    });
  });

  describe('Toast Notification', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display success toast', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-toast', {
        statusCode: 200,
        body: {
          journalId: 'journal-toast',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      });

      cy.intercept('PUT', 'http://localhost:3000/journals/journal-toast', {
        statusCode: 200,
        body: {
          journalId: 'journal-toast',
          userId: 'test-user-123',
          body: 'Updated',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-02T10:00:00Z',
        },
      });

      cy.visit('/journals/edit/journal-toast');

      cy.get('[data-testid="journal-body-input"]').clear().type('Updated');
      cy.get('[data-testid="submit-button"]').click();

      cy.contains('Journal updated successfully!').should('be.visible');
    });

    it('should allow manual close of toast', () => {
      cy.intercept('GET', 'http://localhost:3000/journals/journal-123', {
        statusCode: 200,
        body: {
          journalId: 'journal-123',
          userId: 'test-user-123',
          body: 'Body',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      }).as('getJournal');

      cy.visit('/journals/edit/journal-123');
      cy.wait('@getJournal');

      cy.get('[data-testid="journal-body-input"]').invoke('prop', 'required', false).clear();
      cy.get('[data-testid="submit-button"]').click();

      cy.contains('Body is required').should('be.visible');
      cy.get('[data-testid="notification-close"]').click();
      cy.contains('Body is required').should('not.exist');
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

      // Intercept journals request - first call returns 401, second call succeeds
      cy.intercept('GET', 'http://localhost:3000/journals/journal-refresh-edit', (req) => {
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
              journalId: 'journal-refresh-edit',
              userId: 'token-refresh-user',
              title: 'Refresh Test Edit',
              body: 'Testing token refresh on edit',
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

      cy.visit('/journals/edit/journal-refresh-edit');

      // Verify refresh token was called
      cy.wait('@refreshToken').then((interception) => {
        expect(interception.request.body.userId).to.equal('token-refresh-user');
        expect(interception.request.body.refreshToken).to.equal('valid-refresh-token');
      });

      // Verify the page loaded successfully with the journal
      cy.get('[data-testid="edit-journal-title"]').should('be.visible');
      cy.get('[data-testid="journal-title-input"]').should('have.value', 'Refresh Test Edit');
      cy.get('[data-testid="journal-body-input"]').should('have.value', 'Testing token refresh on edit');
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

      cy.visit('/journals/edit/journal-slow');

      cy.contains('Loading journal...').should('be.visible');
    });
  });
});
