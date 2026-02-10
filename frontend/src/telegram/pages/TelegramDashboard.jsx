import React, { useEffect, useState, useMemo, useCallback } from "react";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import MonetizationOnRoundedIcon from "@mui/icons-material/MonetizationOnRounded";
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  Paper,
  Stack,
  Typography,
  Modal,
  Tabs,
  Tab,
  Badge,
  Chip,
  Divider,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import QrCode2RoundedIcon from "@mui/icons-material/QrCode2Rounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import SearchIcon from "@mui/icons-material/Search";
import MedicalServicesRoundedIcon from '@mui/icons-material/MedicalServicesRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import FormatListBulletedRoundedIcon from '@mui/icons-material/FormatListBulletedRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import ListAltRoundedIcon from '@mui/icons-material/ListAltRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';


import { QRCodeCanvas } from "qrcode.react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../../api/axios";
import TelegramLanguageToggle from "../components/TelegramLanguageToggle";
import useSwipeNavigation from "../hooks/useSwipeNavigation";
import useTelegramViewport from "../hooks/useTelegramViewport";
import { getTelegramLang } from "../utils/language";

const TG_DASH_CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const TG_DASH_CACHE_PREFIX = "tg_dashboard_cache_v1";
const tgDashRuntimeCache = {
  doctors: null,
  services: null,
  topCategories: null,
  categories: null,
};

const readCachedList = (key) => {
  const runtimeEntry = tgDashRuntimeCache[key];
  if (runtimeEntry && Date.now() - runtimeEntry.ts < TG_DASH_CACHE_TTL_MS) {
    return runtimeEntry.data;
  }

  try {
    const raw = sessionStorage.getItem(`${TG_DASH_CACHE_PREFIX}_${key}`);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    const isFresh = parsed?.ts && Date.now() - parsed.ts < TG_DASH_CACHE_TTL_MS;
    if (!isFresh || !Array.isArray(parsed?.data)) {
      sessionStorage.removeItem(`${TG_DASH_CACHE_PREFIX}_${key}`);
      return null;
    }

    tgDashRuntimeCache[key] = parsed;
    return parsed.data;
  } catch (e) {
    return null;
  }
};

const writeCachedList = (key, data) => {
  const payload = {
    ts: Date.now(),
    data: Array.isArray(data) ? data : [],
  };
  tgDashRuntimeCache[key] = payload;
  try {
    sessionStorage.setItem(`${TG_DASH_CACHE_PREFIX}_${key}`, JSON.stringify(payload));
  } catch (e) {
    // ignore storage write errors (quota/private mode)
  }
};

// ===================== UTILS (Smart Search) =====================
const latCyMap = {
  'ch': 'С‡', 'sh': 'С€', 'yo': 'С‘', 'ts': 'С†', 'yu': 'СЋ', 'ya': 'СЏ', "o'": 'Сћ', "g'": 'Т“',
  'a': 'Р°', 'b': 'Р±', 'v': 'РІ', 'g': 'Рі', 'd': 'Рґ', 'e': 'Рµ', 'j': 'Р¶', 'z': 'Р·', 'i': 'Рё',
  'y': 'Р№', 'k': 'Рє', 'l': 'Р»', 'm': 'Рј', 'n': 'РЅ', 'o': 'Рѕ', 'p': 'Рї', 'r': 'СЂ', 's': 'СЃ',
  't': 'С‚', 'u': 'Сѓ', 'f': 'С„', 'x': 'С…', 'СЉ': 'СЉ', 'e': 'СЌ', 'h': 'С…'
};

const cyLatMap = {
  'С‡': 'ch', 'С€': 'sh', 'С‘': 'yo', 'С†': 'ts', 'СЋ': 'yu', 'СЏ': 'ya', 'Сћ': "o'", 'Т“': "g'",
  'Р°': 'a', 'Р±': 'b', 'РІ': 'v', 'Рі': 'g', 'Рґ': 'd', 'Рµ': 'e', 'Р¶': 'j', 'Р·': 'z', 'Рё': 'i',
  'Р№': 'y', 'Рє': 'k', 'Р»': 'l', 'Рј': 'm', 'РЅ': 'n', 'Рѕ': 'o', 'Рї': 'p', 'СЂ': 'r', 'СЃ': 's',
  'С‚': 't', 'Сѓ': 'u', 'С„': 'f', 'С…': 'x', 'СЉ': 'СЉ', 'СЌ': 'e', 'С‹': 'y', 'СЊ': ''
};

const normalizeText = (text) => {
  if (!text) return "";
  let normalized = text.toLowerCase().trim();
  // Common visual/phonetic swaps (h/x, etc.) are handled by mapping multiple chars to same base or loose check
  // But strictly replacing h with x for comparison helps
  normalized = normalized.replace(/h/g, "x");
  return normalized;
};

const smartMatch = (target, search) => {
  if (!target || !search) return false;
  const nTarget = normalizeText(target);
  let nSearch = normalizeText(search);

  // 1. Direct match (Latin-Latin or Cyrillic-Cyrillic)
  if (nTarget.includes(nSearch)) return true;

  // 2. Transliterate Search (Latin -> Cyrillic)
  let transCyr = nSearch;
  // Sort keys by length desc to handle multi-char sequences first
  Object.keys(latCyMap).sort((a, b) => b.length - a.length).forEach(key => {
    transCyr = transCyr.split(key).join(latCyMap[key]);
  });
  if (nTarget.includes(transCyr)) return true;

  // 3. Transliterate Search (Cyrillic -> Latin)
  let transLat = nSearch;
  Object.keys(cyLatMap).sort((a, b) => b.length - a.length).forEach(key => {
    transLat = transLat.split(key).join(cyLatMap[key]);
  });
  // Also normalize the transliterated output (e.g. h->x)
  if (nTarget.includes(normalizeText(transLat))) return true;

  return false;
};


// ===================== STYLES =====================

// Umumiy sahifa
const Page = styled(Box)({
  minHeight: "100dvh",
  overflowY: "auto",
  WebkitOverflowScrolling: "touch",
  background: "#ffffff",
  padding: "20px 16px 110px",
  fontFamily: "'Inter', 'Poppins', system-ui, sans-serif",
  color: "#0f172a",
  maxWidth: 540,
  margin: "0 auto",
});

const getWorkingHoursText = (workingHours, t) => {
  if (!workingHours?.hasHours) {
    return t('tg_dash_working_hours_not_set');
  }
  if (workingHours?.expired) {
    return t('tg_dash_working_hours_ended');
  }
  return t('tg_dash_working_hours_label', { start: workingHours.startTime, end: workingHours.endTime });
};

const weekDaysOrder = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
const weekDayIndexMap = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

