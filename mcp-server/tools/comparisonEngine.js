/**
 * API Specification Comparison Engine
 * Detects breaking changes between OpenAPI contract versions
 */

import prisma from './prisma.js';

/**
 * Compare two contract versions and return breaking changes
 * @param {string} contractId - Contract ID
 * @param {string} fromVersion - From version number
 * @param {string} toVersion - To version number
 * @returns {Object|null}
 */
async function compareVersions(contractId, fromVersion, toVersion) {
  const [from, to] = await Promise.all([
    prisma.contractVersion.findUnique({
      where: { contractId_version: { contractId, version: toVersion } },
      select: { definition: true, version: true }
    }),
    prisma.contractVersion.findUnique({
      where: { contractId_version: { contractId, version: fromVersion } },
      select: { definition: true, version: true }
    })
  ]);

  if (!from || !to) return null;

  const changes = analyzeChanges(from.definition, to.definition);
  return { fromVersion: from.version, toVersion: to.version, changes };
}

/**
 * Analyze changes between two OpenAPI specs
 */
function analyzeChanges(fromSpec, toSpec) {
  const changes = [];

  const fromPaths = extractEndpoints(fromSpec);
  const toPaths = extractEndpoints(toSpec);

  for (const [path, toMethod] of Object.entries(toPaths)) {
    const fromMethod = fromPaths[path];
    if (!fromMethod) {
      changes.push({ type: 'ENDPOINT_REMOVED', path, method: null });
      continue;
    }
    for (const [method, toOperation] of Object.entries(toMethod)) {
      if (!fromMethod[method]) {
        changes.push({ type: 'METHOD_REMOVED', path, method });
        continue;
      }
      const fromOperation = fromMethod[method];

      // Compare response schema
      if (fromOperation.responses?.['200']?.content?.['application/json']?.schema) {
        const fromResp = fromOperation.responses['200'].content['application/json'].schema;
        const toResp = toOperation.responses?.['200']?.content?.['application/json']?.schema;
        if (toResp) {
          const schemaChanges = compareSchemas(fromResp, toResp);
          if (schemaChanges.length) {
            changes.push(...schemaChanges.map(c => ({ ...c, path, method })));
          }
        }
      }

      // Compare parameters
      const paramChanges = compareParameters(
        fromOperation.parameters,
        toOperation.parameters
      );
      if (paramChanges.length) {
        changes.push(...paramChanges.map(c => ({ ...c, path, method })));
      }
    }
  }
  return changes;
}

/**
 * Extract endpoints from OpenAPI spec
 */
function extractEndpoints(spec) {
  const endpoints = {};
  for (const [path, methods] of Object.entries(spec.paths || {})) {
    endpoints[path] = {};
    for (const method of Object.keys(methods)) {
      if (['get','post','put','patch','delete','head','options'].includes(method.toLowerCase())) {
        endpoints[path][method.toLowerCase()] = methods[method];
      }
    }
  }
  return endpoints;
}

/**
 * Compare response/request schemas
 */
function compareSchemas(from, to) {
  const changes = [];
  if (!from?.properties || !to?.properties) return changes;
  const fromProps = from.properties;
  const toProps = to.properties;

  // Check for removed fields
  for (const [key, val] of Object.entries(fromProps)) {
    if (!toProps[key]) {
      changes.push({ type: 'RESPONSE_FIELD_REMOVED', field: key });
    } else if (val.type !== toProps[key].type) {
      changes.push({ type: 'RESPONSE_SCHEMA_TYPE_CHANGED', field: key, from: val.type, to: toProps[key].type });
    }
  }
  // Check for new required fields
  for (const [key, val] of Object.entries(toProps)) {
    if (!fromProps[key]) {
      if (isRequired(to, key)) {
        changes.push({ type: 'NEW_REQUIRED_FIELD', field: key });
      }
    }
  }
  return changes;
}

/**
 * Compare OpenAPI parameters
 */
function compareParameters(fromParams, toParams) {
  const changes = [];
  if (!fromParams || !toParams) return changes;

  const fromParamMap = new Map(fromParams.map(p => [p.name, p]));
  const toParamMap = new Map(toParams.map(p => [p.name, p]));

  // Removed parameters
  for (const param of fromParams) {
    if (!toParamMap.has(param.name)) {
      changes.push({ type: 'PARAM_REMOVED', param: param.name });
    } else {
      const toParam = toParamMap.get(param.name);
      // Type change
      if (param.schema?.type && toParam.schema?.type && param.schema.type !== toParam.schema.type) {
        changes.push({ type: 'PARAM_TYPE_CHANGED', param: param.name, from: param.schema.type, to: toParam.schema.type });
      }
    }
  }

  // New required parameters
  for (const param of toParams) {
    if (!fromParamMap.has(param.name) && param.required) {
      changes.push({ type: 'REQUIRED_PARAM_ADDED', param: param.name });
    }
  }

  return changes;
}

/**
 * Check if field is required
 */
function isRequired(schema, field) {
  const required = schema.required || [];
  return required.includes(field);
}

