import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/transport.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

import { loadFromFile } from './contractParser.js';
import { compareVersions, generateReport, searchChanges, getContractVersions, getBreakingChanges } from './comparisonEngine.js';
import { getAffectedConsumers, calculateImpactSeverity, getImpactSummary, getConsumersByEndpointChange, generateImpactReport } from './impactService.js';
import {
  createConsumer,
  listConsumers,
  getConsumerById,
  deleteConsumer,
  mapConsumerToEndpoints
} from './consumerService.js';
import prisma from './prisma.js';
import { promises as fs } from 'fs';

const server = new Server(
  { name: 'api-sentinel-mcp', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'upload_api_specification',
        description: 'Upload and parse an OpenAPI specification file',
        inputSchema: {
          type: 'object',
          properties: {
            filePath: { type: 'string', description: 'Path to the OpenAPI spec file' },
            apiServiceId: { type: 'string', description: 'ID of the API service' },
            name: { type: 'string', description: 'Name for the contract' }
          },
          required: ['filePath', 'apiServiceId', 'name']
        }
      },
      {
        name: 'compare_api_versions',
        description: 'Compare two contract versions and detect breaking changes',
        inputSchema: {
          type: 'object',
          properties: {
            contractId: { type: 'string', description: 'Contract ID' },
            fromVersion: { type: 'string', description: 'From version number' },
            toVersion: { type: 'string', description: 'To version number' }
          },
          required: ['contractId', 'fromVersion', 'toVersion']
        }
      },
      {
        name: 'get_affected_consumers',
        description: 'Find consumers affected by breaking changes',
        inputSchema: {
          type: 'object',
          properties: {
            contractVersionId: { type: 'string', description: 'Contract version ID' }
          },
          required: ['contractVersionId']
        }
      },
      {
        name: 'get_endpoint_health',
        description: 'Retrieve health status for an API endpoint',
        inputSchema: {
          type: 'object',
          properties: {
            apiServiceId: { type: 'string', description: 'API Service ID' }
          },
          required: ['apiServiceId']
        }
      },
      {
        name: 'get_recent_incidents',
        description: 'List recent incidents',
        inputSchema: { type: 'object' }
      },
      {
        name: 'register_consumer',
        description: 'Register a new consumer',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' }
          },
          required: ['projectId', 'name']
        }
      },
      {
        name: 'list_consumers',
        description: 'List all consumers',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string' }
          }
        }
      },
      {
        name: 'get_consumer_details',
        description: 'Get detailed information about a consumer',
        inputSchema: {
          type: 'object',
          properties: {
            consumerId: { type: 'string', description: 'Consumer ID' }
          },
          required: ['consumerId']
        }
      },
      {
        name: 'delete_consumer',
        description: 'Delete a consumer',
        inputSchema: {
          type: 'object',
          properties: {
            consumerId: { type: 'string' }
          },
          required: ['consumerId']
        }
      },
      {
        name: 'generate_impact_report',
        description: 'Generate impact assessment report for contract changes',
        inputSchema: {
          type: 'object',
          properties: {
            contractVersionId: { type: 'string', description: 'Contract version ID to assess impact' }
          },
          required: ['contractVersionId']
        }
      },
      {
        name: 'search_changes',
        description: 'Search for breaking changes by type, path, or method',
        inputSchema: {
          type: 'object',
          properties: {
            contractId: { type: 'string', description: 'Contract ID' },
            changeType: { type: 'string', description: 'Filter by change type' },
            path: { type: 'string', description: 'Filter by endpoint path (partial match)' },
            method: { type: 'string', description: 'Filter by HTTP method' },
            limit: { type: 'number', description: 'Max results', default: 50 }
          },
          required: ['contractId']
        }
      },
      {
        name: 'get_contract_versions',
        description: 'List all versions for a contract',
        inputSchema: {
          type: 'object',
          properties: {
            contractId: { type: 'string', description: 'Contract ID' }
          },
          required: ['contractId']
        }
      },
      {
        name: 'get_breaking_changes',
        description: 'List all breaking changes for a contract',
        inputSchema: {
          type: 'object',
          properties: {
            contractId: { type: 'string', description: 'Contract ID' },
            severity: { type: 'string', description: 'Filter by severity' },
            limit: { type: 'number', description: 'Max results', default: 50 }
          },
          required: ['contractId']
        }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'upload_api_specification': {
      const { filePath, apiServiceId, name: contractName } = args;
      try {
        if (!filePath || !apiServiceId || !contractName) {
          return { content: [{ type: 'text', text: JSON.stringify({ error: 'Missing required parameters: filePath, apiServiceId, name' }, null, 2) }] };
        }
        const apiSpec = await loadFromFile(filePath);
        const result = await prisma.apiContract.create({
          data: {
            apiServiceId,
            name: contractName,
            format: 'OPENAPI',
            versions: { create: { version: apiSpec.info.version, definition: apiSpec, isCurrent: true } }
          },
          include: { versions: true }
        });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'compare_api_versions': {
      const { contractId, fromVersion, toVersion } = args;
      try {
        const result = await compareVersions(contractId, fromVersion, toVersion);
        if (!result) {
          return { content: [{ type: 'text', text: JSON.stringify({ error: 'Version not found' }, null, 2) }] };
        }
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'get_affected_consumers': {
      const { contractVersionId } = args;
      try {
        const result = await getAffectedConsumers(contractVersionId, null);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'get_endpoint_health': {
      const { apiServiceId } = args;
      try {
        const checks = await prisma.apiCheck.findMany({
          where: { apiServiceId, status: 'FAILURE' },
          orderBy: { checkedAt: 'desc' },
          take: 10
        });
        return { content: [{ type: 'text', text: JSON.stringify(checks, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'get_recent_incidents': {
      try {
        const incidents = await prisma.incident.findMany({
          where: { status: 'OPEN' },
          orderBy: { detectedAt: 'desc' },
          take: 10,
          include: { apiService: true }
        });
        return { content: [{ type: 'text', text: JSON.stringify(incidents, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'register_consumer': {
      const { projectId, name, description } = args;
      try {
        const result = await createConsumer({ projectId, name, description });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'list_consumers': {
      const { projectId } = args;
      try {
        const result = await listConsumers(projectId);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'get_consumer_details': {
      const { consumerId } = args;
      try {
        const result = await getConsumerById(consumerId);
        if (!result) {
          return { content: [{ type: 'text', text: JSON.stringify({ error: 'Consumer not found' }, null, 2) }] };
        }
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'delete_consumer': {
      const { consumerId } = args;
      try {
        const result = await deleteConsumer(consumerId);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'generate_impact_report': {
      const { contractVersionId } = args;
      try {
        const result = await generateImpactReport(contractVersionId);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'search_changes': {
      const { contractId, changeType, path, method, limit = 50 } = args;
      try {
        const result = await searchChanges({ contractId, changeType, path, method, limit });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'get_contract_versions': {
      const { contractId } = args;
      try {
        const result = await getContractVersions(contractId);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    case 'get_breaking_changes': {
      const { contractId, severity, limit = 50 } = args;
      try {
        const result = await getBreakingChanges(contractId, { severity, limit });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      } catch (e) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: e.message }, null, 2) }] };
      }
    }

    default:
      return { content: [{ type: 'text', text: JSON.stringify({ error: 'Unknown tool: ' + name }, null, 2) }] };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('API Sentinel MCP Server running...');
}

main().catch((error) => {
  console.error('MCP Server error:', error);
  process.exit(1);
});

export { server };