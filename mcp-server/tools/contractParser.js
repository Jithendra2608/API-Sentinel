import SwaggerParser from '@apidevtools/swagger-parser';
import * as yaml from 'js-yaml';
import { promises as fs } from 'fs';
import path from 'path';

async function parseSpecification(fileOrObj, isPath = false) {
  try {
    let parsedContent;

    if (isPath) {
      const ext = path.extname(fileOrObj).toLowerCase();
      const content = await fs.readFile(fileOrObj, 'utf8');
    }

      if (ext === '.yaml' || ext === '.yml') {
        parsedContent = yaml.load(content);
      } else {
        parsedContent = JSON.parse(content);
      }

      // Validate using SwaggerParser
      const api = await SwaggerParser.validate(parsedContent);
      return api;
    } catch (error) {
      throw new Error('Failed to parse/validate OpenAPI spec: ' + error.message);
    }
  }

async function loadFromFile(filePath) {
    return parseSpecification(filePath, true);
  }

  async function loadFromObject(obj) {
    return parseSpecification(obj, false);
  }

  export { parseSpecification, loadFromFile, loadFromObject };