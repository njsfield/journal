describe('Base', () => {
  describe('Home', () => {
    it('should render h1', () => {
      cy.visit('/');
      cy.get('h1').should('contain.text', 'Welcome to the Web App');
    });
  });
});
