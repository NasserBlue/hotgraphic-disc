/**
 * HotGraphic DISC — Remote Streamable-HTTP MCP Server (JSON-RPC 2.0)
 * Exposes GET /mcp (manifest) and POST /mcp (initialize, tools/list, tools/call, ping).
 * Paid tools forward incoming x402 PAYMENT-SIGNATURE / X-PAYMENT headers to local /paid/* routes.
 */

export function registerDiscMcpRoutes(app, {
  getBaseUrl,
  port,
  baseNetwork,
  basePayTo,
  solanaNetwork,
  solanaPayTo,
  facilitatorUrl = "https://facilitator.payai.network",
  trackAgentDiscovery,
  getPublicQuestions,
  getNasserSampleSummary
}) {
  const SERVER_INFO = {
    name: "hotgraphic-disc-mcp",
    version: "1.1.0",
    title: "HotGraphic Executive DISC Behavioral & Team MCP Server"
  };

  const dualAccepts = (price) => [
    { chain: "Base Mainnet", network: baseNetwork, asset: "USDC", price, payTo: basePayTo },
    { chain: "Solana Mainnet", network: solanaNetwork, asset: "USDC", price, payTo: solanaPayTo }
  ];

  const TOOLS = [
    {
      name: "disc_score",
      description: "Deterministic <15ms psychometric DISC scoring from 24 forced-choice answers or direct scores. Returns Adapted & Natural graphs (1-99), burnout stretch shifts, 8-Zone wheel coordinates, 12 behavioral tendencies & optional SVG ($0.05 USDC via Dual-Chain Base & Solana x402).",
      x402: { price: "$0.05", asset: "USDC", facilitator: facilitatorUrl, accepts: dualAccepts("$0.05"), endpoint: "/paid/disc-score" },
      inputSchema: {
        type: "object",
        properties: {
          full_name: { type: "string" },
          language: { type: "string", enum: ["en", "ar"], default: "en" },
          focus: { type: "string", enum: ["work", "social", "family"], default: "work" },
          include_svg: { type: "boolean", default: false },
          directScores: {
            type: "object",
            properties: {
              adapted: { type: "object", required: ["D", "I", "S", "C"], properties: { D: { type: "integer" }, I: { type: "integer" }, S: { type: "integer" }, C: { type: "integer" } } },
              natural: { type: "object", required: ["D", "I", "S", "C"], properties: { D: { type: "integer" }, I: { type: "integer" }, S: { type: "integer" }, C: { type: "integer" } } }
            }
          },
          answers: {
            type: "array",
            items: {
              type: "object",
              required: ["id", "most", "least"],
              properties: { id: { type: "integer" }, most: { type: "string" }, least: { type: "string" } }
            }
          }
        }
      }
    },
    {
      name: "disc_team_matrix",
      description: "Deterministic <25ms HR/Team Behavioral Balance Engine for 2-15 members. Returns D/I/S/C quadrant coverage, missing-quadrant blind-spot alerts, Pace vs. Priority balance, diversity score & full pairwise tension matrix ($0.25 USDC via Dual-Chain Base & Solana x402).",
      x402: { price: "$0.25", asset: "USDC", facilitator: facilitatorUrl, accepts: dualAccepts("$0.25"), endpoint: "/paid/disc-team-matrix" },
      inputSchema: {
        type: "object",
        required: ["members"],
        properties: {
          team_name: { type: "string" },
          language: { type: "string", enum: ["en", "ar"], default: "en" },
          members: {
            type: "array",
            minItems: 2,
            maxItems: 15,
            items: {
              type: "object",
              required: ["name"],
              properties: {
                name: { type: "string" },
                role: { type: "string" },
                style: { type: "string", enum: ["D", "Di", "Dc", "I", "Id", "Is", "S", "Si", "Sc", "C", "Cd", "Cs"] },
                scores: { type: "object", properties: { D: { type: "integer" }, I: { type: "integer" }, S: { type: "integer" }, C: { type: "integer" } } }
              }
            }
          }
        }
      }
    },
    {
      name: "disc_full_profile",
      description: "Generate the complete Executive Dual-Graph DISC Behavioral Profile with 12 tendencies, 6-level Word Sketch, 4-Arena Adaptability Playbook, productivity plan & SVGs ($0.50 USDC via Dual-Chain Base & Solana x402).",
      x402: { price: "$0.50", asset: "USDC", facilitator: facilitatorUrl, accepts: dualAccepts("$0.50"), endpoint: "/paid/disc-profile" },
      inputSchema: {
        type: "object",
        required: ["full_name"],
        properties: {
          full_name: { type: "string" },
          gender: { type: "string", enum: ["male", "female"], default: "male" },
          focus: { type: "string", enum: ["work", "social", "family"], default: "work" },
          language: { type: "string", enum: ["en", "ar"], default: "en" },
          directScores: { type: "object" },
          answers: { type: "array" }
        }
      }
    },
    {
      name: "disc_pair_match",
      description: "Generate a Two-Person Manager/Employee, Coworker, Partner, Sales, or Family DISC Compatibility Guide with Pace & Priority tension playbook ($0.50 USDC via Dual-Chain Base & Solana x402).",
      x402: { price: "$0.50", asset: "USDC", facilitator: facilitatorUrl, accepts: dualAccepts("$0.50"), endpoint: "/paid/disc-match" },
      inputSchema: {
        type: "object",
        required: ["relationship_type", "person_a", "person_b"],
        properties: {
          language: { type: "string", enum: ["en", "ar"], default: "en" },
          relationship_type: { type: "string", enum: ["manager_employee", "coworkers", "partners", "sales_client", "couple_family"] },
          person_a: { type: "object", required: ["full_name", "style"], properties: { full_name: { type: "string" }, style: { type: "string" }, gender: { type: "string" } } },
          person_b: { type: "object", required: ["full_name", "style"], properties: { full_name: { type: "string" }, style: { type: "string" }, gender: { type: "string" } } }
        }
      }
    },
    {
      name: "disc_questions_and_pricing",
      description: "FREE discovery tool: returns the 24 DISC forced-choice questions (in EN or AR), live Dual-Chain Base & Solana USDC x402 pricing, and Nasser Al-Jubaili's real sample report summary.",
      x402: { price: "$0.00", free: true },
      inputSchema: {
        type: "object",
        properties: {
          language: { type: "string", enum: ["en", "ar"], default: "en" },
          include_questions: { type: "boolean", default: false }
        }
      }
    }
  ];

  const TOOL_TO_ROUTE = new Map([
    ["disc_score", "/paid/disc-score"],
    ["disc_team_matrix", "/paid/disc-team-matrix"],
    ["disc_full_profile", "/paid/disc-profile"],
    ["disc_pair_match", "/paid/disc-match"]
  ]);

  app.get("/mcp", (req, res) => {
    const baseUrl = getBaseUrl(req);
    trackAgentDiscovery?.(req, { endpoint: "/mcp", status: 200 });
    res.setHeader("Cache-Control", "no-cache, must-revalidate");
    res.json({
      protocol: "mcp",
      protocolVersion: "2025-03-26",
      transport: "streamable-http",
      endpoint: `${baseUrl}/mcp`,
      serverInfo: SERVER_INFO,
      payment: {
        protocol: "x402",
        mode: "dual-chain",
        asset: "USDC",
        facilitator: facilitatorUrl,
        accepts: [
          { chain: "Base Mainnet", network: baseNetwork, payTo: basePayTo },
          { chain: "Solana Mainnet", network: solanaNetwork, payTo: solanaPayTo }
        ],
        headers: ["PAYMENT-SIGNATURE", "X-PAYMENT"]
      },
      discovery: {
        openapi: `${baseUrl}/openapi.json`,
        x402: `${baseUrl}/.well-known/x402`,
        agentCard: `${baseUrl}/.well-known/agent.json`,
        llmsTxt: `${baseUrl}/llms.txt`,
        openSkillsRepo: "https://github.com/NasserBlue/hotgraphic-agent-skills"
      },
      tools: TOOLS
    });
  });

  app.post("/mcp", async (req, res) => {
    const baseUrl = getBaseUrl(req);
    const body = req.body || {};
    const id = body.id ?? null;
    const method = String(body.method || "");
    const params = body.params || {};

    trackAgentDiscovery?.(req, { endpoint: `/mcp:${method || "unknown"}`, status: 200 });

    if (body.jsonrpc !== "2.0" || !method) {
      return res.status(400).json({
        jsonrpc: "2.0",
        id,
        error: { code: -32600, message: "Invalid JSON-RPC 2.0 request." }
      });
    }

    if (method === "notifications/initialized") return res.status(204).end();
    if (method === "ping") return res.json({ jsonrpc: "2.0", id, result: {} });

    if (method === "initialize") {
      return res.json({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params.protocolVersion || "2025-03-26",
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions: `HotGraphic Executive DISC MCP Server. Call 'disc_questions_and_pricing' free, or invoke paid tools with a Dual-Chain Base (${baseNetwork}) or Solana (${solanaNetwork}) USDC x402 PAYMENT-SIGNATURE header (or call ${baseUrl}/paid/* via @x402/fetch with @x402/evm or @x402/svm).`
        }
      });
    }

    if (method === "tools/list") {
      return res.json({
        jsonrpc: "2.0",
        id,
        result: {
          tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema }))
        }
      });
    }

    if (method === "tools/call") {
      const toolName = String(params.name || "");
      const args = params.arguments || {};

      if (toolName === "disc_questions_and_pricing") {
        const lang = args.language === "ar" ? "ar" : "en";
        const payload = {
          baseUrl,
          x402Mode: "dual-chain",
          facilitator: facilitatorUrl,
          networks: [
            { chain: "Base Mainnet", network: baseNetwork, asset: "USDC", payTo: basePayTo },
            { chain: "Solana Mainnet", network: solanaNetwork, asset: "USDC", payTo: solanaPayTo }
          ],
          tools: TOOLS,
          sample: await getNasserSampleSummary(lang)
        };
        if (args.include_questions) payload.questions = getPublicQuestions(lang);
        return res.json({
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }], isError: false }
        });
      }

      const route = TOOL_TO_ROUTE.get(toolName) || null;
      if (!route) {
        return res.json({ jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool: ${toolName}` } });
      }

      try {
        const forwardHeaders = { "Content-Type": "application/json" };
        const sig = req.headers["payment-signature"] || args._paymentSignature;
        const xpay = req.headers["x-payment"] || args._xPayment;
        if (sig) forwardHeaders["PAYMENT-SIGNATURE"] = String(sig);
        if (xpay) forwardHeaders["X-PAYMENT"] = String(xpay);

        const cleanArgs = { ...args };
        delete cleanArgs._paymentSignature;
        delete cleanArgs._xPayment;

        const internalRes = await fetch(`http://127.0.0.1:${port}${route}`, {
          method: "POST",
          headers: forwardHeaders,
          body: JSON.stringify(cleanArgs)
        });

        const payReqHdr = internalRes.headers.get("payment-required") || internalRes.headers.get("x-payment-required");
        const payResHdr = internalRes.headers.get("payment-response");
        if (payReqHdr) res.setHeader("PAYMENT-REQUIRED", payReqHdr);
        if (payResHdr) res.setHeader("PAYMENT-RESPONSE", payResHdr);

        const text = await internalRes.text();
        if (internalRes.status === 402) {
          return res.status(402).json({
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{
                type: "text",
                text: JSON.stringify({
                  paymentRequired: true,
                  status: 402,
                  directEndpoint: `${baseUrl}${route}`,
                  mode: "dual-chain",
                  asset: "USDC",
                  facilitator: facilitatorUrl,
                  accepts: [
                    { chain: "Base Mainnet", network: baseNetwork, payTo: basePayTo },
                    { chain: "Solana Mainnet", network: solanaNetwork, payTo: solanaPayTo }
                  ],
                  howToPay: "Attach a Base Mainnet (eip155:8453) or Solana Mainnet USDC x402 PAYMENT-SIGNATURE header to POST /mcp, or call directEndpoint using @x402/fetch with @x402/evm or @x402/svm.",
                  paymentRequiredHeader: payReqHdr || null
                }, null, 2)
              }]
            }
          });
        }

        return res.json({
          jsonrpc: "2.0",
          id,
          result: { isError: !internalRes.ok, content: [{ type: "text", text }] }
        });
      } catch {
        return res.json({
          jsonrpc: "2.0",
          id,
          result: { isError: true, content: [{ type: "text", text: JSON.stringify({ error: "Upstream tool execution failed" }) }] }
        });
      }
    }

    return res.status(400).json({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
  });
}
