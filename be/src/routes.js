function registerRoutes(app, { identityController }) {
      app.post("/auth/login", (request, response) => {
    identityController.login(request, response);
  });
}
export { registerRoutes };