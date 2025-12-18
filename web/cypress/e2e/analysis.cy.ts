describe('Analysis Page', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Navigation', () => {
    it('should navigate to analysis page from nav', () => {
      cy.login();

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.get('[data-testid="nav-analysis"]').click();
      cy.url().should('include', '/analysis');
      cy.get('[data-testid="analysis-title"]').should('be.visible');
    });

    it('should not allow access when not authenticated', () => {
      cy.visit('/analysis');
      cy.url().should('include', '/login');
    });
  });

  describe('Empty State', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display empty state when no analysis exists', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      }).as('getEmptyAnalysis');

      cy.visit('/analysis');
      cy.wait('@getEmptyAnalysis');

      cy.get('[data-testid="empty-message"]').should('contain', 'No analysis available yet');
      cy.contains('automatically generated after you create journal entries').should('be.visible');
    });
  });

  describe('Existing Analysis Display', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display existing analysis', () => {
      const mockAnalysis = {
        analysisId: 'existing-analysis',
        userId: 'test-user-123',
        summary: 'Existing psychological analysis of your recent journal entries.',
        createdAt: '2024-01-10T15:30:00Z',
      };

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: mockAnalysis,
        },
      }).as('getAnalysis');

      cy.visit('/analysis');
      cy.wait('@getAnalysis');

      cy.get('[data-testid="analysis-summary"]').should('contain', 'Existing psychological analysis');
      cy.get('[data-testid="generated-date"]').should('contain', 'Generated on');
      cy.get('[data-testid="generated-date"]').should('contain', 'January 10, 2024');
    });
  });

  describe('Loading State', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should show loading state while fetching latest analysis', () => {
      cy.intercept('GET', '**/analytics/latest', (req) => {
        req.reply({
          delay: 1000,
          statusCode: 200,
          body: {
            analysis: null,
          },
        });
      });

      cy.visit('/analysis');
      cy.get('[data-testid="loading-spinner"]').should('be.visible');
    });
  });
});
