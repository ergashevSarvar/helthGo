import api from './axios';

// Endpoint base (adjust via env if backend path differs)
const base = process.env.REACT_APP_COURSE_BASE || '/api/course';

// api/courses.js
export const fetchCourses = async (page = 0, size = 10) => {
  const res = await api.post(`${base}/list?page=${page}&size=${size}`);
  return res.data;
};


export const saveCourse = async (payload) => {
  // Backend expects form-data with fields matching entity and optional file 'photo'
  const fd = new FormData();
  const {
    id,
    nameUz,
    nameRU,
    nameRu,
    descriptionUz,
    descriptionRu,
    descriptionOz,
    state,
    photo,
  } = payload || {};

  if (id) fd.append('id', id);
  if (nameUz != null) fd.append('nameUz', nameUz);
  if (nameRU != null) {
    fd.append('nameRU', nameRU);
    // also send camel-case variant in case binder expects it
    fd.append('nameRu', nameRU);
  }
  if (nameRu != null) fd.append('nameRu', nameRu);
  if (descriptionUz != null) fd.append('descriptionUz', descriptionUz);
  if (descriptionRu != null) fd.append('descriptionRu', descriptionRu);
  if (descriptionOz != null) fd.append('descriptionOz', descriptionOz);
  if (state != null) fd.append('state', String(state)); // 1 active, 0 inactive
  if (photo instanceof File) fd.append('photo', photo);

  // Let the browser set the correct multipart boundary automatically
  const { data } = await api.post(`${base}/save`, fd);
  return data; // { course, resultStatus, resultNote }
};

export const deleteCourse = async (id) => {
  const formData = new FormData();
  formData.append('id', id);
  const res = await api.post(`${base}/delete`, formData);
  return res.data;
};

export default { fetchCourses, saveCourse, deleteCourse };
