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

    // Parse and validate using original filename for extension detection
    const apiSpec = await parseSpecification(file.path, file.originalname);
    const versionNumber = apiSpec.info?.version || '1.0.0';

    // Reuse existing contract with same apiServiceId + name so versions stay grouped
    const existingContract = await prisma.apiContract.findFirst({
      where: { apiServiceId, name },
      include: { versions: true },
    });

    if (existingContract) {
      const duplicateVersion = existingContract.versions.find(
        (v) => v.version === versionNumber
      );
      if (duplicateVersion) {
        return res.status(409).json({
          error: `Version ${versionNumber} already exists for contract "${name}"`,
        });
      }

      await prisma.contractVersion.updateMany({
        where: { contractId: existingContract.id },
        data: { isCurrent: false },
      });

      await prisma.contractVersion.create({
        data: {
          contractId: existingContract.id,
          version: versionNumber,
          definition: apiSpec,
          isCurrent: true,
        },
      });

      const updated = await prisma.apiContract.findUnique({
        where: { id: existingContract.id },
        include: { versions: { orderBy: { createdAt: 'desc' } } },
      });

      return res.status(201).json(updated);
    }

    // Create new contract + initial version
    const contract = await prisma.apiContract.create({
      data: {
        apiServiceId,
        name,
        format: format || 'OPENAPI',
        versions: {
          create: {
            version: versionNumber,
            definition: apiSpec,
            isCurrent: true,
          },
        },
      },
      include: { versions: true },
    });

    res.status(201).json(contract);
  } catch (error) {
    res.status(400).json({ error: error.message });
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
}

async function listSpecifications(req, res) {
  try {
    const { apiServiceId } = req.query;
    const where = apiServiceId ? { apiServiceId } : {};

    const contracts = await prisma.apiContract.findMany({
      where,
      include: { versions: true },
      orderBy: { createdAt: 'desc' },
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
      include: { versions: true },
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
      where: { contractId_version: { contractId, version } },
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
  getVersion,
};