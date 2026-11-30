# MCP (Model Context Protocol) Implementation Guide

## 📋 Overview

API Sentinel's MCP server exposes backend capabilities to AI assistants for:
- Contract validation
- Breaking-change detection  
- Service health diagnostics
- Impact assessment
- Consumer management

---

## ✅ Completed Work

| M# | Milestone | Status | Files |
|----|-----------|--------|-------|
| 1 | OpenAPI Research | ✅ DONE | docs/samples/api-spec-v1.yaml, api-spec-v2.yaml |
| 2 | Project Setup | ✅ DONE | mcp-server/tools/contractParser.js |
| 3 | DB Schema | ✅ DONE | prisma/schema.prisma, prisma.config.ts |
| 4 | Spec Upload | ✅ DONE | mcp-server/tools/mcp_server.js (upload_api_specification) |
| 5 | Version Mgmt | ✅ DONE | (via upload + Prisma) |
| 6 | Comparison Engine | ✅ DONE | mcp-server/tools/comparisonEngine.js |
| 7 | Breaking Change Detection Enhancement | ✅ DONE | comparisonEngine.js |
| 8 | Consumer Management | ✅ DONE | mcp-server/tools/consumerService.js |
| 9 | Dependency Impact Detection | ✅ DONE | mcp-server/tools/impactService.js |
| 10 | Impact Assessment & Reporting | ✅ DONE | impactService.js, mcp_server.js |
| 11 | MCP Server Setup & Architecture | ✅ DONE | mcp_server.js |
| 12 | MCP Diagnostic Tools PART 1 | ✅ DONE | mcp_server.js |
| 13 | MCP Diagnostic Tools PART 2 | ✅ DONE | comparisonEngine.js, mcp_server.js |
| 14 | Frontend Integration | ✅ DONE | mcp-server/tools/frontendIntegration.js |

---

## 📁 File Documentation

### `prisma/schema.prisma`
**What:** Database models for contracts, versions, breaking changes, consumers  
**Key Models:**
- `Project` → owns `ApiService`, `Consumer`
- `ApiService` → has `ApiContract`, `Endpoint`, `Incident`
- `ApiContract` → has many `ContractVersion`
- `ContractVersion` → stores OpenAPI spec as JSON, links to `BreakingChange`
- `BreakingChange` → `fromVersionId`, `toVersionId`, `changeType`, `severity`, `description`
- `Consumer` → uses `Dependency`, depends on `ApiService`

### `prisma.config.ts`
**What:** Prisma 7+ config file  
**Why:** Moved `url = env("DATABASE_URL")` here for Prisma 7 compatibility

### `mcp-server/tools/prisma.js`
**What:** Shared Prisma client for MCP tools  
**Code:**
```js
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export default prisma;
```

### `mcp-server/tools/contractParser.js`
**What:** OpenAPI spec parser (JSON & YAML)  
**Key Functions:**
- `loadFromFile(filePath)` — Parse spec from file path
- `loadFromObject(obj)` — Parse in-memory object
- `parseSpecification(fileOrObj, isPath)` — Core logic using swagger-parser + js-yaml

### `mcp-server/tools/comparisonEngine.js`
**What:** Detects breaking changes between versions  
**Detected Changes:**

| Type | Example |
|------|---------|
| `ENDPOINT_REMOVED` | `/users` path missing |
| `METHOD_REMOVED` | POST `/users` removed |
| `RESPONSE_FIELD_REMOVED` | `phoneNumber` field gone |
| `RESPONSE_SCHEMA_TYPE_CHANGED` | `age: integer → string` |
| `NEW_REQUIRED_FIELD` | `required: ["email"]` added |
| `PARAM_REMOVED` | Query param `filter` removed |
| `PARAM_TYPE_CHANGED` | `limit: integer → string` |
| `REQUIRED_PARAM_ADDED` | New required query param `id` |

**Key Functions:**
- `compareVersions(contractId, fromVersion, toVersion)` — Main comparison entry
- `analyzeChanges(fromSpec, toSpec)` — Compare full specs
- `extractEndpoints(spec)` — Get all HTTP methods per path
- `compareSchemas(from, to)` — Response schema diffing
- `compareParameters(fromParams, toParams)` — Parameter diffing
- `searchChanges(contractId, filters)` — Search changes database
- `getContractVersions(contractId)` — List contract versions
- `getBreakingChanges(contractId, options)` — List all breaking changes

