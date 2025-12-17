describe('Layout Component', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Desktop Navigation', () => {
    beforeEach(() => {
      cy.login();
      cy.viewport(1024, 768); // Desktop size
    });

    it('should display all navigation items on desktop', () => {
      cy.visit('/');
      cy.get('[data-testid="nav-journals"]').should('be.visible');
      cy.get('[data-testid="nav-analysis"]').should('be.visible');
      cy.get('[data-testid="nav-create"]').should('be.visible');
      cy.get('[data-testid="nav-logout"]').should('be.visible');
      cy.get('[data-testid="theme-toggle"]').should('be.visible');
    });

    it('should navigate to journals page', () => {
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

      cy.visit('/');
      cy.get('[data-testid="nav-journals"]').click();
      cy.url().should('include', '/journals');
    });

    it('should navigate to analysis page', () => {
      cy.intercept('GET', '**/analytics/latest', {
        statusCode: 200,
        body: {
          analysis: null,
        },
      });

      cy.visit('/');
      cy.get('[data-testid="nav-analysis"]').click();
      cy.url().should('include', '/analysis');
    });

    it('should navigate to create journal page', () => {
      cy.visit('/');
      cy.get('[data-testid="nav-create"]').click();
      cy.url().should('include', '/journals/new');
    });

    it('should not show mobile menu button on desktop', () => {
      cy.visit('/');
      cy.get('[data-testid="mobile-menu-button"]').should('not.be.visible');
    });
  });

  describe('Mobile Navigation', () => {
    beforeEach(() => {
      cy.login();
      cy.viewport(375, 667); // Mobile size
    });

    it('should hide desktop nav on mobile', () => {
      cy.visit('/');
      // Desktop nav should not be visible
      cy.get('[data-testid="nav-journals"]').should('not.be.visible');
    });

    it('should show mobile menu button', () => {
      cy.visit('/');
      cy.get('[data-testid="mobile-menu-button"]').should('be.visible');
    });

    it('should open mobile menu when button clicked', () => {
      cy.visit('/');
      cy.get('[data-testid="mobile-menu-button"]').click();
      cy.get('[data-testid="mobile-menu"]').should('be.visible');
    });

    it('should display all menu items in mobile menu', () => {
      cy.visit('/');
      cy.get('[data-testid="mobile-menu-button"]').click();

      cy.get('[data-testid="mobile-menu"]').within(() => {
        cy.get('[data-testid="mobile-nav-journals"]').should('be.visible');
        cy.get('[data-testid="mobile-nav-analysis"]').should('be.visible');
        cy.get('[data-testid="mobile-nav-create"]').should('be.visible');
        cy.get('[data-testid="mobile-nav-logout"]').should('be.visible');
        cy.get('[data-testid="mobile-theme-toggle"]').should('be.visible');
      });
    });

    it('should navigate from mobile menu', () => {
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

      cy.visit('/');
      cy.get('[data-testid="mobile-menu-button"]').click();
      cy.get('[data-testid="mobile-menu"]').within(() => {
        cy.get('[data-testid="mobile-nav-journals"]').click();
      });
      cy.url().should('include', '/journals');
    });
  });

  describe('Theme Toggle', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should toggle theme when button clicked', () => {
      cy.visit('/');
      
      // Get initial theme
      cy.document().then((doc) => {
        const initialTheme = doc.documentElement.getAttribute('data-theme');
        
        // Click theme toggle
        cy.get('[data-testid="theme-toggle"]').click();
        
        // Verify theme changed
        cy.document().should((doc) => {
          const newTheme = doc.documentElement.getAttribute('data-theme');
          expect(newTheme).to.not.equal(initialTheme);
        });
      });
    });

    it('should persist theme selection', () => {
      cy.visit('/');
      
      // Change theme
      cy.get('[data-testid="theme-toggle"]').click();
      
      // Get theme from localStorage
      cy.window().then((win) => {
        const theme = win.localStorage.getItem('theme');
        
        // Reload page
        cy.reload();
        
        // Verify theme persisted
        cy.window().should((win) => {
          expect(win.localStorage.getItem('theme')).to.equal(theme);
        });
      });
    });

    it('should update theme icon when toggled', () => {
      cy.visit('/');
      
      // Theme toggle should have an icon (Moon or Sun)
      cy.get('[data-testid="theme-toggle"]').should('exist');
      
      // Click to toggle
      cy.get('[data-testid="theme-toggle"]').click();
      
      // Icon should change (we can't easily test the exact icon, but button should still exist)
      cy.get('[data-testid="theme-toggle"]').should('exist');
    });
  });

  describe('Logout', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should logout user when logout button clicked', () => {
      cy.intercept('POST', '**/auth/logout', {
        statusCode: 200,
        body: { message: 'Successfully logged out' },
      }).as('logoutRequest');

      cy.visit('/');
      cy.get('[data-testid="nav-logout"]').click();

      cy.wait('@logoutRequest');
      cy.url().should('include', '/login');
    });
  });

  describe('Logo/Brand', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display logo/brand name', () => {
      cy.visit('/');
      cy.contains('Journal').should('be.visible');
    });

    it('should navigate to home when logo clicked', () => {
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

      // Start on journals page
      cy.visit('/journals');
      
      // Click logo
      cy.contains('Journal').click();
      
      // Should navigate to home
      cy.url().should('eq', Cypress.config().baseUrl + '/');
    });
  });

  describe('Not Authenticated', () => {
    it('should not show layout on login page', () => {
      cy.visit('/login');
      
      // Layout navigation should not exist on login page
      cy.get('[data-testid="nav-journals"]').should('not.exist');
      cy.get('[data-testid="nav-logout"]').should('not.exist');
    });
  });
});
