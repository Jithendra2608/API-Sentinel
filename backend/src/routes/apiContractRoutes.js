import express from 'express';
import multer from 'multer';
import {
  uploadSpecification,
  listSpecifications,
  getSpecification,
  getVersion
} from '../controllers/apiContractController.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/upload', upload.single('file'), uploadSpecification);
router.get('/', listSpecifications);
router.get('/:id', getSpecification);
router.get('/:contractId/versions/:version', getVersion);

export default router;