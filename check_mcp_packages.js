const packages = [
  "@modelcontextprotocol/server-memory",
  "@modelcontextprotocol/server-filesystem",
  "@modelcontextprotocol/server-puppeteer",
  "@modelcontextprotocol/server-github",
  "@modelcontextprotocol/server-everything",
  "@modelcontextprotocol/server-postgres",
  "mcp-server-kubernetes",
  "@heroku/mcp-server",
  "@mapbox/mcp-server",
  "mcp-local-rag",
  "figma-console-mcp",
  "@modelcontextprotocol/server-sequential-thinking",
  "@barry.wu0329/mcp-office-parser",
  "videodownloader-transcript",
  "mcp-image",
  "@botrun/mcp-audio-to-text",
  "@j0kz/smart-reviewer-mcp",
  "terminator-mcp-agent",
  "jason-mcp-frontend-gateway",
  "chrome-tools-mcp-backend",
  "mcp-awesome-design",
  "@wonderwhy-er/desktop-commander",
  "mcp-3d-printer-server",
  "srikanth-mcp-portfolio-server",
  "converse-mcp-server",
  "gogcli-mcp-slides",
  "lazymac-mcp-font-metadata",
  "@kajidog/mcp-tts-voicevox",
  "@mnemom/agent-alignment-protocol",
  "short-video-agent-kit",
  "decocms",
  "mcp-google",
  "mcp-google-drive",
  "@cristianoaredes/mcp-mobile-server",
  "mcp-proxy",
  "mcp-mobile-interaction",
  "agent-device",
  "@cspell/cspell-worker",
  "coderabbitai-mcp",
  "@mcp-b/transports",
  "android-vitals-mcp",
  "mcp-java-backend-suite",
  "ohm-mcp",
  "mcp-angular",
  "mcp-nodejs",
  "mcp-express",
  "@modelcontextprotocol/server-sqlite",
  "mcp-ionic",
  "@modelcontextprotocol/server-git",
  "mcp-aws",
  "mcp-docker",
  "mcp-linux",
  "mcp-chrome",
  "mcp-maths",
  "mcp-science",
  "mcp-social-problems",
  "mcp-errors",
  "mcp-testing",
  "mcp-flow-chart",
  "mcp-handwritten",
  "mcp-issues",
  "mcp-qr-code",
  "mcp-amd-ryzen",
  "mcp-intel",
  "mcp-nvidia",
  "mcp-scanner",
  "mcp-handwritten-extractor",
  "mcp-storage",
  "mcp-npu",
  "mcp-tpu",
  "mcp-linkedin"
];

async function checkPackages() {
  const results = { available: [], missing: [], errors: [] };
  
  const checks = packages.map(async (pkg) => {
    try {
      const res = await fetch(`https://registry.npmjs.org/${pkg}`);
      if (res.status === 200) {
        results.available.push(pkg);
      } else if (res.status === 404) {
        results.missing.push(pkg);
      } else {
        results.errors.push(`${pkg} (Status: ${res.status})`);
      }
    } catch (e) {
      results.errors.push(`${pkg} (${e.message})`);
    }
  });

  await Promise.all(checks);
  
  console.log("=== AVAILABLE PACKAGES ===");
  results.available.sort().forEach(p => console.log(`[YES] ${p}`));
  
  console.log("\n=== MISSING/INVALID PACKAGES ===");
  results.missing.sort().forEach(p => console.log(`[NO] ${p}`));
  
  if (results.errors.length > 0) {
    console.log("\n=== ERRORS ===");
    results.errors.sort().forEach(p => console.log(`[ERR] ${p}`));
  }
}

checkPackages();