const renderWeekDayButtons = (weekDays, selectedDay, onSelect, t) => {
  if (!weekDays?.length) return null;
  const tgDays = t('tg_booking_days', { returnObjects: true });
  return (
    <Stack
      direction="row"
      spacing={0.75}
      justifyContent="center"
      sx={{ mt: 1, px: 1, overflowX: "auto", pb: 0.5 }}
    >
      {weekDaysOrder.map((day) => {
        if (!weekDays.includes(day)) return null;
        const dayIndex = weekDayIndexMap[day];
        const label = Array.isArray(tgDays) ? String(tgDays?.[dayIndex] || "") : "";
        const normalizedLabel = label.trim().replace(/\s+/g, "");
        const shortLabel = normalizedLabel
          ? normalizedLabel.slice(0, 2).toUpperCase()
          : day.slice(0, 2).toUpperCase();
        const active = selectedDay === day;
        return (
          <Button
            key={day}
            size="small"
            variant={active ? "contained" : "outlined"}
            onClick={() => onSelect(day)}
            sx={{
              minWidth: 34,
              height: 34,
              borderRadius: "999px",
              fontWeight: 700,
              fontSize: "0.75rem",
              px: 0,
              color: active ? "#fff" : "#2563eb",
              borderColor: "rgba(37,99,235,0.4)",
              bgcolor: active ? "#2563eb" : "#fff",
              boxShadow: active ? "0 6px 16px rgba(37,99,235,0.25)" : "none",
            }}
          >
            {shortLabel}
          </Button>
        );
      })}
    </Stack>
  );
};

const getDayHoursText = (workingHours, day, t) => {
  if (!workingHours || !day) return t('tg_dash_working_hours_not_set');
  const start = workingHours.dayStartTimes?.[day] || "";
  const end = workingHours.dayEndTimes?.[day] || "";
  if (!start || !end) return t('tg_dash_working_hours_not_set');
  return t('tg_dash_working_hours_label', { start, end });
};

const getExperienceYearsText = (experienceValue, t) => {
  const currentYear = new Date().getFullYear();
  const year = Number(experienceValue);
  if (!Number.isFinite(year) || year <= 1900 || year > currentYear) {
    return t('tg_dash_experience_unknown');
  }
  const years = Math.max(currentYear - year, 0);
  return `${years} ${t('tg_dash_year_suffix')}`;
};

const extractSpecialityName = (description) => {
  if (!description || typeof description !== "string") return "Noma'lum";
  const marker = "||SPECIALITY:";
  const idx = description.indexOf(marker);
  if (idx !== -1) {
    const payload = description.substring(idx + marker.length);
    if (payload) {
      return payload.split("|")[0] || "Noma'lum";
    }
  }
  const parts = description.split("|").filter(Boolean);
  return parts.length ? parts[parts.length - 1] : description;
};

// Header
const Header = styled(Box)({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: 20,
});

// Search Box Style
const LocalSearchBar = styled(Paper)({
  display: "flex",
  alignItems: "center",
  padding: "10px 16px",
  borderRadius: 16,
  background: "#ffffff",
  border: "1px solid rgba(226, 232, 240, 0.8)",
  marginBottom: 16,
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.06)",
  "&:focus-within": {
    borderColor: "#3b82f6",
    boxShadow: "0 15px 35px rgba(59, 130, 246, 0.12)",
    transform: "translateY(-1px)",
  },
});

// BookingCard
const BookingCard = styled(Paper, {
  shouldForwardProp: (prop) => prop !== "paid",
})(({ paid }) => ({
  borderRadius: 12,
  padding: 16,
  marginBottom: 16,
  background: "#ffffff",
  border: paid
    ? "1px solid #3b82f6"
    : "1px solid #e5e7eb",
  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  cursor: paid ? "default" : "pointer",
  transition: "0.2s",
  "&:hover": {
    background: paid ? "#f0f9ff" : "#f9fafb",
  },
}));

// Asosiy tugma
const PrimaryButton = styled(Button)({
  width: "100%",
  borderRadius: 10,
  fontWeight: 700,
  fontSize: "1.05rem",
  textTransform: "none",
  background: "#3b82f6",
  color: "#ffffff",
  "&:hover": {
    background: "#2563eb",
  },
});

// Custom Tab Styles
const roundedTabSx = {
  minHeight: 44,
  borderRadius: "12px",
  textTransform: "none",
  fontWeight: 700,
  fontSize: "0.95rem",
  zIndex: 2,
  color: "#64748b",
  "&.Mui-selected": {
    color: "#3b82f6",
    bgcolor: "#ffffff",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  }
};

const tabsContainerSx = {
  borderRadius: "16px",
  bgcolor: "#f1f5f9",
  p: 0.6,
  minHeight: 48,
  "& .MuiTabs-indicator": { display: "none" },
};

const ALLOWED_TOP_CATEGORY_IDS = new Set(["1", "5"]);

const TopCategoryTabs = ({ categories, lang, selectedId, onToggle }) => {
  if (!categories?.length) return null;

  const filteredCategories = categories.filter((cat) => ALLOWED_TOP_CATEGORY_IDS.has(String(cat.id)));

  if (!filteredCategories.length) return null;

  return (
    <Box
      sx={{
        mb: 2,
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        columnGap: 1,
        rowGap: 0.75,
        px: 1,
        pt: 0.5,
        pb: 0.5,
        overflowX: "hidden",
      }}
    >
      {filteredCategories.map((cat) => {
        const label = lang === "ru" ? cat.nameRu || cat.nameUz : cat.nameUz || cat.nameRu;
        const active = selectedId && String(selectedId) === String(cat.id);

        return (
          <Button
            key={cat.id}
            size="small"
            variant={active ? "contained" : "outlined"}
            onClick={() => onToggle(active ? null : cat.id)}
            sx={{
              borderRadius: "18px",
              width: "100%",
              px: 1.5,
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.78rem",
              whiteSpace: "normal",
              lineHeight: 1.2,
              minHeight: 36,
              bgcolor: active ? "#2563eb" : "#fff",
              color: active ? "#fff" : "#475569",
              borderColor: active ? "#2563eb" : "rgba(148,163,184,0.4)",
              boxShadow: active ? "0 10px 20px rgba(37,99,235,0.25)" : "none",
            }}
          >
            {label}
          </Button>
        );
      })}
    </Box>
  );
};

const ServiceCategoryTabs = ({ categories, selectedId, onToggle }) => {
  if (!categories?.length) return null;

  return (
    <Box
      sx={{
        mb: 2,
        px: 1,
        display: "flex",
        flexWrap: "wrap",
        gap: 1,
      }}
    >
      {categories.map((cat) => {
        const active = selectedId && String(selectedId) === String(cat.id);
        return (
          <Button
            key={cat.id}
            size="small"
            variant={active ? "contained" : "outlined"}
            onClick={() => onToggle(active ? null : cat.id)}
            sx={{
              borderRadius: "10px",
              px: 1.4,
              minHeight: 32,
              textTransform: "none",
              fontWeight: 700,
              fontSize: "0.8rem",
              lineHeight: 1.2,
              color: active ? "#fff" : "#0f766e",
              bgcolor: active ? "#0f9bb7" : "#fff",
              borderColor: active ? "#0f9bb7" : "rgba(15,118,110,0.35)",
              boxShadow: active ? "0 8px 18px rgba(15,155,183,0.25)" : "none",
            }}
          >
            {cat.label}
          </Button>
        );
      })}
    </Box>
  );
};


