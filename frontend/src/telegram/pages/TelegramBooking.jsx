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
import MonetizationOnRoundedIcon from "@mui/icons-material/MonetizationOnRounded";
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
// TEXT COPY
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

// ---------------------------------------------
// HELPERS
// ---------------------------------------------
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

  const source = Array.isArray(datesList) && datesList.length ? datesList : fallbackDates;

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
  if (!date || !time) return "";
  const [h, m] = time.split(":").map(Number);
  const start = new Date(
    `${date}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`
  );
  start.setMinutes(start.getMinutes() + (Number.isFinite(treat) ? treat : 20));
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
  const [availableDates, setAvailableDates] = useState([]);
  const [availableTimesFromApi, setAvailableTimesFromApi] = useState([]);

  const days = useMemo(
    () => generateDays(activeLang, availableDates, 5),
    [activeLang, availableDates]
  );

  const [selectedDate, setSelectedDate] = useState(() => {
    const initialDays = generateDays(activeLang, [], 5);
    return initialDays[0]?.value || "";
  });
  const [selectedTime, setSelectedTime] = useState("");

  const [topCategories, setTopCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [lowCategories, setLowCategories] = useState([]);

  const [topId, setTopId] = useState(null);
  const [catId, setCatId] = useState(null);
  const [lowId, setLowId] = useState(null);

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [lockedDoctor, setLockedDoctor] = useState(null); // doctor mode bo‘lsa shu to‘ldiriladi

  const [search, setSearch] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // -------------------- DERIVED HELPERS --------------------
  const getCategoryLabel = (item) => {
    if (!item) return "";
    const ru = item.nameRu || item.name_ru || item.name || item.title || "";
    const uz = item.nameUz || item.name_uz || item.name || item.title || "";
    return activeLang === "ru" ? ru : uz;
  };

  const filteredCategories = useMemo(() => {
    // Hozircha kategoriyalarni topId bo‘yicha cheklamaymiz, agar kerak bo‘lsa bu yerga filter qo‘shish mumkin
    return categories || [];
  }, [categories]);

  const filteredLowCategories = useMemo(() => {
    const source = lowCategories || [];
    return source.filter(
      (l) =>
        (!topId || String(l.topCategoryId) === String(topId)) &&
        (!catId || String(l.categoryId) === String(catId))
    );
  }, [lowCategories, topId, catId]);

  const availableTopCategories = useMemo(() => topCategories || [], [topCategories]);

  const trimmedSearch = search.trim();
  const isSearchActive = trimmedSearch.length >= 2;

  const availableTimeOptions = useMemo(() => {
    const slotSet = new Set();
    (availableTimesFromApi || []).forEach((slot) => slot && slotSet.add(slot));
    doctors.forEach((doc) => {
      (doc?.availableTimes || []).forEach((slot) => slotSet.add(slot));
    });
    return Array.from(slotSet).sort((a, b) => {
      const aMinutes = slotToMinutes(a);
      const bMinutes = slotToMinutes(b);
      if (aMinutes === null || bMinutes === null) return (a || "").localeCompare(b || "");
      return aMinutes - bMinutes;
    });
  }, [doctors, availableTimesFromApi]);

  const filteredDoctors = useMemo(() => {
    if (!selectedTime) return doctors;
    return doctors.filter((doc) =>
      (doc?.availableTimes || []).includes(selectedTime)
    );
  }, [doctors, selectedTime]);

  const pickClosestTime = useCallback((slots) => {
    if (!Array.isArray(slots) || slots.length === 0) return "";
    const sorted = slots.slice().sort((a, b) => {
      const aMinutes = slotToMinutes(a);
      const bMinutes = slotToMinutes(b);
      if (aMinutes === null || bMinutes === null) {
        return (a || "").localeCompare(b || "");
      }
      return aMinutes - bMinutes;
    });
    return sorted[0];
  }, []);

  const getDoctorName = (doctor) =>
    [doctor?.firstname, doctor?.lastname].filter(Boolean).join(" ").trim() ||
    doctor?.doctorName ||
    doctor?.name ||
    "";

  const getDoctorSpeciality = (doctor) =>
    doctor?.specialityName || doctor?.specialization || doctor?.doctorSpeciality || "";

  const selectedDay = useMemo(
    () => days.find((d) => d.value === selectedDate),
    [days, selectedDate]
  );
  const selectedMonth = selectedDay?.month || "";

  const doctorsLoading = isSearchActive && !lockedDoctor ? searchLoading : slotsLoading;

  const getDoctorCode = (doctor) =>
    doctor?.id ? doctor.id.slice(0, 6).toUpperCase() : "-";

  const getDoctorRange = (doctor) => {
    const times = (doctor?.availableTimes || []).slice().sort();
    if (!times.length) return copy.noSlots;
    return `${times[0]} - ${times[times.length - 1]}`;
  };

  const displayedDoctors = filteredDoctors;
  const showEmptyState = !doctorsLoading && displayedDoctors.length === 0;

  // -------------------- EFFECTS --------------------

  // 1) Days list o‘zgarsa selectedDate moslashsin
  useEffect(() => {
    if (!days.length) return;
    setSelectedDate((prev) =>
      days.some((day) => day.value === prev) ? prev : days[0].value
    );
  }, [days]);

  // 2) Kategoriyalarni yuklash (static master)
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
          setTopCategories(topRes.data.data || []);
        }

        if (categoryRes.data?.resultCode === 0) {
          setCategories(categoryRes.data.data || []);
        }

        if (lowRes.data?.resultCode === 0) {
          setLowCategories(lowRes.data.data || []);
        }
      } catch (error) {
        console.log("Category error", error);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // 3) filteredCategories bilan catId mosligi
  useEffect(() => {
    const scoped = filteredCategories;
    if (!scoped.length) {
      if (catId) setCatId(null);
      return;
    }
    if (catId && !scoped.some((c) => c.id === catId)) {
      setCatId(null);
    }
  }, [filteredCategories, catId]);

  // 4) filteredLowCategories bilan lowId mosligi
  useEffect(() => {
    const scoped = filteredLowCategories;
    if (!scoped.length) {
      if (lowId) setLowId(null);
      return;
    }
    if (lowId && !scoped.some((l) => l.id === lowId)) {
      setLowId(null);
    }
  }, [filteredLowCategories, lowId]);

  // 5) V2 API orqali slotlar va shifokorlar (ikkala MODE uchun ham)
  useEffect(() => {
    if (!selectedDate) return;

    // Agar search active va hali doktor tanlanmagan bo‘lsa – faqat qidiruv rejimida turamiz,
    // backenddan filter bo‘yicha ma’lumot olmaymiz
    if (isSearchActive && !lockedDoctor) return;

    const payload = {
      date: selectedDate,
      lang: activeLang,
    };

    if (topId) payload.topCategoryId = topId;
    if (catId) payload.categoryId = catId;
    if (lowId) payload.lowCategoryId = lowId;

    let active = true;
    setSlotsLoading(true);

    (async () => {
      try {
        const res = await api.post("/api/booking/getAvailableTimeSlotsV2", payload);
        if (!active) return;

        if (res.data?.resultCode !== 0) {
          setDoctors([]);
          setAvailableDates([]);
          setAvailableTimesFromApi([]);
          return;
        }

        const data = res.data.data || {};

        // dates
        const rawDates = Array.isArray(data.dates) ? data.dates : [];
        const sanitizedDates = sanitizeDates(rawDates);
        setAvailableDates(sanitizedDates);

        // times
        const timeList = Array.isArray(data.times) ? data.times : [];
        setAvailableTimesFromApi(timeList);

        // optional: backenddan qaytgan kategoriyalarni ham yangilab turish mumkin
        if (Array.isArray(data.topCategories) && data.topCategories.length) {
          setTopCategories(data.topCategories);
        }
        if (Array.isArray(data.categories) && data.categories.length) {
          setCategories(data.categories);
        }
        if (Array.isArray(data.lowCategories) && data.lowCategories.length) {
          // bu yerda faqat id + nameUz bor, master lowCategories bilan birga ishlatamiz
          // hozircha master listni o‘zgartirmaymiz
        }

        const activeDateKey =
          (sanitizedDates.includes(selectedDate) && selectedDate) ||
          sanitizedDates[0] ||
          selectedDate;

        if (activeDateKey && activeDateKey !== selectedDate) {
          setSelectedDate(activeDateKey);
        }

        const dayDoctorsRaw =
          (activeDateKey && Array.isArray(data[activeDateKey]) && data[activeDateKey]) ||
          [];

        const normalized = dayDoctorsRaw.map((entry) => ({
          id: entry.doctorId,
          doctorId: entry.doctorId,
          doctorName: entry.doctorName,
          specialityName: entry.doctorSpeciality,
          doctorSpeciality: entry.doctorSpeciality,
          doctorWorkingHours: entry.doctorWorkingHours,
          availableTimes: Array.isArray(entry.availableTimes)
            ? entry.availableTimes
            : [],
          treatTime: entry.treatTime ?? null,
          price1: entry.price1 ?? null,
        }));

        let finalDoctors = normalized;

        // MODE 2: Doctor mode – faqat lockedDoctor ga mos doktorga filter qilamiz
        if (lockedDoctor && lockedDoctor.id) {
          finalDoctors = normalized.filter(
            (doc) => String(doc.id) === String(lockedDoctor.id)
          );
        }

        setDoctors(finalDoctors);

        // selectedDoctor ni yangilash (agar shu id bilan yangilangan bo‘lsa)
        if (selectedDoctor?.id) {
          const updated = finalDoctors.find(
            (d) => String(d.id) === String(selectedDoctor.id)
          );
          if (updated) {
            setSelectedDoctor(updated);
          } else {
            setSelectedDoctor(null);
          }
        }

        // tanlangan vaqt hali ham mavjudmi?
        if (selectedTime) {
          const unionTimes = new Set();
          finalDoctors.forEach((d) =>
            (d.availableTimes || []).forEach((t) => unionTimes.add(t))
          );
          (timeList || []).forEach((t) => unionTimes.add(t));

          if (!unionTimes.has(selectedTime)) {
            setSelectedTime("");
          }
        }
      } catch (err) {
        if (!active) return;
        console.error("Available time load error", err);
        setDoctors([]);
        setAvailableDates([]);
        setAvailableTimesFromApi([]);
      } finally {
        if (active) setSlotsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [
    selectedDate,
    topId,
    catId,
    lowId,
    activeLang,
    lockedDoctor,
    isSearchActive,
    selectedDoctor?.id,
    selectedTime,
  ]);

  // 6) Doktor qidirish (MODE 2 boshlanishi)
  useEffect(() => {
    if (!isSearchActive || lockedDoctor) {
      setSearchLoading(false);
      return;
    }

    let active = true;
    setSearchLoading(true);

    const handler = setTimeout(() => {
      (async () => {
        try {
          const res = await api.post("/api/doctor/search", {
            searchingText: trimmedSearch,
          });

          if (!active) return;

          if (res.data?.resultCode === 0) {
            const list = Array.isArray(res.data.data) ? res.data.data : [];
            const normalized = list.map((doc) => ({
              id: doc.id,
              firstname: doc.firstname,
              lastname: doc.lastname,
              doctorName:
                [doc.firstname, doc.lastname].filter(Boolean).join(" ").trim() ||
                doc.doctorName ||
                doc.name ||
                "",
              lowCategoryId: doc.lowCategoryId,
              photo: doc.photo,
              specialityName: doc.specialityName || doc.specialization || "",
            }));
            setDoctors(normalized);
            setSelectedDoctor(null);
            setSelectedTime("");
            setAvailableTimesFromApi([]);
          } else {
            setDoctors([]);
          }
        } catch (err) {
          if (!active) return;
          console.error("Doctor search error", err);
          setDoctors([]);
        } finally {
          if (active) setSearchLoading(false);
        }
      })();
    }, 350);

    return () => {
      active = false;
      clearTimeout(handler);
    };
  }, [isSearchActive, trimmedSearch, lockedDoctor]);

  // 7) Agar lockedDoctor yo‘q bo‘lsa va filterlar o‘zgarsa – tanlangan doktorni reset
  useEffect(() => {
    if (lockedDoctor) return;
    setSelectedDoctor(null);
    setSelectedTime("");
  }, [selectedDate, topId, catId, lowId, lockedDoctor]);

  // 8) Eng yaqin vaqtni avtomatik tanlash
  useEffect(() => {
    if (selectedTime || availableTimeOptions.length === 0) return;
    if (!doctors.length) return;
    const slotsWithDoctors = availableTimeOptions.filter((slot) =>
      doctors.some((doc) => (doc?.availableTimes || []).includes(slot))
    );
    const candidateSlots =
      slotsWithDoctors.length > 0 ? slotsWithDoctors : availableTimeOptions;
    const closest = pickClosestTime(candidateSlots);
    if (closest) {
      setSelectedTime(closest);
    }
  }, [availableTimeOptions, doctors, selectedTime, pickClosestTime]);

  // 9) Agar selectedTime doctorlardan yo‘qolsa – reset
  useEffect(() => {
    if (!selectedTime) return;
    const stillAvailable = doctors.some((doc) =>
      (doc?.availableTimes || []).includes(selectedTime)
    );
    if (!stillAvailable) {
      setSelectedTime("");
    }
  }, [doctors, selectedTime]);

  // 10) filteredDoctors o‘zgarganda selectedDoctorni sync qilish
  useEffect(() => {
    if (!selectedDoctor?.id) return;
    const updated = filteredDoctors.find(
      (doc) => String(doc.id) === String(selectedDoctor.id)
    );
    if (!updated) {
      setSelectedDoctor(null);
      return;
    }
    if (updated !== selectedDoctor) {
      setSelectedDoctor(updated);
    }
  }, [filteredDoctors, selectedDoctor]);

  // 11) selectedDoctor va selectedTime mos bo‘lmasligi holatini tozalash
  useEffect(() => {
    if (
      selectedDoctor &&
      selectedTime &&
      !(selectedDoctor.availableTimes || []).includes(selectedTime)
    ) {
      setSelectedTime("");
    }
  }, [selectedDoctor, selectedTime]);

  // 12) tashqi sahifadan doctor bilan kelish (navigate state orqali)
  const handleDoctorSelect = useCallback(
    (doctor) => {
      if (!doctor) return;

      const name =
        [doctor.firstname, doctor.lastname].filter(Boolean).join(" ").trim() ||
        doctor.doctorName ||
        doctor.name ||
        "";

      const locked = {
        ...doctor,
        id: doctor.id,
        doctorName: name,
      };

      setLockedDoctor(locked);
      setSelectedDoctor(locked);
      setSearch(name);
      setSelectedTime("");

      // Agar doctor.lowCategoryId bor bo‘lsa, mos top/category/low ni avtomatik tanlaymiz
      if (doctor.lowCategoryId && lowCategories.length) {
        const low = lowCategories.find(
          (l) => String(l.id) === String(doctor.lowCategoryId)
        );
        if (low) {
          setTopId(low.topCategoryId ?? null);
          setCatId(low.categoryId ?? null);
          setLowId(low.id ?? null);
        }
      }
    },
    [lowCategories]
  );

  useEffect(() => {
    const doctorFromState = location.state?.doctor;
    if (doctorFromState) {
      handleDoctorSelect(doctorFromState);
    }
  }, [location.state, handleDoctorSelect]);

  // 13) Agar vaqt tanlangan, lekin selectedDoctor uni o‘z ichiga olmasa – fallback doctor
  useEffect(() => {
    if (!selectedTime) return;
    if (selectedDoctor && (selectedDoctor.availableTimes || []).includes(selectedTime)) {
      return;
    }
    const fallbackDoctor = displayedDoctors.find((doc) =>
      (doc?.availableTimes || []).includes(selectedTime)
    );
    if (fallbackDoctor) {
      setSelectedDoctor(fallbackDoctor);
    }
  }, [displayedDoctors, selectedDoctor, selectedTime]);

  // -------------------- HANDLERS --------------------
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
      // Search tozalansa – doctor mode dan chiqamiz, filter mode
      setLockedDoctor(null);
      setSelectedDoctor(null);
      setDoctors([]);
      setSelectedTime("");
      setAvailableTimesFromApi([]);
      return;
    }

    // Agar lockedDoctor bor edi va endi nom o‘zgarsa – doctor mode ni bekor qilamiz
    if (lockedDoctor && normalized !== lockedName) {
      setLockedDoctor(null);
      setSelectedDoctor(null);
      setSelectedTime("");
      setAvailableTimesFromApi([]);
    }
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
        {/* TOP CATEGORY */}
        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <MedicalServicesRoundedIcon fontSize="small" />
            </FilterIcon>
            <Box flex={1}>
              <Autocomplete
                options={availableTopCategories}
                value={availableTopCategories.find((x) => x.id === topId) || null}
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
                    InputProps={{ ...params.InputProps, disableUnderline: true }}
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
                value={filteredCategories.find((x) => x.id === catId) || null}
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
                    InputProps={{ ...params.InputProps, disableUnderline: true }}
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
                value={filteredLowCategories.find((x) => x.id === lowId) || null}
                getOptionLabel={getCategoryLabel}
                onChange={(e, val) => setLowId(val?.id ?? null)}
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

        {/* SEARCH DOCTOR */}
        <FilterCard>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <SearchIcon />
            </FilterIcon>
            <Box sx={{ flex: 1, display: "flex", alignItems: "center", gap: 1 }}>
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
                    setDoctors([]);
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
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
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
                  // lockedDoctor ni o‘zgartirmaymiz – bir doktor bilan sanani almashtirishga ruxsat beramiz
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
                    borderRadius: "2px",
                    py: "10px",
                    background: isActive ? "#1d4ed8" : "#F1F5F9",
                    color: isActive ? "#fff" : "#1d4ed8",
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
      <Box sx={{ mt: 3, mb:3 }}>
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
            const doctorWorkingHours = d.doctorWorkingHours || "—";
            const price = d.price1 || "—";
            const rating = d.rating ?? "5.0";
            return (
              <Paper
                key={d.id}
                onClick={() => handleDoctorSelect(d)}
                sx={{
                  borderRadius: 2,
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
                      {doctorWorkingHours} 
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={0.7}
                    mt={0.5}
                    sx={{
                      background: "#F1F5F9",
                      borderRadius: "10px",
                      px: 1.2,
                      py: 0.6,
                      width: "fit-content"
                    }}
                  >
                    <MonetizationOnRoundedIcon sx={{ fontSize: 18, color: "#1e1b4b" }} />

                    {/* Narx */}
                    <Typography
                      fontWeight={800}
                      color="#1e1b4b"
                      fontSize="0.95rem"
                      sx={{ whiteSpace: "nowrap" }}
                    >
                      {Number(price).toLocaleString("fr-FR")}
                    </Typography>

                    {/* So'm */}
                    <Typography
                      fontWeight={600}
                      color="#475569"
                      fontSize="0.8rem"
                      sx={{ ml: 0.3 }}
                    >
                      so'm
                    </Typography>
                  </Stack>

                </Box>           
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

            // localStorage’dan patientni olish
            let userData = null;
            try {
              userData = JSON.parse(localStorage.getItem("userData"));
            } catch (e) {
              alert("User ma’lumot noto‘g‘ri!");
              return;
            }

            if (!userData?.id) {
              alert("User aniqlanmadi! Qayta login qiling.");
              return;
            }

            const realPatientId = userData.id; // 👈 ASOSIY JOY

            const date = selectedDay?.value || selectedDate;
            const treatTime =
              selectedDoctor?.treatTime != null ? selectedDoctor.treatTime : 20;
            const price = selectedDoctor?.price1 != null ? selectedDoctor.price1 : 0;

            // Kategoriya ID larini ishonchli shakllantirish
            let effectiveLowId = lowId;
            let effectiveTopId = topId;
            let effectiveCatId = catId;

            // Agar lowId bo'sh bo'lsa, doktordan olishga harakat qilamiz
            if (!effectiveLowId && selectedDoctor.lowCategoryId) {
              effectiveLowId = selectedDoctor.lowCategoryId;
            }

            // Agar lowId bor, lekin top/category yo'q bo'lsa, lowCategories dan to'ldiramiz
            if (effectiveLowId && (!effectiveTopId || !effectiveCatId)) {
              const low = lowCategories.find(
                (l) => String(l.id) === String(effectiveLowId)
              );
              if (low) {
                if (!effectiveTopId) effectiveTopId = low.topCategoryId ?? null;
                if (!effectiveCatId) effectiveCatId = low.categoryId ?? null;
              }
            }

            // Hali ham kerakli ID lar yo'q bo'lsa, foydalanuvchiga xabar beramiz
            if (!effectiveLowId || !effectiveTopId || !effectiveCatId) {
              alert(
                "Xizmat kategoriyasi aniqlanmadi. Iltimos yuqori/katеgoriya/қуйи kategoriya ni to'liq tanlang."
              );
              return;
            }

            // "2025-11-26T14:00:00" format qilish
            const formatTime = (d, t) => {
              const [h, m] = t.split(":");
              return `${d}T${h.padStart(2, "0")}:${m.padStart(2, "0")}:00`;
            };

            const startTime = formatTime(date, selectedTime);

            const finishedTime = (() => {
              const [h, m] = selectedTime.split(":").map(Number);
              const dt = new Date(`${date}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`);
              dt.setMinutes(dt.getMinutes() + treatTime);
              return dt.toISOString().slice(0, 19);
            })();

            const payload = {
              patientId: realPatientId,
              doctorId: selectedDoctor.id,
              lowCategoryId: Number(effectiveLowId),
              topCategoryId: Number(effectiveTopId),
              categoryId: Number(effectiveCatId),
              bookType: "TG",

              status: 0,
              statusPayment: 0,

              description: "Follow-up consultation",
              paymentType: "cash",
              price: price,

              startTime: startTime,
              bookingTime: null,
              finishedTime: finishedTime,
              realFinishedTime: null,

              notes: ""
            };

            try {
              const res = await api.post("/api/booking/save", payload);

              if (res.data?.resultCode === 0) {
                navigate("/telegram/booking/accept", {
                  state: {
                    booking: res.data.data,     
                    doctor: selectedDoctor,     
                    date,
                    time: selectedTime,
                    price,
                  },
                });

              } else {
                alert("Xatolik: " + (res.data?.resultNote || "Bron saqlanmadi"));
              }
            } catch (e) {
              console.error(e);
              alert("Server xatosi!");
            }
          }}


          startIcon={<CreditCardRoundedIcon />}
          sx={{
            maxWidth: 540,
            borderRadius: 2,
            py: 0.8,
            fontWeight: 700,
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
