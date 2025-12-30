const express = require('express');
const { Project, Client, ProjectFile } = require('../../models');

const router = express.Router();

// ================================
// GET ALL PROJECTS
// ================================
router.get('/', async (req, res) => {
  try {
    const { status, type } = req.query;

    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const projects = await Project.findAll({
      where,
      include: [
        { model: Client, required: false },
        { model: ProjectFile, required: false }
      ],
      order: [['updatedAt', 'DESC']]
    });

    res.json({
      success: true,
      count: projects.length,
      projects
    });

  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// ================================
// GET SINGLE PROJECT BY ID
// ================================
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: Client, required: false },
        { model: ProjectFile, required: false }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ success: true, project });

  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// ================================
// CREATE PROJECT
// ================================
router.post('/', async (req, res) => {
  try {
    const {
      name,
      type,
      description,
      status = 'Planning',
      startDate,
      endDate,
      budget,
      location,
      contractor,
      architect,
      address,
      city,
      state,
      zipCode,
      projectManager,
      notes,
      clientId,
      progress,
      listingType,
      bedrooms,
      bathrooms,
      squareFootage,
      price,
      monthlyRent,
      listingImageUrl,
      airbnbUrl,
      bookingComUrl
    } = req.body;

    if (!name || !type || !description) {
      return res.status(400).json({
        error: "Name, type and description are required"
      });
    }

    const project = await Project.create({
      name,
      type,
      description,
      status,
      startDate: startDate || null,
      endDate: endDate || null,
      budget: budget ? parseFloat(budget) : null,
      location,
      address,
      city,
      state,
      zipCode,
      contractor,
      architect,
      projectManager,
      progress: progress || 0,
      notes,
      clientId: clientId || null,
      listingType,
      bedrooms: bedrooms ? parseInt(bedrooms) : null,
      bathrooms: bathrooms ? parseFloat(bathrooms) : null,
      squareFootage: squareFootage ? parseInt(squareFootage) : null,
      price: price ? parseFloat(price) : null,
      monthlyRent: monthlyRent ? parseFloat(monthlyRent) : null,
      listingImageUrl: listingImageUrl || null,
      airbnbUrl: airbnbUrl || null,
      bookingComUrl: bookingComUrl || null
    });

    res.status(201).json({ success: true, message: 'Project created', project });

  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// ================================
// UPDATE PROJECT
// ================================
router.put('/:id', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    // Convert numeric fields
    if (req.body.budget) req.body.budget = parseFloat(req.body.budget);

    // Auto-update progress based on status
    if (req.body.status) {
      if (req.body.status === 'Planning') req.body.progress = 0;
      if (req.body.status === 'In Progress') req.body.progress = 50;
      if (req.body.status === 'Completed') req.body.progress = 100;
    }

    await project.update(req.body);
    await project.reload();

    res.json({ success: true, message: 'Project updated', project });

  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// ================================
// DELETE PROJECT
// ================================
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) return res.status(404).json({ error: 'Project not found' });

    // Delete associated files (database only)
    await ProjectFile.destroy({ where: { projectId: project.id } });

    // Delete project
    await project.destroy();

    res.json({ success: true, message: 'Project deleted' });

  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

module.exports = router;
