// src/telegram/pages/TelegramBooking.jsx
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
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
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

import Autocomplete from "@mui/material/Autocomplete";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import api from "../../api/axios";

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
// CONSTANTS & HELPERS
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
      "Январ",
      "Феврал",
      "Март",
      "Апрел",
      "Май",
      "Июн",
      "Июл",
      "Август",
      "Сентябр",
      "Октябр",
      "Ноябр",
      "Декабр",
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
      "Январь",
      "Февраль",
      "Март",
      "Апрель",
      "Май",
      "Июнь",
      "Июль",
      "Август",
      "Сентябрь",
      "Октябрь",
      "Ноябрь",
      "Декабрь",
    ],
    days: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
  },
};

const slotToMinutes = (slot) => {
  if (!slot || typeof slot !== "string") return null;
  const [h, m] = slot.split(":").map((v) => Number.parseInt(v, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

const getLocalISODate = (date = new Date()) => {
  const tzOffset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - tzOffset * 60000);
  return local.toISOString().split("T")[0];
};

const getToday = () => getLocalISODate(new Date());

const sanitizeDates = (list = []) => {
  const todayIso = getLocalISODate();
  const filtered = (Array.isArray(list) ? list : [])
    .map((d) => d && String(d))
    .filter((d) => {
      if (!d) return false;
      const dt = new Date(d);
      return !Number.isNaN(dt.getTime()) && d >= todayIso;
    });
  if (filtered.length) return filtered;
  if (Array.isArray(list) && list.length > 0) {
    return [todayIso];
  }
  return [];
};

const generateDays = (lang, datesList = null, cnt = 5) => {
  const config = bookingCopy[lang] || bookingCopy.uz;
  const today = new Date();
  const fallbackDates = Array.from({ length: cnt }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return getLocalISODate(d);
  });

  const source =
    Array.isArray(datesList) && datesList.length ? datesList : fallbackDates;

  return source
    .map((dateString) => {
      const d = new Date(dateString);
      if (Number.isNaN(d.getTime())) return null;
      return {
        value: dateString,
        label: d.getDate(),
        weekday: config.days[d.getDay()],
        month: config.months[d.getMonth()],
      };
    })
    .filter(Boolean);
};

const calcFinishedTime = (date, time, treat = 20) => {
  const [h, m] = time.split(":").map(Number);
  const start = new Date(
    `${date}T${String(h).padStart(2, "0")}:${String(m).padStart(
      2,
      "0"
    )}:00`
  );
  start.setMinutes(start.getMinutes() + treat);

  return `${date} ${String(start.getHours()).padStart(2, "0")}:${String(
    start.getMinutes()
  ).padStart(2, "0")}`;
};

// ---------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------
export default function TelegramBooking() {
  const navigate = useNavigate();
  const location = useLocation();
  const { i18n } = useTranslation();
  const activeLang = getTelegramLang(i18n.language);
  const copy = bookingCopy[activeLang];

  useSwipeNavigation();
  useTelegramBackButton(() => navigate(-1), [navigate]);
  useTelegramViewport();

  // -------------------- STATE --------------------
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [availableDates, setAvailableDates] = useState([]);
  const [availableTimesFromApi, setAvailableTimesFromApi] = useState([]);

  const [topCategories, setTopCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [lowCategories, setLowCategories] = useState([]);

  const [topId, setTopId] = useState(null);
  const [catId, setCatId] = useState(null);
  const [lowId, setLowId] = useState(null);

  const [doctors, setDoctors] = useState([]);
  const [defaultDoctors, setDefaultDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [lockedDoctor, setLockedDoctor] = useState(null);

  const [search, setSearch] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [selectedTime, setSelectedTime] = useState("");

  // -------------------- DERIVED HELPERS --------------------
  const trimmedSearch = search.trim();
  const isSearchActive = trimmedSearch.length >= 2;

  const getCategoryLabel = (item) => {
    if (!item) return "";
    const ru = item.nameRu || item.name_ru || item.name || item.title || "";
    const uz = item.nameUz || item.name_uz || item.name || item.title || "";
    return activeLang === "ru" ? ru : uz;
  };

  const getDoctorName = (doctor) =>
    [doctor?.firstname, doctor?.lastname].filter(Boolean).join(" ").trim() ||
    doctor?.doctorName ||
    doctor?.name ||
    "";

  const getDoctorSpeciality = (doctor) =>
    doctor?.specialityName || doctor?.specialization || "";

  const getDoctorCode = (doctor) =>
    doctor?.id ? doctor.id.slice(0, 6).toUpperCase() : "-";

  const getDoctorRange = (doctor) => {
    const times = (doctor?.availableTimes || []).slice().sort();
    if (!times.length) return copy.noSlots;
    return `${times[0]} - ${times[times.length - 1]}`;
  };

  const days = useMemo(
    () => generateDays(activeLang, availableDates, 5),
    [activeLang, availableDates]
  );

  const selectedDay = useMemo(
    () => days.find((d) => d.value === selectedDate),
    [days, selectedDate]
  );
  const selectedMonth = selectedDay?.month || "";

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (c) => !topId || String(c.topCategoryId) === String(topId)
      ),
    [categories, topId]
  );

  const filteredLowCategories = useMemo(
    () =>
      lowCategories.filter(
        (l) =>
          (!topId || String(l.topCategoryId) === String(topId)) &&
          (!catId || String(l.categoryId) === String(catId))
      ),
    [lowCategories, topId, catId]
  );

  const availableTimeOptions = useMemo(() => {
    const set = new Set();
    (availableTimesFromApi || []).forEach((t) => t && set.add(t));
    doctors.forEach((doc) =>
      (doc.availableTimes || []).forEach((t) => t && set.add(t))
    );
    return Array.from(set).sort((a, b) => {
      const aMinutes = slotToMinutes(a);
      const bMinutes = slotToMinutes(b);
      if (aMinutes === null || bMinutes === null)
        return (a || "").localeCompare(b || "");
      return aMinutes - bMinutes;
    });
  }, [availableTimesFromApi, doctors]);

  const filteredDoctors = useMemo(() => {
    if (!selectedTime) return doctors;
    return doctors.filter((doc) =>
      (doc.availableTimes || []).includes(selectedTime)
    );
  }, [doctors, selectedTime]);

  const doctorsLoading = isSearchActive ? searchLoading : slotsLoading;

  // -------------------- API PAYLOAD BUILDER --------------------
  const buildBasePayload = useCallback(
    (overrides = {}) => {
      const payload = {
        lang: activeLang,
        date: overrides.date || selectedDate || getToday(),
      };

      if (overrides.doctorId) {
        payload.doctor_id = overrides.doctorId;
      }

      if (topId) payload.topCategoryId = topId;
      if (catId) payload.categoryId = catId;
      if (lowId) payload.lowCategoryId = lowId;

      return payload;
    },
    [activeLang, selectedDate, topId, catId, lowId]
  );

  // -------------------- MAIN FETCH (CATEGORY / GENERAL) --------------------
  const fetchSlotsGeneral = useCallback(async () => {
    if (lockedDoctor || isSearchActive) return;

    setSlotsLoading(true);
    try {
      const payload = buildBasePayload();
      const res = await api.post(
        "/api/booking/getAvailableTimeSlotsV2",
        payload
      );

      if (res.data?.resultCode !== 0) {
        setAvailableDates([]);
        setAvailableTimesFromApi([]);
        setDoctors([]);
        setDefaultDoctors([]);
        return;
      }

      const data = res.data.data || {};

      const datesSanitized = sanitizeDates(data.dates || []);
      if (datesSanitized.length) {
        setAvailableDates(datesSanitized);
        if (!datesSanitized.includes(selectedDate)) {
          setSelectedDate(datesSanitized[0]);
        }
      } else {
        setAvailableDates([]);
      }

      const times =
        Array.isArray(data.times) && data.times.length > 0
          ? data.times
          : [];
      setAvailableTimesFromApi(times);

      if (Array.isArray(data.topCategories)) setTopCategories(data.topCategories);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.lowCategories)) setLowCategories(data.lowCategories);

      const docsRaw = Array.isArray(data.doctors) ? data.doctors : [];
      const normalized = docsRaw
        .map((d) => ({
          ...d,
          availableTimes: Array.isArray(d.availableTimes)
            ? d.availableTimes
            : Array.isArray(d.times)
            ? d.times
            : [],
        }))
        .filter((d) => d.availableTimes.length > 0);

      setDoctors(normalized);
      setDefaultDoctors(normalized);
      if (
        selectedDoctor &&
        !normalized.some((d) => d.id === selectedDoctor.id)
      ) {
        setSelectedDoctor(null);
      }
    } catch (e) {
      console.error("General slots load error", e);
      setAvailableDates([]);
      setAvailableTimesFromApi([]);
      setDoctors([]);
      setDefaultDoctors([]);
    } finally {
      setSlotsLoading(false);
    }
  }, [
    buildBasePayload,
    lockedDoctor,
    isSearchActive,
    selectedDate,
    selectedDoctor,
  ]);

  // -------------------- FETCH FOR LOCKED DOCTOR --------------------
  const fetchSlotsForDoctor = useCallback(
    async (doctor) => {
      if (!doctor?.id) return;
      setSlotsLoading(true);
      try {
        const payload = buildBasePayload({ doctorId: doctor.id });
        const res = await api.post(
          "/api/booking/getAvailableTimeSlotsV2",
          payload
        );

        if (res.data?.resultCode !== 0) {
          setAvailableTimesFromApi([]);
          setDoctors([]);
          return;
        }

        const data = res.data.data || {};

        const datesSanitized = sanitizeDates(data.dates || []);
        if (datesSanitized.length) {
          setAvailableDates(datesSanitized);
          if (!datesSanitized.includes(selectedDate)) {
            setSelectedDate(datesSanitized[0]);
          }
        } else {
          setAvailableDates([]);
        }

        const times =
          Array.isArray(data.times) && data.times.length > 0
            ? data.times
            : Array.isArray(data.availableTimes)
            ? data.availableTimes
            : [];
        setAvailableTimesFromApi(times);

        if (Array.isArray(data.topCategories)) setTopCategories(data.topCategories);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.lowCategories)) setLowCategories(data.lowCategories);

        const doctorWithTimes = {
          ...doctor,
          availableTimes: Array.isArray(times) ? times : [],
        };

        setLockedDoctor(doctorWithTimes);
        setSelectedDoctor(doctorWithTimes);
        setDoctors(doctorWithTimes.availableTimes.length ? [doctorWithTimes] : []);
        if (
          selectedTime &&
          !doctorWithTimes.availableTimes.includes(selectedTime)
        ) {
          setSelectedTime("");
        }
      } catch (e) {
        console.error("Doctor slots load error", e);
        setAvailableTimesFromApi([]);
      } finally {
        setSlotsLoading(false);
      }
    },
    [buildBasePayload, selectedDate, selectedTime]
  );

  // -------------------- EFFECTS --------------------

  // 1) INITIAL DOCTOR FROM ROUTER STATE
  useEffect(() => {
    const docFromState = location.state?.doctor;
    if (docFromState && !lockedDoctor) {
      const fullDoctor = {
        ...docFromState,
        availableTimes: Array.isArray(docFromState.availableTimes)
          ? docFromState.availableTimes
          : [],
      };
      setLockedDoctor(fullDoctor);
      setSelectedDoctor(fullDoctor);
      setSearch(getDoctorName(fullDoctor));
      fetchSlotsForDoctor(fullDoctor);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  // 2) GENERAL FETCH (FILTERLAR / DATA O‘ZGARSA)
  useEffect(() => {
    fetchSlotsGeneral();
  }, [fetchSlotsGeneral]);

  // 3) LOCKED DOCTOR UCHUN FETCH (DATE/FILTER O‘ZGARSA)
  useEffect(() => {
    if (!lockedDoctor?.id) return;
    fetchSlotsForDoctor(lockedDoctor);
  }, [lockedDoctor?.id, selectedDate, topId, catId, lowId, fetchSlotsForDoctor]);

  // 4) SEARCH EFFECT – DOCTOR QIDIRISH
  useEffect(() => {
    if (!isSearchActive) {
      setSearchLoading(false);
      return;
    }

    let cancelled = false;
    const handler = setTimeout(() => {
      (async () => {
        setSearchLoading(true);
        try {
          const res = await api.post("/api/doctor/search", {
            searchingText: trimmedSearch,
          });
          if (cancelled) return;

          if (res.data?.resultCode !== 0) {
            setDoctors([]);
            return;
          }

          const list = Array.isArray(res.data.data) ? res.data.data : [];

          const filteredByLow = lowId
            ? list.filter(
                (doc) => String(doc.lowCategoryId) === String(lowId)
              )
            : list;

          // Har bir doktor uchun slotlarni V2 orqali olish
          const docsWithSlots = await Promise.all(
            filteredByLow.map(async (doc) => {
              try {
                const payload = buildBasePayload({ doctorId: doc.id });
                const slotRes = await api.post(
                  "/api/booking/getAvailableTimeSlotsV2",
                  payload
                );
                if (slotRes.data?.resultCode === 0) {
                  const data = slotRes.data.data || {};
                  const times =
                    Array.isArray(data.times) && data.times.length > 0
                      ? data.times
                      : Array.isArray(data.availableTimes)
                      ? data.availableTimes
                      : [];
                  return {
                    ...doc,
                    availableTimes: times,
                  };
                }
              } catch (e) {
                console.error("Search doctor slot error", e);
              }
              return {
                ...doc,
                availableTimes: [],
              };
            })
          );

          const finalDocs = docsWithSlots.filter(
            (d) => Array.isArray(d.availableTimes) && d.availableTimes.length
          );

          if (!cancelled) {
            setLockedDoctor(null);
            setSelectedDoctor(null);
            setDoctors(finalDocs);
            setAvailableTimesFromApi([]);
          }
        } catch (e) {
          if (!cancelled) {
            console.error("Doctor search error", e);
            setDoctors([]);
          }
        } finally {
          if (!cancelled) setSearchLoading(false);
        }
      })();
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(handler);
    };
  }, [isSearchActive, trimmedSearch, lowId, buildBasePayload]);

  // 5) AGAR SEARCH YOPILSA – DEFAULT DOCTORS GA QAYTISH
  useEffect(() => {
    if (isSearchActive) return;
    if (!lockedDoctor) {
      setDoctors(defaultDoctors);
      setSelectedDoctor(null);
      setSelectedTime("");
      setAvailableTimesFromApi((prev) => prev); // general fetch allaqachon qiladi
    }
  }, [isSearchActive, defaultDoctors, lockedDoctor]);

  // 6) AVAILABLE TIME OPTIONS O‘ZGARGANDA – AUTOMATIK YAQIN SLOT TANLASH
  useEffect(() => {
    if (selectedTime || availableTimeOptions.length === 0) return;

    if (!doctors.length) return;

    const slotsWithDoctors = availableTimeOptions.filter((slot) =>
      doctors.some((doc) => (doc.availableTimes || []).includes(slot))
    );
    const candidateSlots =
      slotsWithDoctors.length > 0 ? slotsWithDoctors : availableTimeOptions;

    const sorted = candidateSlots.slice().sort((a, b) => {
      const aMinutes = slotToMinutes(a);
      const bMinutes = slotToMinutes(b);
      if (aMinutes === null || bMinutes === null)
        return (a || "").localeCompare(b || "");
      return aMinutes - bMinutes;
    });

    if (sorted[0]) {
      setSelectedTime(sorted[0]);
    }
  }, [availableTimeOptions, doctors, selectedTime]);

  // 7) AGAR SLOT ENDILIKDA HECH QANDAY DOCTORDA YO‘Q BO‘LIB QOLSA – TOZALASH
  useEffect(() => {
    if (!selectedTime) return;
    const stillAvailable = doctors.some((doc) =>
      (doc.availableTimes || []).includes(selectedTime)
    );
    if (!stillAvailable) {
      setSelectedTime("");
    }
  }, [doctors, selectedTime]);

  // 8) SELECTED DOCTOR HAR DOIM FILTERLANAGAN RO‘YXATDAN BO‘LSIN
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

  // 9) FILTERLAR O‘ZGARSA – DOCTOR & TIME RESET (AGAR LOCKED BO‘LMASA)
  useEffect(() => {
    if (lockedDoctor) return;
    setSelectedDoctor(null);
    setSelectedTime("");
  }, [selectedDate, topId, catId, lowId, lockedDoctor]);

  // -------------------- HANDLERS --------------------
  const handleDoctorSelect = (doctor) => {
    setLockedDoctor(doctor);
    setSelectedDoctor(doctor);
    setSearch(getDoctorName(doctor));
    setAvailableTimesFromApi([]);
    fetchSlotsForDoctor(doctor);
  };

  const handleTimeSelect = (slot) => {
    setSelectedTime(slot);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    const normalized = value.trim().toLowerCase();
    const lockedName = lockedDoctor
      ? getDoctorName(lockedDoctor).trim().toLowerCase()
      : "";

    if (!normalized) {
      setLockedDoctor(null);
      setSelectedDoctor(null);
      setDoctors(defaultDoctors);
      setSelectedTime("");
      setAvailableTimesFromApi([]);
      return;
    }

    if (lockedDoctor && normalized !== lockedName) {
      setLockedDoctor(null);
      setSelectedDoctor(null);
      setSelectedTime("");
    }
  };

  const availableTopCategories = topCategories;

  // -------------------- UI --------------------
  const displayedDoctors = filteredDoctors;
  const showEmptyState = !doctorsLoading && displayedDoctors.length === 0;

  return (
    <Page>
      {/* HEADER */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <IconButton
            size="small"
            onClick={() => navigate(-1)}
            sx={{ color: "#2563eb" }}
          >
            <ArrowBackIosNewRoundedIcon />
          </IconButton>
          <Typography
            fontWeight={800}
            fontSize="1.15rem"
            sx={{ color: "#2563eb" }}
          >
            {copy.header}
          </Typography>
        </Stack>
        <TelegramLanguageToggle />
      </Stack>

      {/* FILTERS */}
      <Stack spacing={1.2} mb={2.5}>
        {/* TOP CATEGORY */}
        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <MedicalServicesRoundedIcon fontSize="small" />
            </FilterIcon>
            <Box flex={1}>
              <Autocomplete
                options={availableTopCategories}
                value={
                  availableTopCategories.find((x) => x.id === topId) || null
                }
                getOptionLabel={getCategoryLabel}
                onChange={(e, val) => {
                  setTopId(val?.id ?? null);
                  setCatId(null);
                  setLowId(null);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    placeholder={copy.topCategory}
                    InputProps={{
                      ...params.InputProps,
                      disableUnderline: true,
                    }}
                  />
                )}
              />
            </Box>
            <ArrowForwardIosRoundedIcon sx={{ color: "#94a3b8" }} />
          </Stack>
        </FilterCard>

        {/* CATEGORY */}
        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <HealthAndSafetyRoundedIcon fontSize="small" />
            </FilterIcon>
            <Box flex={1}>
              <Autocomplete
                options={filteredCategories}
                value={
                  filteredCategories.find((x) => x.id === catId) || null
                }
                getOptionLabel={getCategoryLabel}
                onChange={(e, val) => {
                  setCatId(val?.id ?? null);
                  setLowId(null);
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    placeholder={copy.category}
                    InputProps={{
                      ...params.InputProps,
                      disableUnderline: true,
                    }}
                  />
                )}
              />
            </Box>
            <ArrowForwardIosRoundedIcon sx={{ color: "#94a3b8" }} />
          </Stack>
        </FilterCard>

        {/* LOW CATEGORY */}
        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <ChecklistRtlRoundedIcon fontSize="small" />
            </FilterIcon>
            <Box flex={1}>
              <Autocomplete
                options={filteredLowCategories}
                value={
                  filteredLowCategories.find((x) => x.id === lowId) || null
                }
                getOptionLabel={getCategoryLabel}
                onChange={(e, val) => setLowId(val?.id ?? null)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    placeholder={copy.lowCategory}
                    InputProps={{
                      ...params.InputProps,
                      disableUnderline: true,
                    }}
                  />
                )}
              />
            </Box>
            <ArrowForwardIosRoundedIcon sx={{ color: "#94a3b8" }} />
          </Stack>
        </FilterCard>

        {/* SEARCH */}
        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <SearchIcon />
            </FilterIcon>
            <Box
              sx={{ flex: 1, display: "flex", alignItems: "center", gap: 1 }}
            >
              <InputBase
                fullWidth
                placeholder={copy.searchPlaceholder}
                value={search}
                onChange={handleSearchChange}
                sx={{ fontWeight: 600, color: "#1f2937" }}
                endAdornment={
                  searchLoading ? (
                    <CircularProgress size={16} sx={{ color: "#2563eb" }} />
                  ) : null
                }
              />
              {lockedDoctor && (
                <IconButton
                  size="small"
                  onClick={() => {
                    setLockedDoctor(null);
                    setSelectedDoctor(null);
                    setSearch("");
                    setDoctors(defaultDoctors);
                    setSelectedTime("");
                    setAvailableTimesFromApi([]);
                  }}
                  sx={{
                    backgroundColor: "#e5e7eb",
                    color: "#111827",
                    "&:hover": { backgroundColor: "#d1d5db" },
                  }}
                >
                  <CloseRoundedIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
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
          borderRadius: 1,
          background: "linear-gradient(145deg,#e0e7ff 0%,#c7d2fe 100%)",
          boxShadow: "0 20px 45px rgba(99,102,241,0.25)",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Box>
            <Typography fontWeight={800} fontSize="1.15rem">
              {copy.pickDay}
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
                  if (!lockedDoctor) setSelectedDoctor(null);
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
          <Typography color="#1d4ed8" fontSize="0.9rem">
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
          <Typography
            textAlign="center"
            color="#6b7280"
            py={3}
            fontWeight={600}
          >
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
                    <Stack
                      direction="row"
                      spacing={0.5}
                      alignItems="center"
                    >
                      <StarRoundedIcon
                        sx={{ fontSize: 16, color: "#fbbf24" }}
                      />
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

                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    mt={0.5}
                  >
                    <AccessTimeRoundedIcon
                      sx={{ fontSize: 18, color: "#1e1b4b" }}
                    />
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
      <Box
        sx={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 12,
          px: 2,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Button
          fullWidth
          variant="contained"
          disabled={!selectedDoctor || !selectedTime}
          onClick={async () => {
            if (!selectedDoctor || !selectedTime) return;

            const date = selectedDay?.value || selectedDate;
            const lowCat = filteredLowCategories.find((l) => l.id === lowId);

            const treatTime = lowCat?.treatTime ?? 20;
            const price = lowCat?.price1 ?? 0;

            const startTime = `${date} ${selectedTime}`;
            const finishedTime = calcFinishedTime(
              date,
              selectedTime,
              treatTime
            );

            const payload = {
              patientId:
                window.Telegram?.WebApp?.initDataUnsafe?.user?.id || "",
              doctorId: selectedDoctor.id,
              lowCategoryId: lowId,
              topCategoryId: topId,
              categoryId: catId,
              status: 0,
              statusPayment: 0,
              description: "",
              price: price,
              notes: "",
              startTime: startTime,
              finishedTime: finishedTime,
            };

            try {
              const res = await api.post("/api/booking/save", payload);

              if (res.data?.resultCode === 0) {
                navigate("/telegram/booking/success", {
                  state: {
                    bookingId: res.data.data?.id,
                    date,
                    time: selectedTime,
                    doctorName: getDoctorName(selectedDoctor),
                    price,
                  },
                });
              } else {
                alert(
                  "Xatolik: " +
                    (res.data?.resultNote || "Bron saqlanmadi")
                );
              }
            } catch (e) {
              alert("Server xatosi!");
            }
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
