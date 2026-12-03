import mongoose from 'mongoose';

// A sub-schema for educational history
const EducationSchema = new mongoose.Schema({
  institution: { type: String, required: true },
  degree: { type: String, required: true },
  dateRange: { type: String, required: true },
});

// A sub-schema for any kind of experience (work, volunteer, etc.)
const ExperienceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  organization: { type: String, required: true },
  dateRange: { type: String, required: true },
  responsibilities: [{ type: String }],
  type: {
    type: String,
    required: true,
    enum: ['Work', 'Organization', 'Program', 'Volunteer'],
  },
});

// A sub-schema for skills
const SkillSchema = new mongoose.Schema({
    category: { type: String, required: true },
    items: [{ type: String }]
});

// A sub-schema for certifications
const CertificationSchema = new mongoose.Schema({
    name: { type: String, required: true },
    issuer: { type: String, required: true },
    url: { type: String }
});

// A sub-schema for papers (published, presented or in progress)
const PublicationSchema = new mongoose.Schema({
    title: { type: String, required: true },
    authors: { type: String },
    venue: { type: String },
    year: { type: String },
    status: { type: String }, // e.g. "Published", "Presented", "In progress"
    url: { type: String },
});

// A sub-schema for competitions and awards
const AwardSchema = new mongoose.Schema({
    title: { type: String, required: true },
    result: { type: String }, // e.g. "3rd place", "Advanced to Stage 3"
    year: { type: String },
    description: { type: String },
    image: { type: String }, // optional photo, e.g. a medal
});

// The main CV schema that brings everything together
const CvSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  linkedIn: { type: String },
  github: { type: String },
  headline: { type: String }, // short role line under the name, e.g. "iOS developer and AI researcher"
  heroIntro: { type: String }, // one or two sentences for the top of the home page
  aboutMe: { type: String, required: true },
  profilePictureUrl: { type: String, default: 'https://placehold.co/400x400/e2e8f0/CBD5E0?text=No+Image' }, // Added for profile picture
  education: [EducationSchema],
  experiences: [ExperienceSchema],
  skills: [SkillSchema],
  certifications: [CertificationSchema],
  publications: [PublicationSchema],
  awards: [AwardSchema],
}, { timestamps: true });

const CV = mongoose.model('CV', CvSchema);

export default CV;

