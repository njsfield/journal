/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      login(
        user?: {
          userId: string;
          email: string;
          name?: string;
        },
        accessToken?: string,
        refreshToken?: string
      ): Chainable<void>;
    }
  }
}

Cypress.Commands.add(
  'login',
  (
    user = {
      userId: 'test-user-123',
      email: 'test@example.com',
      name: 'Test User',
    },
    accessToken = 'mock-access-token',
    refreshToken = 'mock-refresh-token'
  ) => {
    // First, visit any page to establish the domain
    cy.visit('/', {
      onBeforeLoad(win) {
        // Clear existing auth data
        win.localStorage.setItem('user', JSON.stringify(user));
        win.localStorage.setItem('accessToken', JSON.stringify(accessToken));
        win.localStorage.setItem('refreshToken', JSON.stringify(refreshToken));
      },
    });
  }
);

export {};
