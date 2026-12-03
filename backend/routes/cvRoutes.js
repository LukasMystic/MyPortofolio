import express from 'express';
import {
  getCvData, updateCvData, updateProfilePicture,
  addEducation, updateEducation, deleteEducation,
  addExperience, updateExperience, deleteExperience,
  addSkillCategory, deleteSkillCategory, addSkillToCategory, deleteSkillFromCategory,
  addCertification, updateCertification, deleteCertification,
  addPublication, updatePublication, deletePublication,
  addAward, updateAward, deleteAward,
} from '../controllers/cvController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Main CV details
router.route('/').get(getCvData).put(protect, updateCvData);
router.route('/profile-picture').put(protect, updateProfilePicture); // Added route for profile picture

// Education routes
router.route('/education').post(protect, addEducation);
router.route('/education/:id').put(protect, updateEducation).delete(protect, deleteEducation);

// Experience routes
router.route('/experiences').post(protect, addExperience);
router.route('/experiences/:id').put(protect, updateExperience).delete(protect, deleteExperience);

// Skill routes
router.route('/skills/category').post(protect, addSkillCategory); // Added route for new categories
// Must come before '/skills/:categoryId/:itemIndex', which would otherwise match it.
router.route('/skills/category/:id').delete(protect, deleteSkillCategory);
router.route('/skills/:id').post(protect, addSkillToCategory);
router.route('/skills/:categoryId/:itemIndex').delete(protect, deleteSkillFromCategory);

// Certification routes
router.route('/certifications').post(protect, addCertification);
router.route('/certifications/:id').put(protect, updateCertification).delete(protect, deleteCertification);

// Publication routes
router.route('/publications').post(protect, addPublication);
router.route('/publications/:id').put(protect, updatePublication).delete(protect, deletePublication);

// Award / competition routes
router.route('/awards').post(protect, addAward);
router.route('/awards/:id').put(protect, updateAward).delete(protect, deleteAward);

export default router;

