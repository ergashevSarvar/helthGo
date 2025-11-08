import Pagination from '@mui/material/Pagination';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  IconButton,
  InputAdornment,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Avatar,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { fetchCourses, saveCourse, deleteCourse } from '../api/courses';
import { UzbekistanFlag, RussiaFlag } from '../components/LanguageSwitcher';
import { getTokenRoles } from '../utils/auth';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';

const CourseSchema = Yup.object().shape({
  nameUz: Yup.string().min(2).max(300).required('Majburiy'),
  nameRU: Yup.string().min(0).max(300),
  nameOz: Yup.string().min(0).max(300),
  descriptionUz: Yup.string().min(0).max(300),
  descriptionRu: Yup.string().min(0).max(300),
  descriptionOz: Yup.string().min(0).max(300),
  state: Yup.number().oneOf([0, 1]).required('Majburiy'),
});

export default function Courses() {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeItem, setActiveItem] = useState('courses');
  const [userData, setUserData] = useState(null);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // confirm modal
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);


  useEffect(() => {
    const stored = localStorage.getItem('userData');
    if (stored) {
      try {
        setUserData(JSON.parse(stored));
      } catch {}
    }
    loadCourses();
    const roles = getTokenRoles();
    if (roles?.length) console.log('JWT roles:', roles);
  }, []);

