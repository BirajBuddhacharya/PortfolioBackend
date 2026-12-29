import { McpStrategy, StreamableHttpTransport } from '@rekog/mcp-nest';

export const mcpTransport = new StreamableHttpTransport({
  statefulMode: false,
  enableJsonResponse: true,
  // We mount the controller manually in McpEndpointController so McpGuard
  // and @SkipAuthCheck() apply cleanly alongside the global JwtAuthGuard.
  mount: false,
});

export const mcpStrategy = new McpStrategy({
  name: 'portfolio-admin-mcp',
  version: '1.0.0',
  description:
    'Admin MCP server for managing portfolio projects, blogs, profile, resume, tags, gallery, inbox, and analytics.',
  transports: [mcpTransport],
  allowUnauthenticatedAccess: true,
});
