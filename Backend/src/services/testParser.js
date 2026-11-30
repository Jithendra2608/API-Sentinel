import { parseSpecification } from './contractParser.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runTests() {
  console.log("Running Parser Tests...");

  const v1Path = path.join(__dirname, '../../../docs/samples/api-spec-v1.json');
  const v2Path = path.join(__dirname, '../../../docs/samples/api-spec-v2.json');

  try {
    const v1 = await parseSpecification(v1Path);
    console.log("V1 parsed successfully. Title:", v1.info.title);

    const v2 = await parseSpecification(v2Path);
    console.log("V2 parsed successfully. Title:", v2.info.title);

    console.log("Tests Passed!");
  } catch (err) {
    console.error("Test Failed:", err.message);
    process.exit(1);
  }
}

runTests();
