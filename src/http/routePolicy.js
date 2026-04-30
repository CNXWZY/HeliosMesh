export const routePolicy = new Map([
  ["/health", { methods: ["GET"], access: "public" }],
  ["/sub", { methods: ["POST"], access: "public" }],

  ["/panel", { methods: ["GET"], access: "admin" }],
  ["/api/config", { methods: ["GET", "POST"], access: "admin" }],
  ["/api/preferred-ips", { methods: ["GET", "POST", "PUT", "DELETE"], access: "admin" }],

  ["/api/candidates/validate", { methods: ["POST"], access: "admin" }],
  ["/api/policy/select", { methods: ["POST"], access: "admin" }],
  ["/api/fallback/plan", { methods: ["POST"], access: "admin" }],
]);
