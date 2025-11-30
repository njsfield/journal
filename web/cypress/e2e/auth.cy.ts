describe('Authentication', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  describe('Sign In Flow', () => {
    it('should redirect unauthenticated users to login page', () => {
      cy.visit('/');
      cy.url().should('include', '/login');
      cy.contains('h1', 'Journal').should('be.visible');
      cy.contains('button', 'Sign in with Google').should('be.visible');
    });

    it('should log in user after successful OAuth callback', () => {
      const mockUser = {
        userId: 'test-user-123',
        email: 'test@example.com',
        name: 'Test User',
      };

      // Manually set up authenticated state (simulating successful OAuth callback)
      cy.login(mockUser);

      // Verify user is logged in and sees their information
      cy.url().should('not.include', '/login');
      cy.contains('h1', 'Welcome to Journal').should('be.visible');
      cy.contains('test@example.com').should('be.visible');
      cy.contains('Test User').should('be.visible');
      cy.contains('test-user-123').should('be.visible');
    });

    it('should display user details on home page after login', () => {
      const mockUser = {
        userId: 'test-user-456',
        email: 'another@example.com',
        name: 'Another User',
      };

      cy.login(mockUser);

      cy.contains('Email:').parent().should('contain', 'another@example.com');
      cy.contains('Name:').parent().should('contain', 'Another User');
      cy.contains('User ID:').parent().should('contain', 'test-user-456');
    });

    it('should persist authentication across page reloads', () => {
      cy.login();

      cy.contains('Welcome to Journal').should('be.visible');

      // Reload the page
      cy.reload();

      // Should still be logged in
      cy.url().should('not.include', '/login');
      cy.contains('Welcome to Journal').should('be.visible');
      cy.contains('test@example.com').should('be.visible');
    });
  });

  describe('Logout Flow', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should show logout button when authenticated', () => {
      cy.contains('button', 'Logout').should('be.visible');
    });

    it('should logout user and redirect to login page', () => {
      // Intercept the logout API call
      cy.intercept('POST', '**/auth/logout', {
        statusCode: 200,
        body: { message: 'Successfully logged out' },
      }).as('logoutRequest');

      cy.contains('button', 'Logout').click();

      // Verify logout API was called
      cy.wait('@logoutRequest').its('request.body').should('deep.equal', {
        userId: 'test-user-123',
      });

      // Verify redirect to login page
      cy.url().should('include', '/login');
      cy.contains('Sign in with Google').should('be.visible');
    });

    it('should clear localStorage on logout', () => {
      cy.contains('button', 'Logout').click();

      // Verify localStorage is cleared
      cy.window().then((win) => {
        expect(win.localStorage.getItem('user')).to.eql('null');
        expect(win.localStorage.getItem('accessToken')).to.eql('null');
        expect(win.localStorage.getItem('refreshToken')).to.eql('null');
      });
    });

    it('should not allow access to protected routes after logout', () => {
      // Intercept logout
      cy.intercept('POST', '**/auth/logout', {
        statusCode: 200,
        body: { message: 'Successfully logged out' },
      });

      cy.contains('button', 'Logout').click();
      cy.url().should('include', '/login');

      // Try to visit home page
      cy.visit('/');

      // Should redirect back to login
      cy.url().should('include', '/login');
    });
  });

  describe('Protected Routes', () => {
    it('should redirect to login when accessing protected route without auth', () => {
      cy.visit('/');
      cy.url().should('include', '/login');
    });

    it('should allow access to protected route when authenticated', () => {
      cy.login();
      cy.url().should('not.include', '/login');
      cy.contains('Welcome to Journal').should('be.visible');
    });
  });
});