// ===================== QR MODAL =====================
const QrModal = ({ open, onClose, bookingId }) => {
  const { t } = useTranslation();

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{
        position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        width: { xs: "92%", sm: 380 }, maxWidth: 420, bgcolor: "#ffffff", borderRadius: "32px",
        p: { xs: 3, sm: 4 }, textAlign: "center", boxShadow: "0 32px 90px rgba(0,0,0,0.28)",
        border: "1px solid rgba(139,92,246,0.12)",
      }}>
        <Box sx={{ height: 6, borderRadius: "30px 30px 0 0", background: "linear-gradient(90deg, #8b5cf6, #ec4899, #10b981)", position: "absolute", top: 0, left: 0, right: 0 }} />
        <Typography fontWeight={900} fontSize={{ xs: "1.55rem", sm: "1.75rem" }} color="#1e293b" mb={1.5}>{t('tg_qr_title')}</Typography>
        <Box sx={{ position: "relative", display: "inline-block", p: 4, borderRadius: "50%", background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)", boxShadow: "inset 0 10px 30px rgba(0,0,0,0.08), 0 20px 50px rgba(139,92,246,0.2)", mb: 3 }}>
          <Box sx={{ position: "absolute", inset: 8, borderRadius: "50%", background: "#fff" }} />
          <Box sx={{ position: "relative", zIndex: 2, p: 3, bgcolor: "#fff", borderRadius: 28, boxShadow: "0 12px 35px rgba(0,0,0,0.15)" }}>
            <QRCodeCanvas value={`${bookingId}`} size={220} level="H" includeMargin={false} imageSettings={{ src: "https://api.mctac.uz/logo_main.png", height: 48, width: 48, excavate: true, opacity: 1 }} />
          </Box>
        </Box>
        <Typography fontSize="1.1rem" color="#64748b" mb={1} fontWeight={600}>{t('tg_qr_subtitle')}</Typography>
        <Typography fontSize="0.95rem" color="#94a3b8" mb={4}>{t('tg_qr_tip')}</Typography>
        <Button onClick={onClose} variant="contained" fullWidth size="large" sx={{ py: 2.2, borderRadius: 2, fontWeight: 900, fontSize: "1.15rem", textTransform: "none" }}>{t('tg_qr_close')}</Button>
        <Typography fontSize="0.75rem" color="#cbd5e1" mt={3} fontWeight={500}>Hadicha Medical В© 2025</Typography>
      </Box>
    </Modal>
  );
};

// ===================== IMAGE PREVIEW MODAL (shifokor rasmini katta ko'rsatish) =====================
const ImagePreviewModal = ({ open, onClose, src, name, doctor, onSelect, doctorOnlineDaysMap }) => {
  const { t } = useTranslation();
  const [selectedDay, setSelectedDay] = useState(null);
  const closeLabel = t('tg_preview_close');
  const selectLabel = t('tg_preview_select');
  const onlineDaysForDoctor = doctor ? doctorOnlineDaysMap?.[doctor.id] : null;
  const modalWeekDays = useMemo(() => {
    const baseDays = doctor?.workingHours?.weekDays || [];
    if (!onlineDaysForDoctor) return baseDays;
    return baseDays.filter((day) => Number(onlineDaysForDoctor?.[day]) === 1);
  }, [doctor, onlineDaysForDoctor]);

  useEffect(() => {
    if (!open || !doctor) return;
    const available = modalWeekDays;
    const first = weekDaysOrder.find((d) => available.includes(d)) || null;
    setSelectedDay(first);
  }, [open, doctor, modalWeekDays]);

  if (!src || !doctor) return null;

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        onClick={onClose}
        sx={{
          position: "fixed",
          inset: 0,
          bgcolor: "rgba(0,0,0,0.85)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          p: 2,
          zIndex: 1300,
        }}
      >
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{
            maxWidth: "95vw",
            maxHeight: "90vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
          }}
        >
          <Box
            sx={{
              width: "100%",
              background: "linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)",
              borderRadius: 4,
              p: 3,
              pt: 6,
              boxShadow: "0 30px 70px rgba(15,23,42,0.32)",
              textAlign: "center",
              position: "relative",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: -50,
                left: "50%",
                transform: "translateX(-50%)",
                width: 110,
                height: 110,
                borderRadius: "999px",
                background: "linear-gradient(135deg, #60a5fa, #38bdf8)",
                p: 0.6,
                boxShadow: "0 16px 40px rgba(37,99,235,0.35)",
              }}
            >
              <Box
                component="img"
                src={src}
                alt={name || ""}
                sx={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "999px",
                  objectFit: "cover",
                  background: "#fff",
                }}
              />
            </Box>

            <Typography fontSize="1.55rem" fontWeight={800} color="#0f172a">
              {name || t('tg_dash_no_result')}
            </Typography>
            <Typography fontSize="1rem" color="#475569" sx={{ mt: 0.5 }}>
              {doctor.specialityName || t('tg_dash_speciality_unknown')}
            </Typography>

            <Divider sx={{ my: 2, borderColor: "rgba(15,23,42,0.08)" }} />

            <Stack direction="row" spacing={1} alignItems="center" justifyContent="center" sx={{ mb: 1 }}>
              <StarRoundedIcon sx={{ color: "#facc15", fontSize: 20 }} />
              <Typography variant="body2" fontWeight={600} color="#0f172a">
                {t('tg_dash_experience_label')}: {getExperienceYearsText(doctor.experience, t)}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
              <CalendarMonthRoundedIcon sx={{ color: "#0ea5e9", fontSize: 20 }} />
              <Typography variant="body2" color="#0f172a">
                {t('tg_dash_today_label')}: {getWorkingHoursText(doctor.workingHours, t)}
              </Typography>
            </Stack>

            <Typography variant="caption" color="#475569" sx={{ mt: 2, letterSpacing: 0.5 }}>
              {t('tg_dash_week_schedule')}
            </Typography>
            {renderWeekDayButtons(modalWeekDays, selectedDay, setSelectedDay, t)}
            {selectedDay && (
              <Typography variant="body2" color="#0f172a" sx={{ mt: 1, fontWeight: 600 }}>
                {getDayHoursText(doctor.workingHours, selectedDay, t)}
              </Typography>
            )}

            <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
              <Button
                variant="contained"
                onClick={onClose}
                fullWidth
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  bgcolor: "#f8fafc",
                  color: "#0f172a",
                  py: 1.2,
                  "&:hover": { bgcolor: "#eff6ff" },
                }}
              >
                {closeLabel}
              </Button>
              {onSelect && (
                <Button
                  variant="contained"
                  onClick={() => {
                    onSelect();
                    onClose();
                  }}
                  fullWidth
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                    bgcolor: "#3b82f6",
                    color: "#fff",
                    py: 1.2,
                    "&:hover": { bgcolor: "#2563eb" },
                  }}
                >
                  {selectLabel}
                </Button>
              )}
            </Stack>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

