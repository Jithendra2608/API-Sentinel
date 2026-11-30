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
    for (const [method, toSchema] of Object.entries(toMethod)) {
      if (!fromMethod[method]) {
        changes.push({ type: 'METHOD_REMOVED', path, method });
        continue;
      }
      const schemaChanges = compareSchemas(fromMethod[method].schema, toSchema.schema);
      if (schemaChanges.length) {
        changes.push(...schemaChanges.map(c => ({ ...c, path, method })));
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
 * Check if field is required
 */
function isRequired(schema, field) {
  const required = schema.required || [];
  return required.includes(field);
}

export { compareVersions, analyzeChanges, extractEndpoints, compareSchemas };