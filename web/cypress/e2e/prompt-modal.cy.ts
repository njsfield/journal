describe('Prompt Modal', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.login();
  });

  describe('Create Journal Page Integration', () => {
    it('should show prompt modal when unacknowledged prompt exists', () => {
      const mockPrompt = {
        promptId: 'prompt-123',
        prompt: 'What patterns have you noticed in your emotional responses this week?',
        createdAt: new Date().toISOString(),
      };

      cy.intercept('GET', '**/prompts/latest', {
        statusCode: 200,
        body: { prompt: mockPrompt },
      }).as('getPrompt');

      cy.visit('/journals/new');
      cy.wait('@getPrompt');

      // Modal should be visible
      cy.get('[data-testid="prompt-modal"]').should('be.visible');
      cy.get('[data-testid="prompt-modal-title"]').should('contain', "Today's Reflection Prompt");
      cy.get('[data-testid="prompt-modal-text"]').should('contain', mockPrompt.prompt);
    });

    it('should not show modal when no prompt exists', () => {
      cy.intercept('GET', '**/prompts/latest', {
        statusCode: 200,
        body: { prompt: null },
      }).as('getPrompt');

      cy.visit('/journals/new');
      cy.wait('@getPrompt');

      cy.get('[data-testid="prompt-modal"]').should('not.exist');
    });

    it('should acknowledge prompt and hide modal when Acknowledge button clicked', () => {
      const mockPrompt = {
        promptId: 'prompt-456',
        prompt: 'How did you practice self-compassion today?',
        createdAt: new Date().toISOString(),
      };

      cy.intercept('GET', '**/prompts/latest', {
        statusCode: 200,
        body: { prompt: mockPrompt },
      });

      cy.intercept('POST', '**/prompts/acknowledge', {
        statusCode: 204,
      }).as('acknowledgePrompt');

      cy.visit('/journals/new');

      cy.get('[data-testid="prompt-modal-acknowledge"]').click();

      cy.wait('@acknowledgePrompt');
      cy.get('[data-testid="prompt-modal"]').should('not.exist');
    });

    it('should dismiss modal when clicking outside overlay', () => {
      const mockPrompt = {
        promptId: 'prompt-789',
        prompt: 'What would you like to explore in your next journal entry?',
        createdAt: new Date().toISOString(),
      };

      cy.intercept('GET', '**/prompts/latest', {
        statusCode: 200,
        body: { prompt: mockPrompt },
      });

      cy.visit('/journals/new');

      // Click overlay (outside modal)
      cy.get('[data-testid="prompt-modal-overlay"]').click('topLeft');

      cy.get('[data-testid="prompt-modal"]').should('not.exist');
    });

    it('should show modal again on next visit after dismissing (not acknowledging)', () => {
      const mockPrompt = {
        promptId: 'prompt-999',
        prompt: 'What are you grateful for today?',
        createdAt: new Date().toISOString(),
      };

      cy.intercept('GET', '**/prompts/latest', {
        statusCode: 200,
        body: { prompt: mockPrompt },
      }).as('getPrompt');

      // First visit - dismiss by clicking outside
      cy.visit('/journals/new');
      cy.wait('@getPrompt');
      cy.get('[data-testid="prompt-modal-overlay"]').click('topLeft');
      cy.get('[data-testid="prompt-modal"]').should('not.exist');

      // Navigate away
      cy.get('[data-testid="cancel-button"]').click();

      // Visit again - modal should reappear
      cy.visit('/journals/new');
      cy.wait('@getPrompt');
      cy.get('[data-testid="prompt-modal"]').should('be.visible');
      cy.get('[data-testid="prompt-modal-text"]').should('contain', mockPrompt.prompt);
    });

    it('should not show modal again after acknowledging', () => {
      const mockPrompt = {
        promptId: 'prompt-111',
        prompt: 'How has your perspective changed recently?',
        createdAt: new Date().toISOString(),
      };

      cy.intercept('GET', '**/prompts/latest', {
        statusCode: 200,
        body: { prompt: mockPrompt },
      }).as('getPrompt');

      cy.intercept('POST', '**/prompts/acknowledge', {
        statusCode: 204,
      }).as('acknowledgePrompt');

      // First visit - acknowledge
      cy.visit('/journals/new');
      cy.wait('@getPrompt');
      cy.get('[data-testid="prompt-modal-acknowledge"]').click();
      cy.wait('@acknowledgePrompt');

      // Navigate away
      cy.get('[data-testid="cancel-button"]').click();

      // Visit again - modal should NOT appear
      cy.visit('/journals/new');
      cy.wait('@getPrompt');
      cy.get('[data-testid="prompt-modal"]').should('not.exist');
    });

    it('should allow journal creation with modal open', () => {
      const mockPrompt = {
        promptId: 'prompt-222',
        prompt: 'What emotions are you experiencing right now?',
        createdAt: new Date().toISOString(),
      };

      cy.intercept('GET', '**/prompts/latest', {
        statusCode: 200,
        body: { prompt: mockPrompt },
      });

      cy.intercept('POST', '**/journals', {
        statusCode: 201,
        body: {
          journal: {
            journalId: 'journal-123',
            userId: 'test-user',
            title: 'Test Entry',
            body: 'Test body',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        },
      }).as('createJournal');

      cy.visit('/journals/new');

      // Modal is visible but doesn't block form
      cy.get('[data-testid="prompt-modal"]').should('be.visible');

      // Can still interact with form (click outside modal to dismiss first)
      cy.get('[data-testid="prompt-modal-overlay"]').click('topLeft');

      cy.get('[data-testid="journal-body-input"]').type('My journal entry');
      cy.get('[data-testid="submit-button"]').click();

      cy.wait('@createJournal');
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', () => {
      cy.intercept('GET', '**/prompts/latest', {
        statusCode: 500,
        body: { error: 'Internal server error' },
      });

      cy.visit('/journals/new');

      // Should not show modal on error
      cy.get('[data-testid="prompt-modal"]').should('not.exist');

      // Page should still be functional
      cy.get('[data-testid="create-journal-title"]').should('be.visible');
    });
  });
});