// ===================== DELETE CONFIRM MODAL =====================
const DeleteConfirmModal = ({ open, onClose, onConfirm, booking }) => {
  const { t } = useTranslation();
  const doctorName = booking?.doctor ? `${booking.doctor.lastname} ${booking.doctor.firstname}`.trim() : "Shifokor";
  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "calc(100% - 32px)",
          maxWidth: 360,
          bgcolor: "background.paper",
          borderRadius: 3,
          boxShadow: "0 24px 48px rgba(0,0,0,0.2)",
          p: 2.5,
          textAlign: "center",
          outline: "none",
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            bgcolor: "rgba(239,68,68,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          }}
        >
          <DeleteRoundedIcon sx={{ fontSize: 28, color: "#ef4444" }} />
        </Box>
        <Typography fontWeight={700} fontSize="1.1rem" color="#1e293b" mb={0.75} sx={{ lineHeight: 1.3 }}>
          {t('tg_delete_title')}
        </Typography>
        <Typography color="#64748b" fontSize="0.95rem" mb={1} noWrap sx={{ overflow: "hidden", textOverflow: "ellipsis", px: 1 }}>
          {doctorName}
        </Typography>
        <Typography fontSize="0.875rem" color="#475569" mb={2.5} sx={{ lineHeight: 1.5, px: 0.5 }}>
          {t('tg_delete_text')}
        </Typography>
        <Stack direction="row" spacing={1.5} justifyContent="center">
          <Button
            onClick={onClose}
            size="medium"
            sx={{
              flex: 1,
              minWidth: 0,
              py: 1.25,
              borderRadius: 2.5,
              fontWeight: 600,
              fontSize: "0.9rem",
              textTransform: "none",
              whiteSpace: "nowrap",
              bgcolor: "#f1f5f9",
              color: "#475569",
              border: "1px solid #e2e8f0",
              "&:hover": { bgcolor: "#e2e8f0" },
            }}
          >
            {t('tg_delete_cancel')}
          </Button>
          <Button
            onClick={() => { onConfirm(); onClose(); }}
            variant="contained"
            size="medium"
            sx={{
              flex: 1,
              minWidth: 0,
              py: 1.25,
              borderRadius: 2.5,
              fontWeight: 600,
              fontSize: "0.9rem",
              textTransform: "none",
              whiteSpace: "nowrap",
              bgcolor: "#dc2626",
              color: "white",
              boxShadow: "0 2px 8px rgba(220,38,38,0.35)",
              "&:hover": { bgcolor: "#b91c1c", boxShadow: "0 4px 12px rgba(220,38,38,0.4)" },
            }}
          >
            {t('tg_delete_confirm')}
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
};

