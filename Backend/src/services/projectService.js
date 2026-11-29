
import prisma from '../config/prisma.js';

// Create a new project
export const createProject = async ({ name, description }) => {
  return await prisma.project.create({
    data: {
      name,
      description
    }
  });
};

// Get all projects
export const getAllProjects = async () => {
  return await prisma.project.findMany({
    orderBy: {
      createdAt: 'desc'
    }
  });
};

// Get a project by ID
export const getProjectById = async (id) => {
  return await prisma.project.findUnique({
    where: { id }
  });
};

// Update a project
export const updateProject = async (id, { name, description }) => {
  const data = {};

  if (name !== undefined) data.name = name;
  if (description !== undefined) data.description = description;

  return await prisma.project.update({
    where: { id },
    data
  });
};

// Delete a project
export const deleteProject = async (id) => {
  return await prisma.project.delete({
    where: { id }
  });
};
