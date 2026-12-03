// Add a project (/admin/project/new) or edit one (/admin/project/edit/:id).
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

import LoadingSpinner from '../components/LoadingSpinner';
import ProjectEditor from '../components/admin/ProjectEditor';
import { PageHeader, Toast, smallQuiet } from '../components/admin/ui';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const EditProjectPage = () => {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const location = useLocation();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  // A project just added arrives here from /admin/project/new, which says so in the route state.
  const [toast, setToast] = useState({ message: location.state?.created ? 'Project added' : '', type: 'success' });
  const clearToast = useCallback(() => setToast({ message: '', type: 'success' }), []);

  useEffect(() => {
    if (isNew) return;
    (async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/projects/${id}`, { timeout: 10000 });
        setProject(data);
      } catch (err) {
        console.error('Failed to load project:', err);
        setLoadError(err.response?.status === 404 ? 'This project no longer exists.' : 'The project could not be loaded. Try again in a moment.');
      } finally { setLoading(false); }
    })();
  }, [id, isNew]);

  const save = async (payload) => {
    setSaving(true);
    try {
      if (isNew) {
        const { data } = await axios.post(`${API_BASE_URL}/api/projects`, payload);
        navigate(`/admin/project/edit/${data._id}`, { replace: true, state: { created: true } });
      } else {
        const { data } = await axios.put(`${API_BASE_URL}/api/projects/${id}`, payload);
        setProject(data);
        setToast({ message: 'Changes saved', type: 'success' });
      }
    } catch (err) {
      console.error('Save failed:', err.response || err);
      setToast({ message: err.response?.data?.message || 'Saving failed. Your changes are still here; try again.', type: 'error' });
    } finally { setSaving(false); }
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><LoadingSpinner /></div>;

  return (
    <div className="pb-24">
      <Link to="/admin" className="link text-[14px]">← Admin</Link>
      <div className="mt-6">
        <PageHeader
          eyebrow={isNew ? 'New project' : 'Edit project'}
          title={isNew ? 'Add a project' : (project?.title || 'Project')}
          description={isNew ? 'Fill in the card first; everything else can come later.' : undefined}
          actions={!isNew && project && (
            <a href={`/project/${project._id}`} target="_blank" rel="noopener noreferrer" className={smallQuiet}>View on site</a>
          )}
        />
      </div>

      {loadError ? (
        <p role="alert" className="text-[17px] muted">{loadError} <Link to="/admin" className="link">Back to admin</Link></p>
      ) : (
        <ProjectEditor
          key={project?._id || 'new'}
          project={isNew ? null : project}
          onSubmit={save}
          saving={saving}
          submitLabel={isNew ? 'Add project' : 'Save changes'}
        />
      )}
      <Toast message={toast.message} type={toast.type} onClear={clearToast} />
    </div>
  );
};

export default EditProjectPage;
