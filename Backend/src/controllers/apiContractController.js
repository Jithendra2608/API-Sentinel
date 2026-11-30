import { parseSpecification } from '../services/contractParser.js';
import prisma from '../config/prisma.js';
import { promises as fs } from 'fs';

async function uploadSpecification(req, res) {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const { apiServiceId, name, format } = req.body;

    if (!apiServiceId || !name) {
      return res.status(400).json({ error: 'apiServiceId and name are required' });
    }

    // Verify apiService exists
    const service = await prisma.apiService.findUnique({ where: { id: apiServiceId } });
    if (!service) {
      return res.status(404).json({ error: 'API Service not found' });
    }

    // Parse and validate
    const apiSpec = await parseSpecification(file.path);

    // Clean up uploaded file
    await fs.unlink(file.path).catch(() => {});

    // Save to DB
    const contract = await prisma.apiContract.create({
      data: {
        apiServiceId,
        name,
        format: format || 'OPENAPI',
        versions: {
          create: {
            version: apiSpec.info.version,
            definition: apiSpec,
            isCurrent: true
          }
        }
      },
      include: { versions: true }
    });

    res.status(201).json(contract);
  } catch (error) {
    // Clean up on error
    if (file) await fs.unlink(file.path).catch(() => {});
    res.status(400).json({ error: error.message });
  }
}

async function listSpecifications(req, res) {
  try {
    const { apiServiceId } = req.query;
    const where = apiServiceId ? { apiServiceId } : {};

    const contracts = await prisma.apiContract.findMany({
      where,
      include: { versions: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json(contracts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getSpecification(req, res) {
  try {
    const { id } = req.params;
    const contract = await prisma.apiContract.findUnique({
      where: { id },
      include: { versions: true }
    });

    if (!contract) return res.status(404).json({ error: 'Contract not found' });
    res.json(contract);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getVersion(req, res) {
  try {
    const { contractId, version } = req.params;
    const contractVersion = await prisma.contractVersion.findUnique({
      where: { contractId_version: { contractId, version } }
    });

    if (!contractVersion) return res.status(404).json({ error: 'Version not found' });
    res.json(contractVersion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export {
  uploadSpecification,
  listSpecifications,
  getSpecification,
  getVersion
};