// ===================== MAIN COMPONENT =====================
export default function TelegramDashboard() {
  const navigate = useNavigate();
  const { i18n, t } = useTranslation();
  useSwipeNavigation();
  useTelegramViewport();

  const lang = getTelegramLang(i18n.language);

  // UserData va token tekshiruvi
  useEffect(() => {
    const userData = localStorage.getItem("userData");
    const token = localStorage.getItem("token");
    const isTelegramUser = localStorage.getItem("telegramUser");
    if (!userData || !token || !isTelegramUser) {
      navigate("/telegram/login");
      return;
    }
  }, [navigate]);



  // State mgmt
  const [mainTab, setMainTab] = useState(() => {
    const saved = sessionStorage.getItem("tg_dashboard_main_tab");
    return saved ? parseInt(saved, 10) : 0;
  });
  const [serviceSubTab, setServiceSubTab] = useState(() => {
    const saved = sessionStorage.getItem("tg_dashboard_sub_tab");
    return saved ? parseInt(saved, 10) : 0;
  });
  const [doctorViewMode, setDoctorViewMode] = useState("grid"); // 'list' | 'grid' вЂ” default: card (grid)

  const [doctors, setDoctors] = useState(() => readCachedList("doctors") || []);
  const [servicesList, setServicesList] = useState(() => readCachedList("services") || []);
  const [topCategories, setTopCategories] = useState(() => readCachedList("topCategories") || []);
  const [categories, setCategories] = useState(() => readCachedList("categories") || []);
  const [doctorOnlineDaysMap, setDoctorOnlineDaysMap] = useState({});
  const [selectedTopCategoryId, setSelectedTopCategoryId] = useState(null);
  const [selectedServiceCategoryId, setSelectedServiceCategoryId] = useState(null);
  const [loadingDoctors, setLoadingDoctors] = useState(() => (readCachedList("doctors") || []).length === 0);
  const [loadingServices, setLoadingServices] = useState(() => (readCachedList("services") || []).length === 0);

  // Persist Tab State
  useEffect(() => {
    sessionStorage.setItem("tg_dashboard_main_tab", mainTab);
  }, [mainTab]);

  useEffect(() => {
    sessionStorage.setItem("tg_dashboard_sub_tab", serviceSubTab);
  }, [serviceSubTab]);

  // Search
  const [localSearch, setLocalSearch] = useState("");
  const handleTopCategoryToggle = useCallback((id) => {
    setSelectedTopCategoryId((prev) => (prev && String(prev) === String(id) ? null : id));
    setSelectedServiceCategoryId(null);
  }, []);
  const handleServiceCategoryToggle = useCallback((id) => {
    setSelectedServiceCategoryId((prev) => (prev && String(prev) === String(id) ? null : id));
  }, []);

  // Fetch doctor online weekdays map (DoctorOnlineWorkingDay)
  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await api.post("/api/doctor-online-days/getAll", {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.resultCode === 0 && Array.isArray(res.data?.data)) {
          const map = {};
          res.data.data.forEach((row) => {
            const userId = row?.userId;
            if (!userId) return;
            map[userId] = {
              monday: Number(row?.monday) === 1 ? 1 : 0,
              tuesday: Number(row?.tuesday) === 1 ? 1 : 0,
              wednesday: Number(row?.wednesday) === 1 ? 1 : 0,
              thursday: Number(row?.thursday) === 1 ? 1 : 0,
              friday: Number(row?.friday) === 1 ? 1 : 0,
              saturday: Number(row?.saturday) === 1 ? 1 : 0,
              sunday: Number(row?.sunday) === 1 ? 1 : 0,
            };
          });
          setDoctorOnlineDaysMap(map);
        } else {
          setDoctorOnlineDaysMap({});
        }
      } catch (err) {
        console.error("Error fetching doctor online weekdays", err);
        setDoctorOnlineDaysMap({});
      }
    })();
  }, []);

  // Bookings
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrId, setQrId] = useState(null);
  const [statusTabValue, setStatusTabValue] = useState(0); // 0: Pending, 1: Paid
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState(null);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [imagePreviewSrc, setImagePreviewSrc] = useState("");
  const [imagePreviewName, setImagePreviewName] = useState("");
  const [imagePreviewDoctor, setImagePreviewDoctor] = useState(null);

  // Load Bookings
  useEffect(() => {
    (async () => {
      try {
        const user = JSON.parse(localStorage.getItem("userData") || "{}");
        const token = localStorage.getItem("token");
        if (!user.id) return;
        const res = await api.post("/api/booking/getAllByPatientId", { patientId: user.id }, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.resultCode === 0) setBookings(res.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setBookingsLoading(false);
      }
    })();
  }, []);

  // Fetch Doctors
  useEffect(() => {
    const cachedDoctors = readCachedList("doctors");
    if (Array.isArray(cachedDoctors) && cachedDoctors.length) {
      setDoctors(cachedDoctors);
      setLoadingDoctors(false);
      return;
    }

    (async () => {
      setLoadingDoctors(true);
      try {
        const token = localStorage.getItem("token");
        const res = await api.post("/api/doctor/search", {
          searchingText: "",
          doctorType: "hybrid,online"
        }, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.resultCode === 0) {
          const normalized = res.data.data.map((d) => ({
            id: d.id,
            firstname: d.firstname,
            lastname: d.lastname,
            fullname: `${d.firstname} ${d.lastname}`,
            doctorName: `${d.firstname} ${d.lastname}`,
            specialityName: extractSpecialityName(d.description),
            experience: d.experience,
            workingHours: d.workingHours,
            photo: d.photo || "",
          }));
          setDoctors(normalized);
          writeCachedList("doctors", normalized);
        }
      } catch (e) {
        console.error("Error fetching doctors", e);
      } finally {
        setLoadingDoctors(false);
      }
    })();
  }, []);

  // Fetch Services
  useEffect(() => {
    if (serviceSubTab === 1 && servicesList.length === 0) {
      const cachedServices = readCachedList("services");
      if (Array.isArray(cachedServices) && cachedServices.length) {
        setServicesList(cachedServices);
        setLoadingServices(false);
        return;
      }

      (async () => {
        setLoadingServices(true);
        try {
          const token = localStorage.getItem("token");
          const res = await api.post("/api/lowcat/all", {}, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.data.resultCode === 0) {
            const filtered = res.data.data.filter(s => s.show === 1);
            setServicesList(filtered);
            writeCachedList("services", filtered);
          }
        } catch (e) {
          console.error("Error fetching services", e);
        } finally {
          setLoadingServices(false);
        }
      })();
    }
  }, [serviceSubTab, servicesList.length]);

  // Fetch top categories for service tabs
  useEffect(() => {
    const cachedTopCategories = readCachedList("topCategories");
    if (Array.isArray(cachedTopCategories) && cachedTopCategories.length) {
      setTopCategories(cachedTopCategories);
      return;
    }

    (async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await api.post("/api/topcat/all", {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.resultCode === 0) {
          const filteredTop = res.data.data?.filter((cat) => cat.show === 1) || [];
          setTopCategories(filteredTop);
          writeCachedList("topCategories", filteredTop);
        }
      } catch (err) {
        console.error("Error fetching top categories", err);
      }
    })();
  }, []);

  // Fetch pod categories for service tabs
  useEffect(() => {
    const cachedCategories = readCachedList("categories");
    if (Array.isArray(cachedCategories) && cachedCategories.length) {
      setCategories(cachedCategories);
      return;
    }

    (async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await api.post("/api/cat/all", {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.resultCode === 0) {
          const allCategories = Array.isArray(res.data?.data) ? res.data.data : [];
          setCategories(allCategories);
          writeCachedList("categories", allCategories);
        }
      } catch (err) {
        console.error("Error fetching categories", err);
      }
    })();
  }, []);



  const pendingBookings = useMemo(() => bookings.filter(b => b.statusPayment !== 1 && new Date(b.startTime) > new Date()), [bookings]);
  const paidBookings = useMemo(() => bookings.filter(b => b.statusPayment === 1 && new Date(b.startTime) > new Date()), [bookings]);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return { date: "-", time: "-" };
    const d = new Date(dateStr);
    return {
      date: `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`,
      time: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
  };

  const openDeleteConfirm = (booking) => { setBookingToDelete(booking); setDeleteConfirmOpen(true); };

  const confirmDelete = async () => {
    if (!bookingToDelete) return;
    setDeletingId(bookingToDelete.id);
    try {
      const token = localStorage.getItem("token");
      const res = await api.post("/api/booking/delete", {
        id: bookingToDelete.id,
        description: "Foydalanuvchi tomonidan bekor qilingan"
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.resultCode === 0) {
        setBookings(prev => prev.filter(b => b.id !== bookingToDelete.id));
      }
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setDeletingId(null);
      setBookingToDelete(null);
      setDeleteConfirmOpen(false);
    }
  };

  const filteredDoctors = useMemo(() => {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    const userLogin = user.login || "";
    const RESTRICTED_DOCTOR_ID = "cacc445a-a1dc-4651-9002-fed7c0ccb6dd";
    const AUTHORIZED_USER_LOGIN = "998931792019";

    let list = !localSearch ? doctors : doctors.filter(doc => smartMatch(doc.fullname, localSearch));

    // Visibility restriction logic
    if (userLogin !== AUTHORIZED_USER_LOGIN) {
      list = list.filter(doc => String(doc.id) !== RESTRICTED_DOCTOR_ID);
    }

    return [...list].sort((a, b) => (a.fullname || "").localeCompare(b.fullname || "", undefined, { sensitivity: "base" }));
  }, [doctors, localSearch]);

  const serviceCategoryTabs = useMemo(() => {
    const categoryNameById = new Map(
      categories.map((cat) => [String(cat.id), lang === "ru" ? (cat.nameRu || cat.nameUz) : (cat.nameUz || cat.nameRu)])
    );

    const list = servicesList.filter((svc) => {
      const topId = String(svc.topCategoryId || "");
      if (!ALLOWED_TOP_CATEGORY_IDS.has(topId)) return false;
      if (!selectedTopCategoryId) return true;
      return topId === String(selectedTopCategoryId);
    });

    const byCategory = new Map();
    list.forEach((svc) => {
      const categoryId = svc?.categoryId;
      if (categoryId === null || categoryId === undefined || categoryId === "") return;
      const key = String(categoryId);
      if (byCategory.has(key)) return;
      const labelFromCategory = categoryNameById.get(key);
      const labelFallback = lang === "ru"
        ? svc.categoryNameRu || svc.categoryNameUz
        : svc.categoryNameUz || svc.categoryNameRu;
      byCategory.set(key, {
        id: key,
        label: labelFromCategory || labelFallback || key,
      });
    });

    return Array.from(byCategory.values()).sort((a, b) =>
      String(a.label || "").localeCompare(String(b.label || ""), lang === "ru" ? "ru" : "uz", { sensitivity: "base" })
    );
  }, [categories, servicesList, lang, selectedTopCategoryId]);

  useEffect(() => {
    if (!selectedServiceCategoryId) return;
    const exists = serviceCategoryTabs.some((cat) => String(cat.id) === String(selectedServiceCategoryId));
    if (!exists) {
      setSelectedServiceCategoryId(null);
    }
  }, [serviceCategoryTabs, selectedServiceCategoryId]);

  const filteredServices = useMemo(() => {
    let list = servicesList.filter((svc) => ALLOWED_TOP_CATEGORY_IDS.has(String(svc.topCategoryId || "")));

    if (selectedTopCategoryId) {
      list = list.filter((svc) => String(svc.topCategoryId) === String(selectedTopCategoryId));
    }

    if (selectedServiceCategoryId) {
      list = list.filter((svc) => String(svc.categoryId) === String(selectedServiceCategoryId));
    }

    if (!localSearch) {
      return list;
    }

    return list.filter((svc) => {
      const name = lang === "ru" ? svc.nameRu : svc.nameUz;
      return smartMatch(name, localSearch);
    });
  }, [servicesList, localSearch, lang, selectedTopCategoryId, selectedServiceCategoryId]);

  const renderBookingCard = (b) => {
    const paid = b.statusPayment === 1;
    const { date, time } = formatDateTime(b.startTime);
    const doctorName = b.doctor ? `${b.doctor.lastname} ${b.doctor.firstname}`.trim() : "Shifokor";
    const categories = b.categories || {};
    const langKey = lang === "uz" ? "nameUz" : "nameRu";
    const topCat = categories.topCategory?.[langKey];
    const lowCat = categories.lowCategory?.[langKey];
    const priceText = `${Number(b.price).toLocaleString()} ${t('tg_dash_sum')}`;

    return (
      <BookingCard key={b.id} paid={paid} onClick={() => !paid && navigate("/telegram/booking/accept", { state: { booking: b } })}>
        <Stack direction="row" alignItems="center" spacing={2} mb={1} sx={{ width: "100%", flexWrap: "nowrap", overflow: "hidden" }}>
          <Avatar sx={{ width: 54, height: 54, bgcolor: paid ? "#10b981" : "#1976d2", fontWeight: 900, flexShrink: 0 }}>{doctorName[0]}</Avatar>
          <Box flex={1} minWidth={0}>
            <Typography fontWeight={900} fontSize="1.15rem" color="#1e293b" sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doctorName}</Typography>
            <Typography fontSize="0.87rem" color="#64748b" sx={{ mt: 0.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{lang === "ru" ? b.specialityNameRu : b.specialityNameUz}</Typography>
          </Box>
          <Box onClick={(e) => e.stopPropagation()} sx={{ flexShrink: 0 }}>
            {paid ? (
              <IconButton onClick={() => { setQrId(b.id); setQrOpen(true); }} sx={{ width: 48, height: 48, bgcolor: "rgba(34, 197, 94, 0.1)", border: "1.8px solid rgba(34, 197, 94, 0.25)", color: "#16a34a", borderRadius: "14px", backdropFilter: "blur(4px)", boxShadow: "0 4px 18px rgba(34, 197, 94, 0.15)", transition: "all .25s", display: "flex", alignItems: "center", justifyContent: "center", "&:hover": { bgcolor: "rgba(34, 197, 94, 0.18)", borderColor: "#16a34a", transform: "translateY(-3px) scale(1.05)", boxShadow: "0 10px 22px rgba(34, 197, 94, 0.3)" } }}>
                <QrCode2RoundedIcon sx={{ fontSize: 26 }} />
              </IconButton>
            ) : (
              <IconButton onClick={() => openDeleteConfirm(b)} disabled={deletingId === b.id} sx={{ width: 48, height: 48, bgcolor: "rgba(239, 68, 68, 0.1)", border: "1.8px solid rgba(239, 68, 68, 0.25)", color: "#ef4444", borderRadius: "14px", backdropFilter: "blur(4px)", boxShadow: "0 4px 18px rgba(239, 68, 68, 0.15)", transition: "all .25s", display: "flex", alignItems: "center", justifyContent: "center", "&:hover": { bgcolor: "rgba(239, 68, 68, 0.18)", borderColor: "#ef4444", transform: "translateY(-3px) scale(1.05)", boxShadow: "0 10px 22px rgba(239, 68, 68, 0.3)" }, opacity: deletingId === b.id ? 0.6 : 1 }}>
                {deletingId === b.id ? <CircularProgress size={24} thickness={4} sx={{ color: "#ef4444" }} /> : <DeleteRoundedIcon sx={{ fontSize: 26 }} />}
              </IconButton>
            )}
          </Box>
        </Stack>
        <Box mb={1}>
          <Box sx={{ display: "flex", alignItems: "center", fontSize: "0.85rem", color: "#64748b", gap: "5px" }}>
            <CalendarMonthRoundedIcon sx={{ fontSize: 16 }} /><span>{date}</span><span style={{ opacity: 0.6 }}>|</span>
            <AccessTimeRoundedIcon sx={{ fontSize: 16 }} /><span>{time}</span><span style={{ opacity: 0.6 }}>|</span>
            <MonetizationOnRoundedIcon sx={{ fontSize: 16 }} /><span>{priceText?.toLocaleString("uz-UZ")}</span>
          </Box>
        </Box>
        {(topCat || lowCat) && (
          <Box sx={{ fontSize: "0.9rem", fontWeight: 600, color: "#475569", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", mb: 1, textAlign: "center", width: "100%", display: "block" }}>{topCat}{topCat && lowCat && (<span style={{ margin: "0 6px", color: "#94a3b8" }}>в†’</span>)}{lowCat}</Box>
        )}
        {!paid && (
          <Button fullWidth variant="contained" size="large" onClick={(e) => { e.stopPropagation(); navigate("/telegram/booking/accept", { state: { booking: b } }); }} sx={{ borderRadius: 2, py: 0.8, fontWeight: 700, fontSize: "0.8rem" }}>{t('tg_dash_pay')} - {priceText}</Button>
        )}
        {paid && (
          <Button fullWidth variant="contained" size="large" onClick={(e) => { e.stopPropagation(); window.open("https://yandex.uz/maps/org/234831067465/?ll=69.334067%2C41.293999&z=16", "_blank"); }} startIcon={<LocationOnRoundedIcon />} sx={{ borderRadius: 2, py: 1, fontWeight: 700, fontSize: "0.9rem", background: "linear-gradient(120deg,#0d6efd,#2563eb)", boxShadow: "0 10px 25px rgba(37,99,235,0.35)", textTransform: "none" }}>{t('tg_dash_loc')}</Button>
        )}
      </BookingCard>
    );
  };

  return (
    <Page>
      <Header>
        <Typography
          fontSize={{ xs: "1.5rem", sm: "1.9rem" }}
          fontWeight={900}
          color="#4f46e5"
          noWrap
          sx={{ lineHeight: 1.1, minWidth: 0 }}
        >
          Hadicha Medical
        </Typography>

        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              height: 40,
              px: 1,
              borderRadius: "12px",
              backgroundColor: "#ffffff",
              border: "1px solid rgba(148,163,184,0.25)",
              boxShadow: "0 10px 22px rgba(0,0,0,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src="/logo_main.png"
              alt="Hadicha Medical"
              sx={{
                width: 28,
                height: 28,
                objectFit: "contain",
              }}
            />
          </Box>

          <TelegramLanguageToggle
            sx={{
              height: 40,
              minWidth: 54,
              px: 1.2,
              py: 0.6,
              borderRadius: "12px",
              border: "1px solid rgba(148,163,184,0.25)",
              boxShadow: "0 10px 22px rgba(0,0,0,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          />
        </Stack>
      </Header>

      {/* Main Tabs (Top Level) */}
      <Tabs
        value={mainTab}
        onChange={(e, v) => {
          setMainTab(v);
          setLocalSearch("");
        }}
        variant="fullWidth"
        sx={{
          ...tabsContainerSx,
          mb: 1,
          "& .MuiTab-root": roundedTabSx
        }}
      >
        <Tab icon={<MedicalServicesRoundedIcon sx={{ fontSize: 20, mr: 1 }} />} iconPosition="start" label={t('tg_dash_tab_services')} />
        <Tab icon={<AssignmentRoundedIcon sx={{ fontSize: 20, mr: 1 }} />} iconPosition="start" label={t('tg_dash_tab_status')} />
      </Tabs>

      {/* SERVICES TAB CONTENT */}
      {mainTab === 0 && (
        <Box>
          {/* SUB TABS ROW + VIEW TOGGLE */}
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <Box flex={1}>
              <Tabs
                value={serviceSubTab}
                onChange={(e, v) => {
                  setServiceSubTab(v);
                  setLocalSearch("");
                }}
                sx={{
                  ...tabsContainerSx,
                  minHeight: 40,
                  "& .MuiTab-root": {
                    ...roundedTabSx,
                    minHeight: 36,
                    flex: 1,
                    fontSize: "0.9rem",
                    borderRadius: "10px",
                    mr: "9px"
                  },
                  "& .MuiTab-root:last-of-type": {
                    mr: 0
                  }
                }}
              >
                <Tab label={t('tg_dash_subtab_doctors')} icon={<PersonRoundedIcon sx={{ fontSize: 18, mr: 0.5 }} />} iconPosition="start" />
                <Tab label={t('tg_dash_subtab_services')} icon={<ListAltRoundedIcon sx={{ fontSize: 18, mr: 0.5 }} />} iconPosition="start" />
              </Tabs>
            </Box>

            {/* VIEW TOGGLE (Only for Doctors) */}
            {serviceSubTab === 0 && (
              <Stack direction="row" bgcolor="#f1f5f9" p={0.5} borderRadius="12px">
                <IconButton size="small" onClick={() => setDoctorViewMode("list")} sx={{ borderRadius: "8px", bgcolor: doctorViewMode === "list" ? "#fff" : "transparent", boxShadow: doctorViewMode === "list" ? "0 2px 5px rgba(0,0,0,0.05)" : "none" }}>
                  <FormatListBulletedRoundedIcon fontSize="small" color={doctorViewMode === "list" ? "primary" : "inherit"} />
                </IconButton>
                <IconButton size="small" onClick={() => setDoctorViewMode("grid")} sx={{ borderRadius: "8px", bgcolor: doctorViewMode === "grid" ? "#fff" : "transparent", boxShadow: doctorViewMode === "grid" ? "0 2px 5px rgba(0,0,0,0.05)" : "none" }}>
                  <GridViewRoundedIcon fontSize="small" color={doctorViewMode === "grid" ? "primary" : "inherit"} />
                </IconButton>
              </Stack>
            )}
          </Stack>

          {/* SEARCH BAR (For both nested tabs) */}
          <LocalSearchBar>
            <InputBase
              fullWidth
              placeholder={t('tg_dash_search_placeholder')}
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              sx={{ ml: 0.5, fontSize: "1rem", fontWeight: 500 }}
            />
            <SearchIcon sx={{ color: "#94a3b8", fontSize: 24, ml: 1 }} />
          </LocalSearchBar>

          {/* DOCTORS LIST */}
          {serviceSubTab === 0 && (
            <Box>
              {loadingDoctors ? (
                <Box py={4} textAlign="center"><CircularProgress /></Box>
              ) : filteredDoctors.length === 0 ? (
                <Typography textAlign="center" color="#94a3b8" py={4}>{t('tg_dash_no_doctors')}</Typography>
              ) : (
                <Box sx={doctorViewMode === "grid" ? { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 2 } : {}}>
                  {filteredDoctors.map(doc => {
                    // Simple gender check based on name ending (heuristic)
                    const isFemale = doc.firstname?.slice(-1) === 'a' || doc.firstname?.slice(-1) === 'o' || doc.firstname?.toLowerCase().includes("gul");
                    // Random variation for official look (blue/slate/teal)
                    const avatarBg = isFemale ? "#fce7f3" : "#e0f2fe";
                    const avatarColor = isFemale ? "#db2777" : "#0284c7";
                    const specialtyLabel = doc.specialityName?.trim() ? doc.specialityName : t('tg_dash_speciality_unknown');

                    const GenderAvatar = () => (
                      <Avatar src={doc.photo} sx={{ width: doctorViewMode === "grid" ? 70 : 56, height: doctorViewMode === "grid" ? 70 : 56, bgcolor: avatarBg, color: avatarColor, fontSize: "1.5rem", fontWeight: 700 }}>
                        {!doc.photo && (
                          <svg width="60%" height="60%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z" fill="currentColor" />
                          </svg>
                        )}
                      </Avatar>
                    );

                    const openImagePreview = (e) => {
                      if (doc.photo) {
                        e.stopPropagation();
                        setImagePreviewSrc(doc.photo);
                        setImagePreviewName(doc.fullname);
                        setImagePreviewDoctor(doc);
                        setImagePreviewOpen(true);
                      }
                    };

                    if (doctorViewMode === "list") {
                      // VARIATION 1: LIST
                      return (
                        <Paper key={doc.id}
                          onClick={() => navigate("/telegram/booking", { state: { doctor: doc } })}
                          sx={{
                            p: 2, mb: 1.5, borderRadius: 3,
                            display: "flex", alignItems: "center", gap: 2,
                            cursor: "pointer", boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
                            transition: "0.2s", "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 20px rgba(0,0,0,0.12)" }
                          }}
                        >
                          <Box
                            onClick={openImagePreview}
                            sx={{ cursor: doc.photo ? "pointer" : "default", flexShrink: 0 }}
                          >
                            <GenderAvatar />
                          </Box>
                          <Box flex={1}>
                            <Typography fontWeight={700} color="#1e293b">{doc.fullname}</Typography>
                            <Typography fontSize="0.85rem" color="#64748b">{specialtyLabel}</Typography>
                            <Typography fontSize="0.75rem" color="#94a3b8">{getWorkingHoursText(doc.workingHours, t)}</Typography>
                          </Box>
                          <ArrowForwardIosRoundedIcon sx={{ fontSize: 16, color: "#cbd5e1" }} />
                        </Paper>
                      );
                    } else {
                      // VARIATION 2: GRID
                      const isLongName = doc.fullname.length > 20;
                      return (
                        <Paper key={doc.id}
                          onClick={() => navigate("/telegram/booking", { state: { doctor: doc } })}
                          sx={{
                            p: 2, borderRadius: 4,
                            display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
                            cursor: "pointer", boxShadow: "0 6px 18px rgba(0,0,0,0.07)",
                            transition: "0.2s",
                            height: 190, // Fixed height
                            justifyContent: "center",
                            "&:hover": { transform: "translateY(-4px)", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }
                          }}
                        >
                          <Box mb={2} onClick={openImagePreview} sx={{ cursor: doc.photo ? "pointer" : "default" }}>
                            <GenderAvatar />
                          </Box>
                          <Typography
                            fontWeight={700}
                            fontSize={isLongName ? "0.85rem" : "0.95rem"}
                            lineHeight={1.2}
                            mb={0.5}
                            color="#1e293b"
                            sx={{
                              display: "-webkit-box",
                              overflow: "hidden",
                              WebkitBoxOrient: "vertical",
                              WebkitLineClamp: 2,
                              minHeight: isLongName ? "2.1em" : "2.3em"
                            }}
                          >
                            {doc.fullname}
                          </Typography>
                          <Typography
                            fontSize="0.75rem"
                            color="#64748b"
                            sx={{
                              display: "-webkit-box",
                              overflow: "hidden",
                              WebkitBoxOrient: "vertical",
                              WebkitLineClamp: 1
                            }}
                          >
                            {specialtyLabel}
                          </Typography>
                          <Typography fontSize="0.7rem" color="#94a3b8">{getWorkingHoursText(doc.workingHours, t)}</Typography>
                        </Paper>
                      );
                    }
                  })}
                </Box>
              )}
            </Box>
          )}

          {/* SERVICES LIST */}
          {serviceSubTab === 1 && (
            <>
              <TopCategoryTabs
                categories={topCategories}
                lang={lang}
                selectedId={selectedTopCategoryId}
                onToggle={handleTopCategoryToggle}
              />
              <ServiceCategoryTabs
                categories={serviceCategoryTabs}
                selectedId={selectedServiceCategoryId}
                onToggle={handleServiceCategoryToggle}
              />
              <Box>
                {loadingServices ? (
                  <Box py={4} textAlign="center"><CircularProgress /></Box>
                ) : filteredServices.length === 0 ? (
                  <Typography textAlign="center" color="#94a3b8" py={4}>{t('tg_dash_no_services')}</Typography>
                ) : (
                  <Box>
                    {filteredServices.map(item => {
                      const serviceName = lang === "ru" ? item.nameRu : item.nameUz;
                      const isLongName = (serviceName || "").length > 45;
                      return (
                        <Paper key={item.id} sx={{ p: 2, mb: 1.5, borderRadius: 3, boxShadow: "0 4px 15px rgba(0,0,0,0.08)" }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1} gap={1.5} sx={{ minWidth: 0 }}>
                            <Typography
                              fontWeight={700}
                              fontSize={isLongName ? "0.85rem" : "1rem"}
                              color="#1e293b"
                              sx={{
                                flex: 1,
                                minWidth: 0,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                lineHeight: 1.35,
                              }}
                            >
                              {serviceName}
                            </Typography>
                            <Chip
                              label={`${item.price1?.toLocaleString()} ${t('tg_dash_sum')}`}
                              size="small"
                              color="primary"
                              variant="outlined"
                              sx={{ flexShrink: 0, fontWeight: 700, bgcolor: "#eff6ff", border: "none", color: "#2563eb", whiteSpace: "nowrap" }}
                            />
                          </Stack>

                          <Stack direction="row" alignItems="center" justifyContent="space-between" mt={1}>
                            <Stack direction="row" alignItems="center" spacing={1} color="#64748b" fontSize="0.9rem">
                              <AccessTimeRoundedIcon sx={{ fontSize: 18, color: "#94a3b8" }} />
                              <Typography fontWeight={500}>{item.treatTime + item.breakTime} {t('tg_dash_min')}</Typography>
                            </Stack>
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => navigate("/telegram/booking", { state: { service: item } })}
                              sx={{
                                borderRadius: 20,
                                textTransform: "none",
                                px: 3,
                                fontWeight: 700,
                                borderWidth: 1.5,
                                borderColor: "#3b82f6",
                                color: "#3b82f6",
                                "&:hover": {
                                  borderColor: "#2563eb",
                                  color: "#2563eb",
                                  bgcolor: "#eff6ff"
                                }
                              }}
                            >
                              {t('tg_dash_book')}
                            </Button>
                          </Stack>
                        </Paper>
                      );
                    })}
                  </Box>
                )}
              </Box>
            </>
          )}

        </Box>
      )}


      {/* STATUS TAB CONTENT */}
      {mainTab === 1 && (
        <Box>
          <Tabs
            value={statusTabValue}
            onChange={(e, v) => setStatusTabValue(v)}
            variant="fullWidth"
            sx={{
              ...tabsContainerSx,
              minHeight: 40,
              mb: 2,
              "& .MuiTab-root": {
                ...roundedTabSx,
                minHeight: 36,
                fontSize: "0.9rem",
                flex: 1,
                mr: 1
              },
              "& .MuiTab-root:last-of-type": {
                mr: 0
              }
            }}
          >
            <Tab label={<Box display="flex" alignItems="center" gap={1} minWidth={0} flex={1}><Typography fontWeight={700} sx={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}>{t('tg_dash_tab_pending')}</Typography><Badge badgeContent={pendingBookings.length} color="error" /></Box>} />
            <Tab label={<Box display="flex" alignItems="center" gap={1} minWidth={0} flex={1}><Typography fontWeight={700} sx={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}>{t('tg_dash_tab_paid')}</Typography><Badge badgeContent={paidBookings.length} color="success" /></Box>} />
          </Tabs>

          {bookingsLoading ? (
            <Box textAlign="center" py={8}>
              <CircularProgress size={60} thickness={5} />
            </Box>
          ) : (
            <Box>
              {statusTabValue === 0 && pendingBookings.length === 0 && (
                <Typography textAlign="center" color="#94a3b8" fontSize="1.1rem" mt={6}>
                  {t('tg_dash_no_pending')}
                </Typography>
              )}

              {statusTabValue === 1 && paidBookings.length === 0 && (
                <Typography textAlign="center" color="#94a3b8" fontSize="1.1rem" mt={6}>
                  {t('tg_dash_no_paid')}
                </Typography>
              )}

              {statusTabValue === 0 && pendingBookings.map(renderBookingCard)}
              {statusTabValue === 1 && paidBookings.map(renderBookingCard)}
            </Box>
          )}
        </Box>
      )}



      <QrModal open={qrOpen} onClose={() => setQrOpen(false)} bookingId={qrId} />
      <DeleteConfirmModal
        open={deleteConfirmOpen}
        onClose={() => { setDeleteConfirmOpen(false); setBookingToDelete(null); }}
        onConfirm={confirmDelete}
        booking={bookingToDelete}
      />
      <ImagePreviewModal
        open={imagePreviewOpen}
        onClose={() => setImagePreviewOpen(false)}
        src={imagePreviewSrc}
        name={imagePreviewName}
        doctor={imagePreviewDoctor}
        doctorOnlineDaysMap={doctorOnlineDaysMap}
        onSelect={() => navigate("/telegram/booking", { state: { doctor: imagePreviewDoctor } })}
      />
    </Page>
  );
}
