describe('Analysis Page', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Navigation', () => {
    it('should show "View Analysis" button on home page when authenticated', () => {
      cy.login();
      cy.contains('button', 'View Analysis').should('be.visible');
    });

    it('should navigate to analysis page when button is clicked', () => {
      cy.login();

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.contains('button', 'View Analysis').click();
      cy.url().should('include', '/analysis');
      cy.contains('h1', 'Journal Analysis').should('be.visible');
    });

    it('should not allow access when not authenticated', () => {
      cy.visit('/analysis');
      cy.url().should('include', '/login');
    });
  });

  describe('Page Elements', () => {
    beforeEach(() => {
      cy.login();

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });
    });

    it('should display all page elements', () => {
      cy.visit('/analysis');
      cy.contains('h1', 'Journal Analysis').should('be.visible');
      cy.contains('button', 'Generate New Analysis').should('be.visible');
      cy.contains('button', 'Home').should('be.visible');
    });

    it('should navigate to home when Home button is clicked', () => {
      cy.visit('/analysis');
      cy.contains('button', 'Home').click();
      cy.url().should('eq', Cypress.config().baseUrl + '/');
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

      cy.contains('No analysis available yet').should('be.visible');
      cy.contains('Generate your first psychological analysis').should('be.visible');
      cy.contains('button', 'Generate Analysis').should('be.visible');
    });
  });

  describe('Generate Analysis - Happy Path', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should call generate endpoint when Generate New Analysis button is clicked', () => {
      const mockAnalysis = {
        analysisId: 'analysis-1',
        userId: 'user-1',
        summary: 'This is a psychological analysis of your journal entries.',
        createdAt: '2024-01-01T10:00:00Z',
      };

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 200,
        body: mockAnalysis,
      }).as('generateAnalysis');

      cy.visit('/analysis');
      cy.contains('button', 'Generate New Analysis').click();

      cy.wait('@generateAnalysis').then((interception) => {
        expect(interception.request.method).to.equal('POST');
        expect(interception.request.url).to.include('/analytics/generate');
      });
    });

    it('should render analysis content after successful generation', () => {
      const mockAnalysis = {
        analysisId: 'analysis-1',
        userId: 'user-1',
        summary: 'This is a detailed psychological analysis of your recent journal entries. It shows patterns and insights.',
        createdAt: '2024-01-15T14:30:00Z',
      };

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 200,
        body: mockAnalysis,
      }).as('generateAnalysis');

      cy.visit('/analysis');
      cy.contains('button', 'Generate New Analysis').click();
      cy.wait('@generateAnalysis');

      // Verify analysis content is displayed
      cy.contains('This is a detailed psychological analysis').should('be.visible');
      cy.contains('Generated on').should('be.visible');
      cy.contains('January 15, 2024').should('be.visible');
    });

    it('should display existing analysis on page load', () => {
      const mockAnalysis = {
        analysisId: 'analysis-existing',
        userId: 'user-1',
        summary: 'Your previous analysis summary here.',
        createdAt: '2024-01-10T09:00:00Z',
      };

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: mockAnalysis,
        },
      }).as('getExistingAnalysis');

      cy.visit('/analysis');
      cy.wait('@getExistingAnalysis');

      cy.contains('Your previous analysis summary here.').should('be.visible');
      cy.contains('Generated on').should('be.visible');
    });

    it('should show success toast after generating analysis', () => {
      const mockAnalysis = {
        analysisId: 'analysis-1',
        userId: 'user-1',
        summary: 'New analysis summary',
        createdAt: '2024-01-15T14:30:00Z',
      };

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 200,
        body: mockAnalysis,
      }).as('generateAnalysis');

      cy.visit('/analysis');
      cy.contains('button', 'Generate New Analysis').click();
      cy.wait('@generateAnalysis');

      cy.contains('Analysis generated successfully!').should('be.visible');
    });
  });

  describe('Loading State', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should disable button and show loading spinner during generation', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 200,
        body: {
          analysisId: 'analysis-1',
          userId: 'user-1',
          summary: 'Analysis result',
          createdAt: '2024-01-15T14:30:00Z',
        },
        delay: 1000, // Add delay to see loading state
      }).as('generateAnalysis');

      cy.visit('/analysis');
      cy.contains('button', 'Generate New Analysis').click();

      // Button text should change to "Generating..." and be disabled
      cy.contains('button', 'Generating...').should('be.disabled');

      // Loading spinner should be visible
      cy.get('[data-testid="loading-spinner"]').should('be.visible');

      cy.wait('@generateAnalysis');

      // After completion, button should be enabled again and text reverted
      cy.contains('button', 'Generate New Analysis').should('not.be.disabled');
      cy.get('[data-testid="loading-spinner"]').should('not.exist');
    });

    it('should show loading text during initial fetch', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
        delay: 500,
      }).as('getAnalysis');

      cy.visit('/analysis');

      // Should show loading text during initial fetch
      cy.contains('Loading analysis...').should('be.visible');

      cy.wait('@getAnalysis');

      // Loading should disappear after fetch completes
      cy.contains('Loading analysis...').should('not.exist');
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should show error notification when generation fails', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 500,
        body: {
          message: 'OpenAI API error: Rate limit exceeded',
        },
      }).as('generateAnalysisError');

      cy.visit('/analysis');
      cy.contains('button', 'Generate New Analysis').click();
      cy.wait('@generateAnalysisError');

      // Error notification should be visible
      cy.contains('OpenAI API error: Rate limit exceeded').should('be.visible');
    });

    it('should display error notification when generation fails with 400', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 400,
        body: {
          message: 'No journal entries found for analysis',
        },
      }).as('generateAnalysisError');

      cy.visit('/analysis');
      cy.contains('button', 'Generate Analysis').click();
      cy.wait('@generateAnalysisError');

      cy.contains('No journal entries found for analysis').should('be.visible');
    });

    it('should keep last successful analysis visible when new generation fails', () => {
      const existingAnalysis = {
        analysisId: 'analysis-existing',
        userId: 'user-1',
        summary: 'Your previous successful analysis that should remain visible.',
        createdAt: '2024-01-10T09:00:00Z',
      };

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: existingAnalysis,
        },
      }).as('getExistingAnalysis');

      cy.visit('/analysis');
      cy.wait('@getExistingAnalysis');

      // Verify existing analysis is displayed
      cy.contains('Your previous successful analysis').should('be.visible');

      // Now try to generate a new analysis that fails
      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 500,
        body: {
          message: 'Server error',
        },
      }).as('generateAnalysisError');

      cy.contains('button', 'Generate New Analysis').click();
      cy.wait('@generateAnalysisError');

      // Error notification should appear
      cy.contains('Server error').should('be.visible');

      // But the previous analysis should still be visible
      cy.contains('Your previous successful analysis').should('be.visible');
      cy.contains('Generated on').should('be.visible');
    });

    it('should allow retry after failed generation', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      // First attempt fails
      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 500,
        body: {
          message: 'First attempt failed',
        },
      }).as('generateAnalysisError');

      cy.visit('/analysis');
      cy.contains('button', 'Generate Analysis').click();
      cy.wait('@generateAnalysisError');

      cy.contains('First attempt failed').should('be.visible');

      // Second attempt succeeds
      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 200,
        body: {
          analysisId: 'analysis-retry',
          userId: 'user-1',
          summary: 'Successfully generated on retry',
          createdAt: '2024-01-15T15:00:00Z',
        },
      }).as('generateAnalysisSuccess');

      // After error, empty state is hidden, so use the header button to retry
      cy.contains('button', 'Generate New Analysis').click();
      cy.wait('@generateAnalysisSuccess');

      cy.contains('Successfully generated on retry').should('be.visible');
      cy.contains('Analysis generated successfully!').should('be.visible');
    });
  });

  describe('Authentication', () => {
    it('should include authorization header in requests', () => {
      cy.login(
        {
          userId: 'auth-test-user',
          email: 'auth@example.com',
          name: 'Auth Test',
        },
        'custom-access-token',
        'custom-refresh-token'
      );

      cy.intercept('GET', '**/analytics/latest').as('getAnalysis');

      cy.visit('/analysis');

      cy.wait('@getAnalysis').then((interception) => {
        expect(interception.request.headers.authorization).to.equal(
          'Bearer custom-access-token'
        );
      });
    });

    it('should include authorization header in generate request', () => {
      cy.login(
        {
          userId: 'auth-test-user',
          email: 'auth@example.com',
          name: 'Auth Test',
        },
        'generate-token',
        'refresh-token'
      );

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: { analysis: null },
      });

      cy.intercept('POST', '**/analytics/generate').as('generateAnalysis');

      cy.visit('/analysis');
      cy.contains('button', 'Generate New Analysis').click();

      cy.wait('@generateAnalysis').then((interception) => {
        expect(interception.request.headers.authorization).to.equal(
          'Bearer generate-token'
        );
      });
    });
  });
});
