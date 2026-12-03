import mongoose from 'mongoose';
import Project from '../models/projectModel.js';
import cloudinary from '../config/cloudinary.js';
import { JSDOM } from 'jsdom';
import createDOMPurify from 'dompurify';

const { window } = new JSDOM('');
const DOMPurify = createDOMPurify(window);

/**
 * @desc    Upload image for CKEditor
 * @route   POST /api/projects/editor-upload
 * @access  Public (or Private, if you add auth middleware)
 */
export const uploadEditorImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    // Convert buffer to base64
    const base64Data = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(base64Data, {
      folder: 'portfolio_editor_images',
      resource_type: 'image',
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' }
      ]
    });

    res.status(200).json({ 
      url: result.secure_url,
      public_id: result.public_id 
    });

  } catch (error) {
    console.error('Error uploading editor image:', error);
    res.status(500).json({ message: 'Failed to upload image' });
  }
};

/**
 * @desc    Get a signature for direct Cloudinary uploads
 * @route   GET /api/projects/sign-upload
 * @access  Public (or Private, if you add auth middleware)
 */
export const getSignUpload = (req, res) => {
  const timestamp = Math.round((new Date).getTime()/1000);
  
  try {
    const signature = cloudinary.utils.api_sign_request({
      timestamp: timestamp,
      folder: 'portfolio_uploads' // Optional: pre-define a folder for all uploads
    }, process.env.CLOUDINARY_API_SECRET);

    res.status(200).json({ 
      signature, 
      timestamp,
      cloudname: process.env.CLOUDINARY_CLOUD_NAME,
      apikey: process.env.CLOUDINARY_API_KEY,
    });
  } catch (error) {
    console.error('Error signing upload:', error);
    res.status(500).json({ message: 'Could not sign upload request.' });
  }
};

// Fields the admin editor can set. Anything else in the request body is ignored.
const TEXT_FIELDS = ['title', 'description', 'shortDescription', 'thumbnailUrl', 'track', 'role', 'team'];

// A plain-text summary from the write-up, for projects saved without one.
const summaryFrom = (html) => {
  const text = DOMPurify.sanitize(html || '', { ALLOWED_TAGS: [] }).replace(/\s+/g, ' ').trim();
  if (text.length <= 160) return text;
  return `${text.slice(0, 157).replace(/\s+\S*$/, '')}...`;
};

const cleanList = (list) => (Array.isArray(list) ? list.map((s) => String(s).trim()).filter(Boolean) : []);
const cleanLinks = (links) => (Array.isArray(links) ? links : [])
  .map((l) => ({ label: String(l?.label || '').trim(), url: String(l?.url || '').trim() }))
  .filter((l) => l.url);
const cleanGallery = (items) => (Array.isArray(items) ? items : [])
  .map((m) => ({
    url: String(m?.url || '').trim(),
    ...(m?.caption ? { caption: String(m.caption).trim() } : {}),
    ...(Number(m?.w) > 0 ? { w: Math.round(Number(m.w)) } : {}),
    ...(Number(m?.h) > 0 ? { h: Math.round(Number(m.h)) } : {}),
  }))
  .filter((m) => m.url);
const cleanVideo = (v) => (v?.url ? { url: String(v.url).trim(), poster: String(v.poster || '').trim() } : undefined);

// Copies the editable fields present in `body` onto `project`. Fields left out of the body are
// left alone, so older clients that send only some fields don't wipe the rest.
const applyFields = (project, body) => {
  TEXT_FIELDS.forEach((k) => { if (k in body) project[k] = typeof body[k] === 'string' ? body[k].trim() : body[k]; });
  if ('stack' in body) project.stack = cleanList(body.stack);
  if ('links' in body) project.links = cleanLinks(body.links);
  if ('gallery' in body) project.gallery = cleanGallery(body.gallery);
  if ('video' in body) project.video = cleanVideo(body.video);
  if ('isFeatured' in body) project.isFeatured = !!body.isFeatured;
  if (!project.shortDescription) project.shortDescription = summaryFrom(project.description);
};

// `date` (YYYY-MM or YYYY-MM-DD) becomes createdAt, which orders the site newest first.
// Mongoose treats createdAt as fixed, so it is set with a separate update.
const applyDate = async (project, date) => {
  if (!date) return project;
  const d = new Date(/^\d{4}-\d{2}$/.test(date) ? `${date}-01` : date);
  if (Number.isNaN(d.getTime())) return project;
  await Project.updateOne({ _id: project._id }, { $set: { createdAt: d } }, { timestamps: false });
  return Project.findById(project._id);
};

/**
 * @desc    Create a new project
 * @route   POST /api/projects
 * @access  Private (requires auth)
 */
export const createProject = async (req, res) => {
  const { title, description, thumbnailUrl } = req.body;

  if (!title || !description || !thumbnailUrl) {
    return res.status(400).json({ message: 'Title, write-up and cover image are required.' });
  }

  try {
    const project = new Project({});
    applyFields(project, req.body);
    const saved = await project.save();
    res.status(201).json(await applyDate(saved, req.body.date));
  } catch (error) {
    console.error('Error in createProject:', error);
    res.status(400).json({ message: 'Error creating project' });
  }
};

/**
 * @desc    Update an existing project
 * @route   PUT /api/projects/:id
 * @access  Private (requires auth)
 */
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Required fields can't be blanked by an edit.
    const body = { ...req.body };
    ['title', 'description', 'thumbnailUrl'].forEach((k) => { if (k in body && !String(body[k] || '').trim()) delete body[k]; });
    applyFields(project, body);

    const saved = await project.save();
    res.json(await applyDate(saved, req.body.date));
  } catch (error) {
    console.error('Error in updateProject:', error);
    res.status(400).json({ message: 'Error updating project' });
  }
};

/**
 * @desc    Get all projects
 * @route   GET /api/projects
 * @access  Public
 */
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({}).sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Get only featured projects
 * @route   GET /api/projects/featured
 * @access  Public
 */
export const getFeaturedProjects = async (req, res) => {
    try {
        const projects = await Project.find({ isFeatured: true }).sort({ createdAt: -1 }).limit(5);
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
}

/**
 * @desc    Get a single project by ID
 * @route   GET /api/projects/:id
 * @access  Public
 */
export const getProjectById = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ message: 'Project not found' });
  }
  try {
    const project = await Project.findById(req.params.id);
    if (project) {
      res.json(project);
    } else {
      res.status(404).json({ message: 'Project not found' });
    }
  } catch (error) {
    console.error('Error in getProjectById:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Delete a project
 * @route   DELETE /api/projects/:id
 * @access  Private (requires auth)
 */
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (project) {
      // Optional: Delete the image from Cloudinary here before deleting the project document
      await project.deleteOne();
      res.json({ message: 'Project removed' });
    } else {
      res.status(404).json({ message: 'Project not found' });
    }
  } catch (error) {
    console.error('Error in deleteProject:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Toggle a project's featured status
 * @route   PUT /api/projects/:id/toggle-featured
 * @access  Private (requires auth)
 */
export const toggleFeaturedStatus = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if(project) {
            project.isFeatured = !project.isFeatured;
            await project.save();
            res.json(project);
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(400).json({ message: 'Error toggling featured status' });
    }
}