/**
 * Calculate severity for each change type
 */
function calculateSeverity(changeType) {
  const severityMap = {
    ENDPOINT_REMOVED: 'CRITICAL',
    METHOD_REMOVED: 'CRITICAL',
    RESPONSE_FIELD_REMOVED: 'HIGH',
    PARAM_REMOVED: 'HIGH',
    PARAM_TYPE_CHANGED: 'HIGH',
    RESPONSE_SCHEMA_TYPE_CHANGED: 'HIGH',
    REQUIRED_PARAM_ADDED: 'MEDIUM',
    NEW_REQUIRED_FIELD: 'MEDIUM'
  };
  return severityMap[changeType] || 'LOW';
}

/**
 * Generate detailed report with classifications
 */
function generateReport(fromSpec, toSpec) {
  const changes = analyzeChanges(fromSpec, toSpec);
  const summary = {
    totalChanges: changes.length,
    breakingChanges: changes.filter(c => c.type !== 'NEW_REQUIRED_FIELD' && c.type !== 'REQUIRED_PARAM_ADDED').length,
    breakingChangeCount: changes.length
  };

  const categorized = {
    endpoint: changes.filter(c => c.type === 'ENDPOINT_REMOVED'),
    method: changes.filter(c => c.type === 'METHOD_REMOVED'),
    response: changes.filter(c => ['RESPONSE_FIELD_REMOVED', 'RESPONSE_SCHEMA_TYPE_CHANGED'].includes(c.type)),
    parameter: changes.filter(c => ['PARAM_REMOVED', 'PARAM_TYPE_CHANGED', 'REQUIRED_PARAM_ADDED'].includes(c.type))
  };

  const enrichedChanges = changes.map(c => ({
    ...c,
    severity: calculateSeverity(c.type),
    category: getCategorization(c.type)
  }));

  return {
    summary,
    changes: enrichedChanges,
    categorized,
    generatedAt: new Date().toISOString()
  };
}

/**
 * Get categorization for change type
 */
function getCategorization(changeType) {
  if (['ENDPOINT_REMOVED', 'METHOD_REMOVED'].includes(changeType)) return 'structural';
  if (['RESPONSE_FIELD_REMOVED', 'RESPONSE_SCHEMA_TYPE_CHANGED'].includes(changeType)) return 'response';
  if (['PARAM_REMOVED', 'PARAM_TYPE_CHANGED', 'REQUIRED_PARAM_ADDED'].includes(changeType)) return 'request';
  return 'other';
}

/**
 * Search for changes by type or path
 */
async function searchChanges({ contractId, changeType, path, method, limit = 50 }) {
  const changes = await prisma.breakingChange.findMany({
    where: {
      AND: [
        { OR: [{ fromVersion: { contractId } }, { toVersion: { contractId } }] },
        changeType ? { changeType } : {},
        path ? { endpoint: { path } } : {},
        method ? { endpoint: { method } } : {}
      ]
    },
    include: {
      fromVersion: { select: { version: true } },
      toVersion: { select: { version: true } },
      endpoint: true
    },
    orderBy: { detectedAt: 'desc' },
    take: limit
  });

  return {
    changes: changes.map(c => ({
      id: c.id,
      changeType: c.changeType,
      severity: c.severity,
      description: c.description,
      path: c.endpoint?.path,
      method: c.endpoint?.method,
      fromVersion: c.fromVersion?.version,
      toVersion: c.toVersion?.version,
      detectedAt: c.detectedAt
    })),
    total: changes.length
  };
}

/**
 * Get all versions for a contract
 */
async function getContractVersions(contractId) {
  const versions = await prisma.contractVersion.findMany({
    where: { contractId },
    select: {
      version: true,
      checksum: true,
      isCurrent: true,
      createdAt: true
    },
    orderBy: { createdAt: 'desc' }
  });
  return versions;
}

/**
 * Get all breaking changes for a contract
 */
async function getBreakingChanges(contractId, options = {}) {
  const { limit = 50, severity } = options;
  const changes = await prisma.breakingChange.findMany({
    where: {
      OR: [
        { fromVersion: { contractId } },
        { toVersion: { contractId } }
      ],
      severity: severity || undefined
    },
    include: {
      endpoint: true,
      fromVersion: { select: { version: true } },
      toVersion: { select: { version: true } }
    },
    orderBy: { detectedAt: 'desc' },
    take: limit
  });

  return changes.map(c => ({
    id: c.id,
    changeType: c.changeType,
    severity: c.severity,
    description: c.description,
    endpoint: c.endpoint?.path,
    method: c.endpoint?.method,
    fromVersion: c.fromVersion?.version,
    toVersion: c.toVersion?.version,
    detectedAt: c.detectedAt
  }));
}

export {
  compareVersions,
  analyzeChanges,
  extractEndpoints,
  compareSchemas,
  compareParameters,
  calculateSeverity,
  generateReport,
  getCategorization,
  searchChanges,
  getContractVersions,
  getBreakingChanges
};