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
      cy.contains('Generate your first psychological analysis').should('be.visible');
      cy.get('[data-testid="generate-first-analysis-button"]').should('be.visible');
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
      cy.get('[data-testid="generate-analysis-button"]').click();

      cy.wait('@generateAnalysis').then((interception) => {
        expect(interception.request.headers.authorization).to.equal(
          'Bearer mock-access-token'
        );
      });

      cy.get('[data-testid="analysis-summary"]').should('contain', 'This is a psychological analysis');
      cy.get('[data-testid="generated-date"]').should('contain', 'Generated on');
    });

    it('should generate analysis from empty state', () => {
      const mockAnalysis = {
        analysisId: 'analysis-2',
        userId: 'user-1',
        summary: 'New analysis generated.',
        createdAt: '2024-01-02T10:00:00Z',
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
      cy.get('[data-testid="generate-first-analysis-button"]').click();

      cy.wait('@generateAnalysis');
      cy.get('[data-testid="analysis-summary"]').should('contain', 'New analysis generated.');
    });

    it('should show loading state while generating', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', (req) => {
        req.reply({
          delay: 1000,
          statusCode: 200,
          body: {
            analysisId: 'analysis-slow',
            userId: 'user-1',
            summary: 'Slow analysis',
            createdAt: '2024-01-01T10:00:00Z',
          },
        });
      });

      cy.visit('/analysis');
      cy.get('[data-testid="generate-analysis-button"]').click();
      cy.get('[data-testid="generate-analysis-button"]').should('contain', 'Generating');
    });

    it('should display success toast after generation', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 200,
        body: {
          analysisId: 'analysis-toast',
          userId: 'user-1',
          summary: 'Toast test',
          createdAt: '2024-01-01T10:00:00Z',
        },
      }).as('generateAnalysis');

      cy.visit('/analysis');
      cy.get('[data-testid="generate-analysis-button"]').click();
      cy.wait('@generateAnalysis');

      cy.get('[data-testid="toast"]').should('contain', 'Analysis generated successfully!');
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

    it('should still show generate button when analysis exists', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: {
            analysisId: 'existing',
            userId: 'user-1',
            summary: 'Existing analysis',
            createdAt: '2024-01-01T10:00:00Z',
          },
        },
      });

      cy.visit('/analysis');
      cy.get('[data-testid="generate-analysis-button"]').should('be.visible');
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display error toast when generation fails', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 500,
        body: {
          message: 'Failed to generate analysis',
        },
      }).as('generateError');

      cy.visit('/analysis');
      cy.get('[data-testid="generate-analysis-button"]').click();
      cy.wait('@generateError');

      cy.get('[data-testid="toast"]').should('contain', 'Failed to generate analysis');
      cy.get('[data-testid="error-message"]').should('contain', 'Failed to generate analysis');
    });

    it('should re-enable button after error', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 400,
        body: {
          message: 'Not enough journal entries',
        },
      }).as('generateError');

      cy.visit('/analysis');
      cy.get('[data-testid="generate-analysis-button"]').click();
      cy.wait('@generateError');

      cy.get('[data-testid="generate-analysis-button"]').should('not.be.disabled');
      cy.get('[data-testid="generate-analysis-button"]').should('contain', 'Generate New Analysis');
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

  describe('Authentication', () => {
    it('should include authorization header in generate request', () => {
      cy.login(
        {
          userId: 'auth-test-user',
          email: 'auth@example.com',
          name: 'Auth Test',
        },
        'custom-access-token',
        'custom-refresh-token'
      );

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', '**/analytics/generate', {
        statusCode: 200,
        body: {
          analysisId: 'auth-test',
          userId: 'auth-test-user',
          summary: 'Auth test',
          createdAt: '2024-01-01T10:00:00Z',
        },
      }).as('generateAnalysis');

      cy.visit('/analysis');
      cy.get('[data-testid="generate-analysis-button"]').click();

      cy.wait('@generateAnalysis').then((interception) => {
        expect(interception.request.headers.authorization).to.equal(
          'Bearer custom-access-token'
        );
      });
    });

    it('should refresh token and retry when token expires', () => {
      cy.login(
        {
          userId: 'token-refresh-user',
          email: 'refresh@example.com',
          name: 'Refresh Test',
        },
        'expired-access-token',
        'valid-refresh-token'
      );

      let generateCallCount = 0;

      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.intercept('POST', 'http://localhost:3000/analytics/generate', (req) => {
        generateCallCount++;
        if (generateCallCount === 1) {
          req.reply({
            statusCode: 401,
            body: { message: 'JWT token has expired' },
          });
        } else {
          req.reply({
            statusCode: 200,
            body: {
              analysisId: 'refresh-test',
              userId: 'token-refresh-user',
              summary: 'Analysis after token refresh',
              createdAt: '2024-01-01T10:00:00Z',
            },
          });
        }
      }).as('generateAnalysis');

      cy.intercept('POST', 'http://localhost:3000/auth/refresh', {
        statusCode: 200,
        body: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
        },
      }).as('refreshToken');

      cy.visit('/analysis');
      cy.get('[data-testid="generate-analysis-button"]').click();

      cy.wait('@refreshToken').then((interception) => {
        expect(interception.request.body.userId).to.equal('token-refresh-user');
        expect(interception.request.body.refreshToken).to.equal('valid-refresh-token');
      });

      cy.get('[data-testid="toast"]').should('contain', 'Analysis generated successfully!');
    });
  });
});
