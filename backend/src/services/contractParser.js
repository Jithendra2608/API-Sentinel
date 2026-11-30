import SwaggerParser from '@apidevtools/swagger-parser';
import * as yaml from 'js-yaml';
import { promises as fs } from 'fs';
import path from 'path';

// Parse and validate an OpenAPI specification (JSON or YAML)
async function parseSpecification(filePath, originalName = '') {
  try {
    const ext = path.extname(originalName || filePath).toLowerCase();
    const content = await fs.readFile(filePath, 'utf8');

    let parsedContent;
    if (ext === '.yaml' || ext === '.yml') {
      const load = yaml.load || yaml.default?.load;
      if (!load) throw new Error('js-yaml load function not found');
      parsedContent = load(content);
    } else {
      parsedContent = JSON.parse(content);
    }

    // Validate using SwaggerParser (also dereferences)
    const api = await SwaggerParser.validate(parsedContent);
    return api;
  } catch (error) {
    throw new Error(`Failed to parse/validate OpenAPI spec: ${error.message}`);
  }
}

export { parseSpecification };