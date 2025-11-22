// src/telegram/pages/TelegramBooking.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  Box,
  Stack,
  Typography,
  Paper,
  IconButton,
  TextField,
  Avatar,
  Button,
  Chip,
  InputBase,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";

import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import SearchIcon from "@mui/icons-material/Search";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import HealthAndSafetyRoundedIcon from "@mui/icons-material/HealthAndSafetyRounded";
import ChecklistRtlRoundedIcon from "@mui/icons-material/ChecklistRtlRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";

import Autocomplete from "@mui/material/Autocomplete";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import api from "../../api/axios";
import { topCategoryAPI, categoryAPI, lowCategoryAPI } from "../../api/categories";

import useSwipeNavigation from "../hooks/useSwipeNavigation";
import useTelegramBackButton from "../hooks/useTelegramBackButton";
import useTelegramViewport from "../hooks/useTelegramViewport";
import TelegramLanguageToggle from "../components/TelegramLanguageToggle";
import { getTelegramLang } from "../utils/language";

// ---------------------------------------------
// STYLES
// ---------------------------------------------
const Page = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(180deg, #f7f8ff 0%, #f3f6ff 30%, #ffffff 100%)",
  padding: "16px 14px 80px",
  maxWidth: 540,
  margin: "0 auto",
});

const Card = styled(Paper)({
  background: "#fff",
  borderRadius: 22,
  padding: 16,
  boxShadow: "0 18px 42px rgba(15,23,42,0.10)",
});

const FilterCard = styled(Paper)({
  borderRadius: 26,
  padding: "12px 16px",
  background: "#ffffff",
  boxShadow: "0 14px 30px rgba(37,99,235,0.08)",
});

const FilterIcon = styled(Box)({
  width: 36,
  height: 36,
  borderRadius: 12,
  background: "#e8edff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#1d4ed8",
});

// ---------------------------------------------
// CONSTANTS
// ---------------------------------------------
const bookingCopy = {
  uz: {
    header: "Жой банд қилиш",
    topCategory: "Юқори тоифа",
    category: "Категория",
    lowCategory: "Қуйи категория",
    searchPlaceholder: "Шифокор Ф.И.Ш орқали қидириш",
    emptyState: "Шифокор топилмади",
    pickDay: "Кунни танланг",
    timesLabel: "Мавжуд вақтлар",
    bookingLabel: "Брон:",
    availableCount: "Bo'sh vaqtlar:",
    noSlots: "Vaqt topilmadi",
    selectDoctorHint: "Shifokorni tanlang",
    selectTimeHint: "Bu shifokor uchun vaqtlar yo'q",
    resultsTitle: "Natijalar",
    button: "Брон қилиш",
    months: [
      "Январ", "Феврал", "Март", "Апрел", "Май", "Июн",
      "Июл", "Август", "Сентябр", "Октябр", "Ноябр", "Декабр"
    ],
    days: ["Як", "Ду", "Се", "Чо", "Пай", "Жу", "Ша"],
  },
  ru: {
    header: "Бронирование визита",
    topCategory: "Верхняя категория",
    category: "Категория",
    lowCategory: "Нижняя категория",
    searchPlaceholder: "Поиск врача по Ф.И.О.",
    emptyState: "Врач не найден",
    pickDay: "Выберите день",
    timesLabel: "Доступное время",
    bookingLabel: "Бронь:",
    availableCount: "Свободные слоты:",
    noSlots: "Нет свободных времен",
    selectDoctorHint: "Выберите врача, чтобы увидеть время",
    selectTimeHint: "Для этого врача нет свободных времен",
    resultsTitle: "Результаты",
    button: "Записаться",
    months: [
      "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
      "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
    ],
    days: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
  },
};

const generateDays = (lang, cnt = 5) => {
  const config = bookingCopy[lang] || bookingCopy.uz;
  const today = new Date();
  return Array.from({ length: cnt }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return {
      value: d.toISOString().split("T")[0],
      label: d.getDate(),
      weekday: config.days[d.getDay()],
      month: config.months[d.getMonth()],
    };
  });
};

