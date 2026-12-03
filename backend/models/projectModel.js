import mongoose from 'mongoose';

// One image (or the video poster) in a project's gallery. w/h are the pixel size, used to
// lay the gallery out (portrait phone screens vs wide shots) without layout shift.
const MediaSchema = new mongoose.Schema({
  url: { type: String, required: true },
  caption: { type: String },
  w: { type: Number },
  h: { type: Number },
}, { _id: false });

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  shortDescription: {
    type: String,
    required: true,
  },
  thumbnailUrl: {
    type: String,
    required: true,
  },
  track: { // which side of the work this belongs to; drives the colour tag and filters
    type: String,
    // 'Other' is retired (renamed to 'Web'); kept so older documents still validate.
    enum: ['App', 'Research', 'Web', 'Software', 'Other'],
    default: 'App',
  },
  // Quick facts shown above the write-up
  role: { type: String },
  team: { type: String },
  stack: [{ type: String }],
  links: [{ label: String, url: String, _id: false }],
  // Visuals: an optional looping clip and a gallery of images
  video: { url: String, poster: String },
  gallery: [MediaSchema],
  isFeatured: { // Added to mark top projects
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

const Project = mongoose.model('Project', projectSchema);

export default Project;

