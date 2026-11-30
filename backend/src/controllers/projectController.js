
import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject
} from '../services/projectService.js';

// Create a new project
export const createProjectController = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const project = await createProject({ name, description });

    res.status(201).json({
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    next(error);
  }
};

// Get all projects
export const getAllProjectsController = async (req, res, next) => {
  try {
    const projects = await getAllProjects();

    res.status(200).json({
      message: 'Projects retrieved successfully',
      data: projects
    });
  } catch (error) {
    next(error);
  }
};

// Get a project by ID
export const getProjectByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await getProjectById(id);

    if (!project) {
      return res.status(404).json({
        message: 'Project not found'
      });
    }

    res.status(200).json({
      message: 'Project retrieved successfully',
      data: project
    });
  } catch (error) {
    next(error);
  }
};

// Update a project
export const updateProjectController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const project = await updateProject(id, { name, description });

    res.status(200).json({
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    next(error);
  }
};

// Delete a project
export const deleteProjectController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await deleteProject(id);

    res.status(200).json({
      message: 'Project deleted successfully',
      data: project
    });
  } catch (error) {
    next(error);
  }
};
