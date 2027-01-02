import { McpStrategy, StreamableHttpTransport } from '@rekog/mcp-nest';

export const mcpTransport = new StreamableHttpTransport({
  statefulMode: false,
  enableJsonResponse: true,
  // We mount the controller manually in McpEndpointController so McpGuard
  // and @SkipAuthCheck() apply cleanly alongside the global JwtAuthGuard.
  mount: false,
});

export const MCP_SERVER_INSTRUCTIONS = [
  'Admin MCP server for birajbuddhacharya.com.np.',
  '',
  'Private share links:',
  '- Set blog status to PRIVATE_SHARED to hide a post from public listings and generate a shareToken.',
  '- Exact private share URL format: <FRONTEND_URL>/share/<shareToken> (live: https://www.birajbuddhacharya.com.np/share/<shareToken>).',
  '- blogs_create, blogs_update, blogs_get, and blogs_list return shareUrl when status is PRIVATE_SHARED and shareToken is set.',
  '',
  'Built-in markdown components for blog/project content (use proactively when helpful even if unspecified):',
  '- ```metrics or ```stats: KPI card strip, one item per line as `Value | Label` (also supports ` : `, ` -> `, ` — `, ` - `, JSON array, or blank-line stanzas).',
  '- ```mermaid: themed interactive diagrams with hover tooltips and click-to-zoom (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta`, `pie`, `quadrantChart`, `gantt`, `mindmap`, `gitGraph`). Keep xychart-beta category labels concise.',
  '- ```katex or ```math: display math blocks; inline `$...$` and display `$$...$$` are also supported.',
  '- Standard GFM tables (horizontally scrollable), blockquotes, headings (auto-TOC via slug), zoomable images, and syntax-highlighted code blocks.',
].join('\n');

export const mcpStrategy = new McpStrategy({
  name: 'portfolio-admin-mcp',
  version: '1.0.0',
  description:
    'Admin MCP server for managing portfolio projects, blogs, profile, resume, tags, gallery, inbox, and analytics.',
  instructions: MCP_SERVER_INSTRUCTIONS,
  transports: [mcpTransport],
  allowUnauthenticatedAccess: true,
});
