describe('Base', () => {
  describe('Home', () => {
    it('should render login page title for unauthenticated users', () => {
      cy.visit('/');
      cy.get('[data-testid="login-title"]').should('contain.text', 'Journal');
    });
  });
});
