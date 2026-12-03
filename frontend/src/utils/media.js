import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

// A clean axios instance, so the admin's auth header is never sent to Cloudinary.
const cloudinaryAxios = axios.create();

// Uploads an image straight to Cloudinary with a signature from our backend; returns its URL.
export const uploadImage = async (file) => {
  const { data: sign } = await axios.get(`${API_BASE_URL}/api/projects/sign-upload`);
  const form = new FormData();
  form.append('file', file);
  form.append('api_key', sign.apikey);
  form.append('timestamp', sign.timestamp);
  form.append('signature', sign.signature);
  form.append('folder', 'portfolio_uploads');
  const { data } = await cloudinaryAxios.post(`https://api.cloudinary.com/v1_1/${sign.cloudname}/image/upload`, form);
  return data.secure_url;
};

// Reads an image's pixel size, so the gallery can reserve the right space before it loads.
export const measureImage = (url) => new Promise((resolve) => {
  if (!url) { resolve(null); return; }
  const img = new Image();
  img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
  img.onerror = () => resolve(null);
  img.src = url;
});