// ---------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------
export default function TelegramBooking() {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const activeLang = getTelegramLang(i18n.language);
  const copy = bookingCopy[activeLang];

  useSwipeNavigation();
  useTelegramBackButton(() => navigate(-1), [navigate]);
  useTelegramViewport();

  // -------------------- STATE --------------------
  const days = useMemo(() => generateDays(activeLang, 5), [activeLang]);
  const [selectedDate, setSelectedDate] = useState(() => (days[0]?.value || ""));
  const [selectedTime, setSelectedTime] = useState("");

  const [topCategories, setTopCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [lowCategories, setLowCategories] = useState([]);

  const [topId, setTopId] = useState(null);
  const [catId, setCatId] = useState(null);
  const [lowId, setLowId] = useState(null);

  const [allDoctors, setAllDoctors] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [search, setSearch] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [defaultDoctors, setDefaultDoctors] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const trimmedSearch = search.trim();
  const isSearchActive = trimmedSearch.length >= 2;
  const availableTimeOptions = useMemo(() => {
    const slotSet = new Set();
    doctors.forEach((doc) => {
      (doc?.availableTimes || []).forEach((slot) => slotSet.add(slot));
    });
    return Array.from(slotSet).sort((a, b) => a.localeCompare(b));
  }, [doctors]);
  const filteredDoctors = useMemo(() => {
    if (!selectedTime) return doctors;
    return doctors.filter((doc) =>
      (doc?.availableTimes || []).includes(selectedTime)
    );
  }, [doctors, selectedTime]);

  useEffect(() => {
    if (!days.length) return;
    setSelectedDate((prev) => (days.some((day) => day.value === prev) ? prev : days[0].value));
  }, [days]);

  // -------------------- LOAD CATEGORIES --------------------
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [topRes, categoryRes, lowRes] = await Promise.all([
          topCategoryAPI.getAll(),
          categoryAPI.getAll(),
          lowCategoryAPI.getAll(),
        ]);
        if (!active) return;

        if (topRes.data?.resultCode === 0) {
          const data = topRes.data.data || [];
          setTopCategories(data);
          if (data.length) {
            setTopId((prev) => prev ?? data[0]?.id ?? null);
          }
        }

        if (categoryRes.data?.resultCode === 0) {
          const data = categoryRes.data.data || [];
          setCategories(data);
          if (data.length) {
            setCatId((prev) => prev ?? data[0]?.id ?? null);
          }
        }

        if (lowRes.data?.resultCode === 0) {
          const data = lowRes.data.data || [];
          setLowCategories(data);
          if (data.length) {
            setLowId((prev) => prev ?? data[0]?.id ?? null);
          }
        }
      } catch (error) {
        console.log("Category error", error);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // -------------------- LOAD ALL DOCTORS --------------------
  useEffect(() => {
    (async () => {
      try {
        const res = await api.post("/api/doctor/all");
        if (res.data?.resultCode === 0) {
          setAllDoctors(res.data.data);
        }
      } catch (e) {}
    })();
  }, []);

  const mergeDoctorInfo = useCallback(
    (source, availableTimes = [], fallbackName = "") => {
      const doctorId = source?.id || source?.doctorId;
      if (!doctorId) return null;
      const meta = allDoctors.find((doc) => doc.id === doctorId) || {};
      const ensureString = (value) =>
        typeof value === "string" ? value : value ? String(value) : "";
      const resolvedName =
        `${ensureString(source.firstname ?? meta.firstname)} ${ensureString(
          source.lastname ?? meta.lastname
        )}`.trim() ||
        ensureString(source.doctorName) ||
        ensureString(fallbackName);
      const [first, ...rest] = resolvedName.split(" ");
      return {
        ...meta,
        ...source,
        id: doctorId,
        firstname: ensureString(
          source.firstname ?? meta.firstname ?? first ?? ""
        ).trim(),
        lastname: ensureString(
          source.lastname ?? meta.lastname ?? rest.join(" ") ?? ""
        ).trim(),
        doctorName: resolvedName,
        photo: source.photo || meta.photo,
        availableTimes: Array.isArray(availableTimes)
          ? availableTimes
          : Array.isArray(source.availableTimes)
          ? source.availableTimes
          : [],
        lowCategoryId:
          source.lowCategoryId ??
          meta.lowCategoryId ??
          source.categoryId ??
          null,
        specialityName:
          source.specialityName ??
          source.specialization ??
          meta.specialityName ??
          meta.specialization ??
          "",
      };
    },
    [allDoctors]
  );

  const attachSlotsToDoctors = useCallback(
    async (list) => {
      const results = await Promise.all(
        list.map(async (item) => {
          const doctorId = item?.id || item?.doctorId;
          if (!doctorId) return null;
          try {
            const res = await api.post("/api/booking/getAvailableTimeSlots", {
              doctorId,
              date: selectedDate,
            });
            if (res.data?.resultCode === 0) {
              const times = Array.isArray(res.data.data)
                ? res.data.data
                : [];
              return mergeDoctorInfo(
                { ...item, id: doctorId },
                times,
                item.doctorName
              );
            }
          } catch (error) {
            console.error("Doctor slot fetch error", error);
          }
          return mergeDoctorInfo(
            { ...item, id: doctorId },
            [],
            item.doctorName
          );
        })
      );

      return results.filter(
        (doc) =>
          doc &&
          Array.isArray(doc.availableTimes) &&
          doc.availableTimes.length > 0
      );
    },
    [mergeDoctorInfo, selectedDate]
  );

  const fetchAvailableByCategories = useCallback(async () => {
    if (!selectedDate) return;
    if (!topId && !catId && !lowId) {
      setDefaultDoctors([]);
      return;
    }

    const payload = { date: selectedDate };
    if (topId) payload.topCategoryId = topId;
    if (catId) payload.categoryId = catId;
    if (lowId) payload.lowCategoryId = lowId;

    setSlotsLoading(true);
    try {
      const res = await api.post("/api/booking/getAvailableTimeSlots", payload);
      if (res.data?.resultCode === 0) {
        const data = res.data.data || {};
        const list = Array.isArray(data[selectedDate]) ? data[selectedDate] : [];
        const normalized = list
          .map((entry) =>
            mergeDoctorInfo(
              { id: entry.doctorId, doctorName: entry.doctorName },
              entry.availableTimes,
              entry.doctorName
            )
          )
          .filter(
            (doctor) =>
              doctor &&
              Array.isArray(doctor.availableTimes) &&
              doctor.availableTimes.length > 0
          );
        setDefaultDoctors(normalized);
      } else {
        setDefaultDoctors([]);
      }
    } catch (error) {
      console.error("Available time load error", error);
      setDefaultDoctors([]);
    } finally {
      setSlotsLoading(false);
    }
  }, [selectedDate, topId, catId, lowId, mergeDoctorInfo]);

  useEffect(() => {
    fetchAvailableByCategories();
  }, [fetchAvailableByCategories]);

  useEffect(() => {
    if (!isSearchActive) {
      setDoctors(defaultDoctors);
      return;
    }

    let active = true;
    const handler = setTimeout(() => {
      (async () => {
        try {
          setSearchLoading(true);
          const res = await api.post("/api/doctor/search", {
            searchingText: trimmedSearch,
          });
          if (!active) return;
          if (res.data?.resultCode === 0) {
            const list = res.data.data || [];
            const filtered = lowId
              ? list.filter(
                  (doc) => String(doc.lowCategoryId) === String(lowId)
                )
              : list;
            const enriched = await attachSlotsToDoctors(filtered);
            if (active) {
              setDoctors(enriched);
            }
          } else if (active) {
            setDoctors([]);
          }
        } catch (error) {
          if (active) {
            console.error("Doctor search error", error);
            setDoctors([]);
          }
        } finally {
          if (active) {
            setSearchLoading(false);
          }
        }
      })();
    }, 350);

    return () => {
      active = false;
      clearTimeout(handler);
    };
  }, [isSearchActive, trimmedSearch, lowId, attachSlotsToDoctors]);

  useEffect(() => {
    if (!isSearchActive) {
      setSearchLoading(false);
      setDoctors(defaultDoctors);
    }
  }, [isSearchActive, defaultDoctors]);

  useEffect(() => {
    if (!selectedTime) return;
    const stillAvailable = doctors.some((doc) =>
      (doc?.availableTimes || []).includes(selectedTime)
    );
    if (!stillAvailable) {
      setSelectedTime("");
    }
  }, [doctors, selectedTime]);

  useEffect(() => {
    if (!selectedDoctor?.id) return;
    const updated = filteredDoctors.find((doc) => doc.id === selectedDoctor.id);
    if (!updated) {
      setSelectedDoctor(null);
      return;
    }

    if (updated !== selectedDoctor) {
      setSelectedDoctor(updated);
    }
  }, [filteredDoctors, selectedDoctor]);

  useEffect(() => {
    if (
      selectedDoctor &&
      selectedTime &&
      !(selectedDoctor.availableTimes || []).includes(selectedTime)
    ) {
      setSelectedTime("");
    }
  }, [selectedDoctor, selectedTime]);

  useEffect(() => {
    setSelectedDoctor(null);
    setSelectedTime("");
  }, [selectedDate, topId, catId, lowId]);

  // -------------------- HELPERS --------------------
  const getCategoryLabel = (item) =>
    activeLang === "ru" ? item?.nameRu : item?.nameUz;

  const selectedDay = useMemo(
    () => days.find((d) => d.value === selectedDate),
    [days, selectedDate]
  );
  const selectedMonth = selectedDay?.month || "";
  const doctorsLoading = isSearchActive ? searchLoading : slotsLoading;
  const getDoctorName = (doctor) =>
    [doctor?.firstname, doctor?.lastname].filter(Boolean).join(" ").trim() ||
    doctor?.doctorName ||
    doctor?.name ||
    "";
  const getDoctorSpeciality = (doctor) =>
    doctor?.specialityName || doctor?.specialization || "";
  const topCategoryItem = topCategories.find((item) => item.id === topId);
  const categoryItem = categories.find((item) => item.id === catId);
  const lowCategoryItem = lowCategories.find((item) => item.id === lowId);
  const displayedDoctors = filteredDoctors;
  const showEmptyState = !doctorsLoading && displayedDoctors.length === 0;
  const getDoctorCode = (doctor) =>
    doctor?.id ? doctor.id.slice(0, 6).toUpperCase() : "—";
  const getDoctorRange = (doctor) => {
    const times = (doctor?.availableTimes || []).slice().sort();
    if (!times.length) return copy.noSlots;
    return `${times[0]} - ${times[times.length - 1]}`;
  };

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor);
  };

  const handleTimeSelect = (slot) => {
    setSelectedTime((prev) => (prev === slot ? "" : slot));
  };

  // -------------------- UI --------------------
  return (
    <Page>
      {/* HEADER */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <IconButton size="small" onClick={() => navigate(-1)} sx={{ color: "#2563eb" }}>
            <ArrowBackIosNewRoundedIcon />
          </IconButton>
          <Typography fontWeight={800} fontSize="1.15rem" sx={{ color: "#2563eb" }}>
            {copy.header}
          </Typography>
        </Stack>
        <TelegramLanguageToggle />
      </Stack>

      {/* FILTERS */}
      <Stack spacing={1.2} mb={2.5}>
        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <MedicalServicesRoundedIcon fontSize="small" />
            </FilterIcon>
            <Box flex={1}>
              <Autocomplete
                options={topCategories}
                value={topCategories.find((x) => x.id === topId) || null}
                getOptionLabel={getCategoryLabel}
                onChange={(e, val) => setTopId(val?.id)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    placeholder={copy.topCategory}
                    InputProps={{ ...params.InputProps, disableUnderline: true }}
                  />
                )}
              />
            </Box>
            <ArrowForwardIosRoundedIcon sx={{ color: "#94a3b8" }} />
          </Stack>
        </FilterCard>

        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <HealthAndSafetyRoundedIcon fontSize="small" />
            </FilterIcon>
            <Box flex={1}>
              <Autocomplete
                options={categories.filter(
                  (c) => String(c.topCategoryId) === String(topId)
                )}
                value={categories.find((x) => x.id === catId) || null}
                getOptionLabel={getCategoryLabel}
                onChange={(e, val) => setCatId(val?.id)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    placeholder={copy.category}
                    InputProps={{ ...params.InputProps, disableUnderline: true }}
                  />
                )}
              />
            </Box>
            <ArrowForwardIosRoundedIcon sx={{ color: "#94a3b8" }} />
          </Stack>
        </FilterCard>

        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <ChecklistRtlRoundedIcon fontSize="small" />
            </FilterIcon>
            <Box flex={1}>
              <Autocomplete
                options={lowCategories.filter(
                  (l) => String(l.categoryId) === String(catId)
                )}
                value={lowCategories.find((x) => x.id === lowId) || null}
                getOptionLabel={getCategoryLabel}
                onChange={(e, val) => setLowId(val?.id)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    placeholder={copy.lowCategory}
                    InputProps={{ ...params.InputProps, disableUnderline: true }}
                  />
                )}
              />
            </Box>
            <ArrowForwardIosRoundedIcon sx={{ color: "#94a3b8" }} />
          </Stack>
        </FilterCard>

        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <SearchIcon />
            </FilterIcon>
            <InputBase
              fullWidth
              placeholder={copy.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ fontWeight: 600, color: "#1f2937" }}
            />
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "#1d4ed8",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <SearchIcon fontSize="small" />
            </Box>
          </Stack>
        </FilterCard>
      </Stack>

      {/* BOOKING - DATE & TIME */}
      <Card
        sx={{
          borderRadius: 28,
          background: "linear-gradient(145deg,#e0e7ff 0%,#c7d2fe 100%)",
          boxShadow: "0 20px 45px rgba(99,102,241,0.25)",
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography fontWeight={800} fontSize="1.15rem">
              {copy.pickDay}
            </Typography>
            <Typography fontSize="0.9rem" color="#475569">
              {selectedMonth}
            </Typography>
          </Box>
          <Chip
            label={selectedMonth}
            icon={<CalendarMonthRoundedIcon />}
            sx={{ background: "#1d4ed81a", fontWeight: 700, color: "#1d4ed8" }}
          />
        </Stack>

        {/* DATE SELECT */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "10px",
            pb: 1,
          }}
        >
          {days.map((day) => {
            const isActive = selectedDate === day.value;
            return (
              <Box
                key={day.value}
                onClick={() => {
                  setSelectedDate(day.value);
                  setSelectedTime("");
                  setSelectedDoctor(null);
                }}
                sx={{
                  borderRadius: "18px",
                  textAlign: "center",
                  py: "8px",
                  cursor: "pointer",
                  transition: "0.25s",
                  background: isActive ? "#1d4ed8" : "#ffffff",
                  color: isActive ? "#fff" : "#1e293b",
                  boxShadow: isActive
                    ? "0 12px 20px rgba(29,78,216,0.35)"
                    : "0 2px 6px rgba(15,23,42,0.08)",
                }}
              >
                <Typography fontSize="0.7rem" fontWeight={700}>
                  {day.weekday}
                </Typography>
                <Typography fontSize="1.1rem" fontWeight={800}>
                  {day.label}
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* TIME SELECT */}
        <Typography fontWeight={800} fontSize="1rem" sx={{ mt: 3, mb: 1 }}>
          {copy.timesLabel}
        </Typography>

        {availableTimeOptions.length === 0 ? (
          <Typography color="#64748b" fontSize="0.9rem">
            {copy.noSlots}
          </Typography>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "10px",
              mt: 1,
            }}
          >
            {availableTimeOptions.map((slot) => {
              const isActive = selectedTime === slot;
              return (
                <Button
                  key={slot}
                  onClick={() => handleTimeSelect(slot)}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    borderRadius: "14px",
                    py: "10px",
                    background: isActive ? "#1d4ed8" : "#F1F5F9",
                    color: isActive ? "#fff" : "#1e293b",
                    boxShadow: isActive
                      ? "0 12px 24px rgba(29,78,216,0.35)"
                      : "0 1px 4px rgba(0,0,0,0.05)",
                    transition: "0.25s",
                  }}
                >
                  {slot}
                </Button>
              );
            })}
          </Box>
        )}
      </Card>

      {/* RESULTS */}
      <Box sx={{ mt: 3 }}>
        <Typography fontWeight={800} fontSize="1.05rem" mb={1}>
          {copy.resultsTitle}
        </Typography>

        {doctorsLoading && (
          <Stack alignItems="center" py={3}>
            <CircularProgress size={28} />
          </Stack>
        )}

        {showEmptyState && (
          <Typography textAlign="center" color="#6b7280" py={3} fontWeight={600}>
            {copy.emptyState}
          </Typography>
        )}

        <Stack spacing={1.5}>
          {displayedDoctors.map((d) => {
            const isSelected = selectedDoctor?.id === d.id;
            const doctorTime = selectedTime || getDoctorRange(d);
            const rating = d.rating ?? "5.0";
            return (
              <Paper
                key={d.id}
                onClick={() => handleDoctorSelect(d)}
                sx={{
                  borderRadius: 26,
                  p: 1.5,
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  border: isSelected ? "2px solid #1d4ed8" : "1px solid #e2e8f0",
                  boxShadow: isSelected
                    ? "0 18px 36px rgba(29,78,216,0.20)"
                    : "0 10px 24px rgba(15,23,42,0.08)",
                  cursor: "pointer",
                  transition: "0.2s",
                  background: "#fff",
                }}
              >
                <Avatar
                  src={d.photo}
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: 20,
                    border: "3px solid rgba(29,78,216,0.15)",
                  }}
                />
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography fontWeight={800} fontSize="1rem">
                      {getDoctorName(d)}
                    </Typography>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <StarRoundedIcon sx={{ fontSize: 16, color: "#fbbf24" }} />
                      <Typography fontWeight={700} fontSize="0.85rem">
                        {rating}
                      </Typography>
                    </Stack>
                  </Stack>

                  {getDoctorSpeciality(d) && (
                    <Typography color="#6b7280" fontSize="0.9rem">
                      {getDoctorSpeciality(d)}
                    </Typography>
                  )}

                  <Stack direction="row" alignItems="center" spacing={1} mt={0.5}>
                    <AccessTimeRoundedIcon sx={{ fontSize: 18, color: "#1e1b4b" }} />
                    <Typography fontWeight={700} color="#1e1b4b">
                      {doctorTime}
                    </Typography>
                  </Stack>

                  <Typography fontSize="0.85rem" color="#94a3b8" mt={0.5}>
                    {copy.bookingLabel} {getDoctorCode(d)}
                  </Typography>
                </Box>

                <IconButton
                  sx={{
                    background: "#1f2937",
                    color: "#fff",
                    borderRadius: 14,
                  }}
                >
                  <ArrowForwardIosRoundedIcon fontSize="small" />
                </IconButton>
              </Paper>
            );
          })}
        </Stack>
      </Box>

      {/* FOOTER BUTTON */}
      <Box sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 12,
        px: 2,
        display: "flex",
        justifyContent: "center",
      }}>
        <Button
          fullWidth
          variant="contained"
          disabled={!selectedDoctor || !selectedTime}
          onClick={() => {
            if (!selectedDoctor) return;
            navigate("/telegram/booking/accept", {
              state: {
                date: selectedDay || { value: selectedDate },
                time: selectedTime,
                lowCategoryId: lowId,
                categoryId: catId,
                topCategoryId: topId,
                doctorId: selectedDoctor.id,
                filters: {
                  specialityName: getDoctorSpeciality(selectedDoctor),
                  topCategory: topCategoryItem
                    ? getCategoryLabel(topCategoryItem)
                    : undefined,
                  category: categoryItem
                    ? getCategoryLabel(categoryItem)
                    : undefined,
                  lowCategory: lowCategoryItem
                    ? getCategoryLabel(lowCategoryItem)
                    : undefined,
                  searchQuery: trimmedSearch || undefined,
                },
                doctor: {
                  id: selectedDoctor.id,
                  name: getDoctorName(selectedDoctor),
                  avatar: selectedDoctor.photo,
                  specialization: getDoctorSpeciality(selectedDoctor),
                },
              },
            });
          }}
          startIcon={<CreditCardRoundedIcon />}
          sx={{
            maxWidth: 540,
            borderRadius: 50,
            py: 1.5,
            fontWeight: 800,
            background: "linear-gradient(120deg,#2e5bff,#0d6efd)",
            boxShadow: "0 18px 36px rgba(37,99,235,0.40)",
          }}
        >
          {copy.button}
        </Button>
      </Box>
    </Page>
  );
}