### `mcp-server/tools/impactService.js`
**What:** Maps changes to affected consumers  
**Key Functions:**
- `getAffectedConsumers(contractVersionId)` — Find consumers using changed endpoints
- `calculateImpactSeverity(consumerId, changeType)` — HIGH/MEDIUM based on change
- `getImpactSummary(contractVersionId)` — Summary of changes by severity
- `generateImpactReport(contractVersionId)` — Full report with recommendations

### `mcp-server/tools/consumerService.js`
**What:** Consumer CRUD operations  
**Key Functions:**
- `createConsumer({ projectId, name, description })`
- `listConsumers(projectId)`
- `getConsumerById(id)`
- `deleteConsumer(id)`
- `mapConsumerToEndpoints(consumerId, apiServiceId, endpointIds)`

### `mcp-server/tools/mcp_server.js`
**What:** MCP server entry point  
**Available Tools:**

| Tool | Parameters | Returns |
|------|------------|---------|
| `upload_api_specification` | `filePath`, `apiServiceId`, `name` | Contract with versions |
| `compare_api_versions` | `contractId`, `fromVersion`, `toVersion` | `{changes: [...]}` |
| `get_affected_consumers` | `contractVersionId` | Affected consumers list |
| `get_endpoint_health` | `apiServiceId` | Recent failures |
| `get_recent_incidents` | none | Open incidents |
| `register_consumer` | `projectId`, `name`, `description` | New consumer |
| `list_consumers` | `projectId` | Consumers array |
| `get_consumer_details` | `consumerId` | Consumer details |
| `delete_consumer` | `consumerId` | Deleted consumer |
| `generate_impact_report` | `contractVersionId` | Impact report |
| `search_changes` | `contractId`, `changeType`, `path`, `method` | Filtered changes |
| `get_contract_versions` | `contractId` | Version list |
| `get_breaking_changes` | `contractId`, `severity` | Change list |

### `mcp-server/tools/frontendIntegration.js`
**What:** Bridge between MCP tools and React frontend  
**Exports:**
- `APISentinelClient` — Client class for making tool calls
- `DashboardService` — Aggregates data for dashboard views
- `useAPISentinel()` — React hook

### `docs/samples/api-spec-v1.yaml` & `api-spec-v2.yaml`
**What:** Sample specs for testing  
**Breaking Change:** `age` field: `integer` → `string`

---

## 📦 Dependencies

```json
{
  "@modelcontextprotocol/sdk": "^0.4.0",
  "@apidevtools/swagger-parser": "^13.1.0", 
  "js-yaml": "^5.5.0",
  "@prisma/client": "^6.19.3"
}
```

---

## 🔧 How to Run

```bash
cd mcp-server
npm install
npm start  # Runs mcp_server.js via StdioServerTransport
```

---

## 🧪 Testing MCP Tools

### Start MCP Server
```bash
cd mcp-server
npm start
```

### Test with Claude/MCP Client
```
# Upload a spec
upload_api_specification(filePath="./docs/samples/api-spec-v1.yaml", apiServiceId="your-service-id", name="User API v1")

# Compare versions
compare_api_versions(contractId="contract-id", fromVersion="v1", toVersion="v2")

# Get impact report
generate_impact_report(contractVersionId="version-id")

# Search changes
search_changes(contractId="contract-id", changeType="RESPONSE_SCHEMA_TYPE_CHANGED")
```

---

## 🤔 Key Design Decisions

1. **MCP-first architecture** — Tools stored in `mcp-server/tools/`
2. **Prisma shared client** — Single `prisma.js` for consistency
3. **Breaking-change detection** — Based on OpenAPI 3 compatibility rules
4. **Severity mapping** — Type/field removals = HIGH, param changes = MEDIUM
5. **Parameter-aware diff** — Compares both response schemas AND parameters
6. **Structured JSON responses** — All tools return parsable JSON