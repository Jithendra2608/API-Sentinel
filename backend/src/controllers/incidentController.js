import {
  getIncidents,
  getIncidentById,
  updateIncidentStatus,
} from '../services/incidentService.js';

async function getIncidentsController(req, res, next) {
  try {
    const { status, apiServiceId } = req.query;
    const incidents = await getIncidents({ status, apiServiceId });

    res.status(200).json({
      message: 'Incidents retrieved successfully',
      data: incidents,
    });
  } catch (error) {
    next(error);
  }
}

async function getIncidentByIdController(req, res, next) {
  try {
    const { id } = req.params;
    const incident = await getIncidentById(id);

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    res.status(200).json({
      message: 'Incident retrieved successfully',
      data: incident,
    });
  } catch (error) {
    next(error);
  }
}

async function updateIncidentStatusController(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'status is required' });
    }

    const updated = await updateIncidentStatus(id, status);

    res.status(200).json({
      message: 'Incident status updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export {
  getIncidentsController,
  getIncidentByIdController,
  updateIncidentStatusController,
};