const loadCourses = async (newPage = page, newSize = size) => {
  try {
    setLoading(true);
    const data = await fetchCourses(newPage, newSize);
    const list = data?.courses || [];
    setRows(list);
    setTotalPages(data?.totalPages || 0);
    setTotalElements(data?.totalElements || 0);
    setPage(data?.currentPage || 0);
  } catch (e) {
    console.error(e);
    toast.error("Kurslarni yuklab bo'lmadi");
  } finally {
    setLoading(false);
  }
};


  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const searchable = [
        r.nameUz,
        (r.nameRU || r.nameRu),
        r.nameOz,
        r.descriptionUz,
        r.descriptionRu,
        r.descriptionOz,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      const matchesQuery = query ? searchable.includes(query.toLowerCase()) : true;
      const isActive = Number(r.state) === 1;
      const matchesStatus =
        status === 'all' ? true : (isActive ? 'active' : 'inactive') === status;
      return matchesQuery && matchesStatus;
    });
  }, [rows, query, status]);

  const handleCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const handleEdit = (row) => {
    setEditing(row);
    setDialogOpen(true);
  };

  const handleDeleteClick = (row) => {
    setSelectedRow(row);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedRow) return;
    try {
      await deleteCourse(selectedRow.id);
      toast.success(t('deleted') || "O'chirildi");
      loadCourses();
    } catch (e) {
      console.error(e);
      toast.error(t('delete_failed') || "O'chirishda xatolik");
    } finally {
      setConfirmOpen(false);
      setSelectedRow(null);
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <Sidebar
        user={userData}
        onMenuItemClick={(id) => setActiveItem(id)}
        activeItem={activeItem}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
        <DashboardHeader user={userData} title={t('courses')} />

        <Paper
          elevation={0}
          sx={{ p: 2.5, borderRadius: '12px', border: '1px solid #e0e0e0' }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="space-between"
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems="center"
            >
              <TextField
                size="small"
                placeholder={t('search')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />

              <FormControl size="small">
                <InputLabel>{t('status')}</InputLabel>
                <Select
                  label={t('status')}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  sx={{ minWidth: 160 }}
                >
                  <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                  <MenuItem value="active">{t('active')}</MenuItem>
                  <MenuItem value="inactive">{t('inactive') || 'Nofaol'}</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
              {t('create_course') || 'Kurs yaratish'}
            </Button>
          </Stack>

          <TableContainer sx={{ mt: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell width="50">№</TableCell>
                  <TableCell>{t('photo') || 'Rasm'}</TableCell>
                  <TableCell>{t('name') || 'Nomi'}</TableCell>
                  <TableCell>{t('description') || 'Tavsif'}</TableCell>
                  <TableCell>{t('status')}</TableCell>
                  <TableCell align="right">{t('actions') || 'Amallar'}</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                  {filtered.map((row, index) => (
                    <TableRow key={row.id || row.code}>
                    {/* № ustuni */}
                    <TableCell>
                      {page * size + index + 1}
                    </TableCell>

                    {/* Kurs rasmi */}
                    <TableCell>
                      {row.photo && row.photo.startsWith('data:image') ? (
                        <Avatar
                          variant="rounded"
                          src={row.photo}
                          alt={row.nameUz}
                          sx={{ width: 52, height: 52, borderRadius: 2 }}
                        />
                      ) : (
                        <Avatar
                          variant="rounded"
                          sx={{
                            width: 52,
                            height: 52,
                            borderRadius: 2,
                            bgcolor: '#e0e0e0',
                            color: '#555',
                            fontWeight: 600,
                          }}
                        >
                          {row.nameUz?.charAt(0)?.toUpperCase() || '?'}
                        </Avatar>
                      )}
                    </TableCell>
                    <TableCell>
                      {(() => {
                        const lang =
                          (typeof window !== 'undefined' &&
                            localStorage.getItem('i18nextLng')) || 'uz';
                        const nameRuVal = row.nameRU || row.nameRu;
                        if (lang.startsWith('ru'))
                          return nameRuVal || row.nameUz || row.nameOz;
                        if (lang.startsWith('oz'))
                          return row.nameOz || row.nameUz || nameRuVal;
                        return row.nameUz || nameRuVal || row.nameOz;
                      })()}
                    </TableCell>
                    <TableCell>
                      {(() => {
                        const lang =
                          (typeof window !== 'undefined' &&
                            localStorage.getItem('i18nextLng')) || 'uz';
                        if (lang.startsWith('ru'))
                          return row.descriptionRu || row.descriptionUz || row.descriptionOz;
                        if (lang.startsWith('oz'))
                          return row.descriptionOz || row.descriptionUz || row.descriptionRu;
                        return row.descriptionUz || row.descriptionRu || row.descriptionOz;
                      })()}
                    </TableCell>
                    <TableCell>
                      {Number(row.state) === 1 ? (
                        <Chip label={t('active')} color="success" size="small" />
                      ) : (
                        <Chip
                          label={t('inactive') || 'Nofaol'}
                          color="default"
                          size="small"
                        />
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton onClick={() => handleEdit(row)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton color="error" onClick={() => handleDeleteClick(row)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      {t('no_data') || "Ma'lumot yo'q"}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Pagination Section */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          sx={{ mt: 3 }}
        >
          <Pagination
            count={totalPages}
            page={page + 1} // backend 0-based, frontend 1-based
            onChange={(_, newPage) => {
              setPage(newPage - 1);
              loadCourses(newPage - 1, size);
            }}
            color="primary"
            showFirstButton
            showLastButton
          />

          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography variant="body2" color="text.secondary">
              {`${t('total_courses') || 'Jami kurslar'}: ${totalElements}`}
            </Typography>

            <FormControl size="small">              
              <Select
                labelId="page-size-label"
                value={size}
                onChange={(e) => {
                  const newSize = e.target.value;
                  setSize(newSize);
                  loadCourses(0, newSize);
                }}
              >
                {[5, 10, 20, 50].map((n) => (
                  <MenuItem key={n} value={n}>
                    {n}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        <CourseDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          initial={editing}
          onSaved={() => {
            setDialogOpen(false);
            loadCourses();
          }}
        />

        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={handleConfirmDelete}
          course={selectedRow}
        />
      </Box>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
}

// ✅ Chiroyli confirm modal
function ConfirmDialog({ open, onClose, onConfirm, course }) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 3, p: 1.5 },
      }}
    >
      <DialogTitle sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
        {t('confirm_delete') || 'O‘chirishni tasdiqlaysizmi?'}
      </DialogTitle>

      <DialogContent dividers>
        <Typography sx={{ mb: 2 }}>
          {t('confirm_delete_course_text') ||
            `Quyidagi kursni o‘chirishni istaysizmi?`}
        </Typography>

        {course && (
          <Paper
            variant="outlined"
            sx={{
              p: 1.5,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              bgcolor: '#fafafa',
            }}
          >
            {course.photo?.startsWith('data:image') ? (
              <Avatar
                src={course.photo}
                alt={course.nameUz}
                sx={{ width: 56, height: 56, borderRadius: 2 }}
              />
            ) : (
              <Avatar
                sx={{ width: 56, height: 56, borderRadius: 2, bgcolor: '#ccc' }}
              >
                {course.nameUz?.charAt(0)?.toUpperCase() || '?'}
              </Avatar>
            )}
            <Box>
              <Typography sx={{ fontWeight: 600 }}>{course.nameUz}</Typography>
              <Typography variant="body2" color="text.secondary">
                {course.descriptionUz?.substring(0, 60) || ''}
              </Typography>
            </Box>
          </Paper>
        )}
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', p: 2 }}>
        <Button onClick={onClose} variant="outlined">
          {t('cancel') || 'Bekor qilish'}
        </Button>
        <Button onClick={onConfirm} variant="contained" color="error">
          {t('delete') || 'O‘chirish'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ✅ Kurs yaratish / tahrirlash dialog (seniki bilan bir xil)
function CourseDialog({ open, onClose, initial, onSaved }) {
  const { t } = useTranslation();
  const isEdit = Boolean(initial?.id);
  const [langTab, setLangTab] = React.useState('uz');

  const initialValues = {
    id: initial?.id || undefined,
    nameUz: initial?.nameUz || '',
    nameRU: initial?.nameRU || initial?.nameRu || '',
    nameOz: initial?.nameOz || '',
    descriptionUz: initial?.descriptionUz || '',
    descriptionRu: initial?.descriptionRu || '',
    descriptionOz: initial?.descriptionOz || '',
    state: Number(initial?.state ?? 1),
    photo: null,
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      const payload = { ...values };
      const res = await saveCourse(payload);
      if (res?.resultStatus === 0) {
        toast.success(isEdit ? 'Saqlandi' : 'Yaratildi');
        onSaved?.();
      } else throw new Error('save_failed');
    } catch (e) {
      console.error(e);
      toast.error('Saqlashda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {isEdit ? 'Kursni tahrirlash' : 'Kurs yaratish'}
      </DialogTitle>

      <Formik
        initialValues={initialValues}
        validationSchema={CourseSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, errors, touched, isSubmitting, handleChange, setFieldValue }) => (
          <Form>
            <DialogContent dividers>
              <Stack spacing={3}>
                {/* STATUS + PHOTO */}
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={3}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={Number(values.state) === 1}
                        onChange={(_, checked) =>
                          setFieldValue('state', checked ? 1 : 0)
                        }
                      />
                    }
                    label={
                      Number(values.state) === 1 ? 'Faol' : 'Nofaol'
                    }
                  />

                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                      variant="rounded"
                      sx={{ width: 72, height: 72, borderRadius: 2 }}
                      src={
                        values.photo instanceof File
                          ? URL.createObjectURL(values.photo)
                          : initial?.photo?.startsWith('data:image')
                          ? initial.photo
                          : undefined
                      }
                    />
                    <Box>
                      <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                        Rasm
                      </Typography>
                      <Button variant="outlined" component="label" size="small">
                        Yuklash
                        <input
                          hidden
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.currentTarget.files?.[0] || null;
                            setFieldValue('photo', file);
                          }}
                        />
                      </Button>
                    </Box>
                  </Stack>
                </Stack>

                {/* Tabs */}
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Tabs
                    value={langTab}
                    onChange={(_, v) => setLangTab(v)}
                    variant="scrollable"
                  >
                    <Tab value="uz" label="Lotin" icon={<UzbekistanFlag />} iconPosition="start" />
                    <Tab value="ru" label="Русский" icon={<RussiaFlag />} iconPosition="start" />
                    <Tab value="oz" label="Кирил" icon={<UzbekistanFlag />} iconPosition="start" />
                  </Tabs>
                </Box>

                {/* Forms */}
                {langTab === 'uz' && (
                  <Stack spacing={2}>
                    <TextField
                      name="nameUz"
                      label="Nom (UZ)"
                      value={values.nameUz}
                      onChange={handleChange}
                      error={touched.nameUz && Boolean(errors.nameUz)}
                      helperText={touched.nameUz && errors.nameUz}
                    />
                    <TextField
                      name="descriptionUz"
                      label="Tavsif (UZ)"
                      value={values.descriptionUz}
                      onChange={handleChange}
                      multiline
                      minRows={3}
                    />
                  </Stack>
                )}

                {langTab === 'ru' && (
                  <Stack spacing={2}>
                    <TextField
                      name="nameRU"
                      label="Название (RU)"
                      value={values.nameRU}
                      onChange={handleChange}
                    />
                    <TextField
                      name="descriptionRu"
                      label="Описание (RU)"
                      value={values.descriptionRu}
                      onChange={handleChange}
                      multiline
                      minRows={3}
                    />
                  </Stack>
                )}

                {langTab === 'oz' && (
                  <Stack spacing={2}>
                    <TextField
                      name="nameOz"
                      label="Nom (OZ)"
                      value={values.nameOz}
                      onChange={handleChange}
                    />
                    <TextField
                      name="descriptionOz"
                      label="Tavsif (OZ)"
                      value={values.descriptionOz}
                      onChange={handleChange}
                      multiline
                      minRows={3}
                    />
                  </Stack>
                )}
              </Stack>
            </DialogContent>

            <DialogActions>
              <Button onClick={onClose}>Bekor qilish</Button>
              <Button type="submit" variant="contained" disabled={isSubmitting}>
                Saqlash
              </Button>
            </DialogActions>
          </Form>
        )}
      </Formik>
    </Dialog>
  );
}
