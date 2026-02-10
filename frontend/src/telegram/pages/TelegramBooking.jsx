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
  Modal,
} from "@mui/material";
import { styled } from "@mui/material/styles";

import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import MonetizationOnRoundedIcon from "@mui/icons-material/MonetizationOnRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import SearchIcon from "@mui/icons-material/Search";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import ChecklistRtlRoundedIcon from "@mui/icons-material/ChecklistRtlRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

import Autocomplete from "@mui/material/Autocomplete";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import api from "../../api/axios";
import { lowCategoryAPI } from "../../api/categories";

import useSwipeNavigation from "../hooks/useSwipeNavigation";
import useTelegramBackButton from "../hooks/useTelegramBackButton";
import useTelegramViewport from "../hooks/useTelegramViewport";
import TelegramLanguageToggle from "../components/TelegramLanguageToggle";
import { getTelegramLang } from "../utils/language";

// ---------------------------------------------
// SMART SEARCH (modal doctor list filter)
// ---------------------------------------------
const normalizeText = (text) => {
  if (!text) return "";
  return text.toLowerCase().trim().replace(/h/g, "x");
};
const latCyMap = {
  "o'": "Сћ",
  "g'": "Т“",
  ch: "С‡",
  sh: "С€",
  yo: "С‘",
  yu: "СЋ",
  ya: "СЏ",
  h: "С…",
  q: "Т›",
};
const cyLatMap = {
  "Сћ": "o'",
  "Т“": "g'",
  "С‡": "ch",
  "С€": "sh",
  "С‘": "yo",
  "СЋ": "yu",
  "СЏ": "ya",
  "С…": "h",
  "Т›": "q",
};
const smartMatch = (target, search) => {
  if (!target || !search) return false;
  const nTarget = normalizeText(target);
  let nSearch = normalizeText(search);
  if (nTarget.includes(nSearch)) return true;
  Object.keys(latCyMap).sort((a, b) => b.length - a.length).forEach((key) => {
    nSearch = nSearch.split(key).join(latCyMap[key]);
  });
  if (nTarget.includes(nSearch)) return true;
  let transLat = normalizeText(search);
  Object.keys(cyLatMap).sort((a, b) => b.length - a.length).forEach((key) => {
    transLat = transLat.split(key).join(cyLatMap[key]);
  });
  return nTarget.includes(transLat);
};

// ---------------------------------------------
// STYLES
// ---------------------------------------------
const Page = styled(Box)({
  minHeight: "100dvh",
  overflowY: "auto",
  WebkitOverflowScrolling: "touch",
  background: "linear-gradient(180deg, #f7f8ff 0%, #f3f6ff 30%, #ffffff 100%)",
  padding: "16px 14px 110px",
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

const RESTRICTED_DOCTOR_ID = "cacc445a-a1dc-4651-9002-fed7c0ccb6dd";
const AUTHORIZED_USER_LOGIN = "998931792019";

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

const parseIsoDateLocal = (dateString) => {
  if (!dateString || typeof dateString !== "string") return null;
  const safe = dateString.trim().slice(0, 10);
  const dt = new Date(`${safe}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
};

const sanitizeDates = (list = []) => {
  const todayIso = getLocalISODate();
  const filtered = (Array.isArray(list) ? list : [])
    .map((d) => d && String(d))
    .filter((d) => {
      if (!d) return false;
      const dt = parseIsoDateLocal(d);
      return !!dt && !Number.isNaN(dt.getTime()) && d >= todayIso;
    });
  if (filtered.length) return filtered;
  if (Array.isArray(list) && list.length > 0) {
    return [todayIso];
  }
  return [];
};

const generateDays = (t, datesList = null, cnt = 5) => {
  const today = new Date();
  const fallbackDates = Array.from({ length: cnt }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return getLocalISODate(d);
  });

  // If caller passes null/undefined, use fallback dates.
  // If caller passes [], it means "no available dates" and must stay empty.
  const source = datesList == null ? fallbackDates : (Array.isArray(datesList) ? datesList : []);
  const daysArr = t('tg_booking_days', { returnObjects: true });
  const monthsArr = t('tg_booking_months', { returnObjects: true });

  return source
    .map((dateString) => {
      const d = parseIsoDateLocal(dateString);
      if (!d || Number.isNaN(d.getTime())) return null;
      return {
        value: dateString,
        label: d.getDate(),
        weekday: daysArr[d.getDay()],
        month: monthsArr[d.getMonth()],
      };
    })
    .filter(Boolean);
};

const WEEKDAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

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
  const { t, i18n } = useTranslation();
  const activeLang = getTelegramLang(i18n.language);

  useSwipeNavigation();
  useTelegramBackButton(() => navigate(-1), [navigate]);
  useTelegramViewport();

  // -------------------- STATE --------------------
  const [availableDates, setAvailableDates] = useState([]);
  const [availableTimesFromApi, setAvailableTimesFromApi] = useState([]);
  const [globalOnlineWeekdays, setGlobalOnlineWeekdays] = useState(null); // null => no restriction
  const [doctorOnlineWeekdaysMap, setDoctorOnlineWeekdaysMap] = useState({});
  const [onlineRulesLoaded, setOnlineRulesLoaded] = useState(false);

  const [selectedDate, setSelectedDate] = useState(() => {
    const initialDays = generateDays(t, [], 5);
    return initialDays[0]?.value || "";
  });
  const [selectedTime, setSelectedTime] = useState("");

  const [lowCategories, setLowCategories] = useState([]);

  const [topId, setTopId] = useState(null);
  const [catId, setCatId] = useState(null);
  const [lowId, setLowId] = useState(null);

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [lockedDoctor, setLockedDoctor] = useState(null); // doctor mode boРІР‚Вlsa shu toРІР‚Вldiriladi

  const [search, setSearch] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // New state for bidirectional filtering
  const [doctorServicesIds, setDoctorServicesIds] = useState(null); // null means no doctor selected, empty array means doctor has no services

  // Doctor select modal (list + search like Dashboard)
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [modalDoctorList, setModalDoctorList] = useState([]);
  const [modalSearch, setModalSearch] = useState("");
  const [modalLoadingDoctors, setModalLoadingDoctors] = useState(false);
  const [userLogin, setUserLogin] = useState("");

  const isAuthorizedUser = userLogin === AUTHORIZED_USER_LOGIN;
  const rawDoctorUnavailableMessage = t("tg_booking_doctor_online_unavailable");
  const doctorUnavailableMessage =
    rawDoctorUnavailableMessage && rawDoctorUnavailableMessage !== "tg_booking_doctor_online_unavailable"
      ? rawDoctorUnavailableMessage
      : "Ушбу доктор ҳозирда онлайн қабул қилмайди.";
  const rawSelectedDoctorId =
    lockedDoctor?.userId ||
    lockedDoctor?.id ||
    selectedDoctor?.userId ||
    selectedDoctor?.id ||
    null;
  const selectedDoctorId = rawSelectedDoctorId ? String(rawSelectedDoctorId).trim() : null;

  const isDateAllowedByOnlineRules = useCallback((dateString, doctorId) => {
    if (!dateString) return false;
    const dt = parseIsoDateLocal(dateString);
    if (!dt || Number.isNaN(dt.getTime())) return false;

    const weekdayKey = WEEKDAY_KEYS[dt.getDay()];
    if (!weekdayKey) return false;

    if (globalOnlineWeekdays instanceof Set && !globalOnlineWeekdays.has(weekdayKey)) {
      return false;
    }

    const normalizedDoctorId = doctorId ? String(doctorId).trim() : "";
    const doctorRule =
      (normalizedDoctorId && doctorOnlineWeekdaysMap?.[normalizedDoctorId]) ||
      null;

    if (normalizedDoctorId && onlineRulesLoaded && !doctorRule) {
      return false;
    }

    if (doctorRule && normalizedDoctorId) {
      const status = doctorRule[weekdayKey];
      if (Number(status) !== 1) return false;
    }

    return true;
  }, [globalOnlineWeekdays, doctorOnlineWeekdaysMap, onlineRulesLoaded]);

  const extendAllowedDates = useCallback((dates = [], cnt = 5, doctorId = null) => {
    const base = Array.isArray(dates) ? dates.filter(Boolean) : [];
    const result = [];
    const seen = new Set();

    base.forEach((d) => {
      if (isDateAllowedByOnlineRules(d, doctorId) && !seen.has(d)) {
        result.push(d);
        seen.add(d);
      }
    });

    let cursor = parseIsoDateLocal(getLocalISODate()) || new Date();
    if (base.length) {
      const lastBase = parseIsoDateLocal(base[base.length - 1]);
      if (lastBase && !Number.isNaN(lastBase.getTime())) cursor = lastBase;
    }

    let guard = 0;
    while (result.length < cnt && guard < 120) {
      cursor = new Date(cursor);
      cursor.setDate(cursor.getDate() + 1);
      const nextDate = getLocalISODate(cursor);
      if (!seen.has(nextDate) && isDateAllowedByOnlineRules(nextDate, doctorId)) {
        result.push(nextDate);
        seen.add(nextDate);
      }
      guard += 1;
    }

    return result;
  }, [isDateAllowedByOnlineRules]);

  const days = useMemo(() => {
    const normalizedDates = sanitizeDates(availableDates);
    const effectiveDates = extendAllowedDates(normalizedDates, 5, selectedDoctorId);
    return generateDays(t, effectiveDates, 5);
  }, [t, availableDates, selectedDoctorId, extendAllowedDates]);

  // -------------------- DERIVED HELPERS --------------------
  const getCategoryLabel = (item) => {
    if (!item) return "";
    const ru = item.nameRu || item.name_ru || item.name || item.title || "";
    const uz = item.nameUz || item.name_uz || item.name || item.title || "";
    return activeLang === "ru" ? ru : uz;
  };

  const filteredLowCategories = useMemo(() => {
    const source = lowCategories || [];
    // 1. Filter by show=1
    let result = source.filter(
      (l) => l.show === 1 || l.show === "1"
    );

    // 2. If a doctor is locked/selected, filter by their services (when loaded)
    if (lockedDoctor) {
      if (doctorServicesIds && doctorServicesIds.size > 0) {
        result = result.filter(l => doctorServicesIds.has(String(l.id)));
      }
      // Shifokor xizmatlari yuklanayotganda boРІР‚Вsh qaytirmaymiz РІР‚вЂњ lowId ochilib ketmasin
    }

    return result;
  }, [lowCategories, lockedDoctor, doctorServicesIds]);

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

  // Bugun tanlanganida: faqat hozirgi vaqt + 30 daqiqadan keyingi vaqtlar koРІР‚Вrinadi
  const displayedTimeOptions = useMemo(() => {
    const today = getLocalISODate();
    if (selectedDate !== today) return availableTimeOptions;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const cutoff = currentMinutes;
    return availableTimeOptions.filter((slot) => {
      const m = slotToMinutes(slot);
      return m !== null && m >= cutoff;
    });
  }, [availableTimeOptions, selectedDate]);

  const filteredDoctors = useMemo(() => {
    if (!selectedTime) return doctors;
    return doctors.filter((doc) =>
      (doc?.availableTimes || []).includes(selectedTime)
    );
  }, [doctors, selectedTime]);

  const getDoctorName = (doctor) =>
    [doctor?.firstname, doctor?.lastname].filter(Boolean).join(" ").trim() ||
    doctor?.doctorName ||
    doctor?.name ||
    "";

  /** FISH: Familiya Ism Sharif (lastname firstname middlename) for select display */
  const getDoctorFISH = (doctor) =>
    [doctor?.lastname, doctor?.firstname, doctor?.middlename].filter(Boolean).join(" ").trim() ||
    doctor?.fullname ||
    getDoctorName(doctor) ||
    "";

  const filteredModalDoctors = useMemo(() => {
    if (!modalSearch.trim()) return modalDoctorList;
    return (modalDoctorList || []).filter((doc) =>
      smartMatch(getDoctorFISH(doc), modalSearch) || smartMatch(doc.specialityName || "", modalSearch)
    );
  }, [modalDoctorList, modalSearch]);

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

  const getDoctorSpeciality = (doctor) =>
    doctor?.specialityName || doctor?.specialization || doctor?.doctorSpeciality || "";

  const selectedDay = useMemo(
    () => days.find((d) => d.value === selectedDate),
    [days, selectedDate]
  );
  const selectedMonth = selectedDay?.month || "";

  const doctorsLoading = isSearchActive && !lockedDoctor ? searchLoading : slotsLoading;
  const hasDoctorSelection = Boolean(selectedDoctorId);
  const showDoctorUnavailableState = hasDoctorSelection && onlineRulesLoaded && days.length === 0;



  const getDoctorCode = (doctor) =>
    doctor?.id ? doctor.id.slice(0, 6).toUpperCase() : "-";

  const displayedDoctors = filteredDoctors;
  const showEmptyState = !doctorsLoading && displayedDoctors.length === 0;

  // -------------------- EFFECTS --------------------

  // Online schedule rules (global weekdays + doctor weekdays)
  useEffect(() => {
    let active = true;
    setOnlineRulesLoaded(false);

    (async () => {
      try {
        const [globalRes, doctorRes] = await Promise.all([
          api.post("/api/online-working-days/getAll", {}),
          api.post("/api/doctor-online-days/getAll", {}),
        ]);

        if (!active) return;

        if (globalRes.data?.resultCode === 0 && Array.isArray(globalRes.data?.data)) {
          const enabledDays = new Set(
            globalRes.data.data
              .filter((row) => Number(row?.enabled) === 1 && row?.dayOfWeek)
              .map((row) => String(row.dayOfWeek).toLowerCase())
          );
          setGlobalOnlineWeekdays(enabledDays);
        } else {
          setGlobalOnlineWeekdays(null);
        }

        if (doctorRes.data?.resultCode === 0 && Array.isArray(doctorRes.data?.data)) {
          const map = {};
          doctorRes.data.data.forEach((row) => {
            const userId = row?.userId ? String(row.userId).trim() : "";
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
          setDoctorOnlineWeekdaysMap(map);
        } else {
          setDoctorOnlineWeekdaysMap({});
        }
      } catch (error) {
        if (!active) return;
        setGlobalOnlineWeekdays(null);
        setDoctorOnlineWeekdaysMap({});
      } finally {
        if (!active) return;
        setOnlineRulesLoaded(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // 1) Days list oРІР‚Вzgarsa selectedDate moslashsin
  useEffect(() => {
    if (!days.length) return;
    setSelectedDate((prev) =>
      days.some((day) => day.value === prev) ? prev : days[0].value
    );
  }, [days]);

  // 2) Quyi kategoriyalarni yuklash (faqat show=1 bo'lganlar)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const lowRes = await lowCategoryAPI.getAll();
        if (!active) return;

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

  // 3) filteredLowCategories bilan lowId mosligi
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

  // 4b) Doctor modal ochilganda shifokorlar roРІР‚Вyxatini yuklash
  useEffect(() => {
    if (!doctorModalOpen) {
      setModalSearch("");
      return;
    }
    let active = true;
    setModalLoadingDoctors(true);
    (async () => {
      try {
        const payload = { searchingText: "" };
        if (lowId) payload.lowCategoryId = lowId;
        const res = await api.post("/api/doctor/search", payload);
        if (!active) return;
        if (res.data?.resultCode === 0) {
          const list = Array.isArray(res.data.data) ? res.data.data : [];

          const normalized = list
            .filter(d => {
              if (!isAuthorizedUser && String(d.id) === RESTRICTED_DOCTOR_ID) {
                return false;
              }
              return true;
            })
            .map((d) => ({
              id: d.id,
              firstname: d.firstname,
              lastname: d.lastname,
              middlename: d.middlename,
              fullname: [d.lastname, d.firstname, d.middlename].filter(Boolean).join(" ").trim() || [d.firstname, d.lastname].filter(Boolean).join(" ").trim(),
              doctorName: [d.firstname, d.lastname].filter(Boolean).join(" ").trim(),
              specialityName: d.specialityName || d.description?.split("|").pop() || "",
              photo: d.photo,
              lowCategoryId: d.lowCategoryId,
            }));
          setModalDoctorList(normalized);
        } else {
          setModalDoctorList([]);
        }
      } catch (e) {
        if (active) setModalDoctorList([]);
      } finally {
        if (active) setModalLoadingDoctors(false);
      }
    })();
    return () => { active = false; };
  }, [doctorModalOpen, lowId, isAuthorizedUser]);

  // 5) V2 API orqali slotlar va shifokorlar РІР‚вЂњ faqat shifokor tanlanganida yuklanadi
  useEffect(() => {
    if (!selectedDate) return;

    // Shifokor tanlanmagan boРІР‚Вlsa vaqtlar yuklanmasin va eski maРІР‚в„ўlumot tozalansin
    if (!lockedDoctor) {
      setDoctors([]);
      setAvailableTimesFromApi([]);
      return;
    }

    // WAITING FOR SERVICES: Agar doktor tanlangan bo'lsa, uning xizmatlari yuklanib bo'lishini kutamiz
    // Bu "doctor/services" so'rovi tugagandan keyin ishga tushishini ta'minlaydi
    if (lockedDoctor && doctorServicesIds === null) {
      return;
    }

    // Agar search active va hali doktor tanlanmagan boРІР‚Вlsa РІР‚вЂњ backenddan filter boРІР‚Вyicha maРІР‚в„ўlumot olmaymiz
    if (isSearchActive && !lockedDoctor) {
      console.log("Effect 481: Skipping because search is active and NO doctor locked");
      return;
    }

    console.log("Effect 481: Starting fetch. Date:", selectedDate, "Doctor:", selectedDoctorId, "LowId:", lowId);

    const payload = {
      date: selectedDate,
      lang: activeLang,
      doctorId: selectedDoctorId || null,
    };

    // Faqat lowId bo'lsa ham ishlaydi, topId va catId ixtiyoriy
    // Payload ID larini string ko'rinishida jo'natamiz (Bookings.jsx kabi)
    // 1. Agar lowCategories ro'yxatidan lowId bo'yicha obiectni topsak, o'sha objectni ichidagi parent ID larni ishlatamiz
    // Bu Admin Panel (Bookings.jsx) dagi mantiq bilan bir xil
    let finalTopId = topId;
    let finalCatId = catId;

    if (lowId && lowCategories.length > 0) {
      const foundLow = lowCategories.find(lc => String(lc.id) === String(lowId));
      if (foundLow) {
        // STRICTLY use foundLow values, overriding state (even if null) to prevent stale IDs
        finalTopId = foundLow.topCategoryId;
        finalCatId = foundLow.categoryId;
      }
    }

    if (lowId) payload.lowCategoryId = String(lowId);
    if (finalTopId) payload.topCategoryId = String(finalTopId);
    if (finalCatId) payload.categoryId = String(finalCatId);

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
        const filteredAndExtendedDates = extendAllowedDates(
          sanitizedDates,
          5,
          selectedDoctorId || null
        );
        setAvailableDates(filteredAndExtendedDates);

        // times
        const timeList = Array.isArray(data.times) ? data.times : [];
        setAvailableTimesFromApi(timeList);

        // optional: backenddan qaytgan kategoriyalarni ham yangilab turish mumkin
        // TopCategories va Categories endi ishlatilmaydi - faqat LowCategory ishlatiladi
        if (Array.isArray(data.lowCategories) && data.lowCategories.length) {
          // bu yerda faqat id + nameUz bor, master lowCategories bilan birga ishlatamiz
          // hozircha master listni oРІР‚Вzgartirmaymiz
        }

        const activeDateKey =
          (filteredAndExtendedDates.includes(selectedDate) && selectedDate) ||
          filteredAndExtendedDates[0] ||
          selectedDate;

        if (activeDateKey && activeDateKey !== selectedDate) {
          setSelectedDate(activeDateKey);
        }

        const dayDoctorsRaw =
          (activeDateKey && Array.isArray(data[activeDateKey]) && data[activeDateKey]) ||
          [];

        const normalized = dayDoctorsRaw.map((entry) => ({
          id: entry.doctorId,
          userId: entry.userId || entry.doctorId,
          doctorId: entry.doctorId,
          // Doctor login (backend User.login) if provided РІР‚вЂњ used to enable Telegram booking
          login: entry.login || entry.doctorLogin || entry.username || "",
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

        let finalDoctors = normalized.filter(doc => {
          if (!isAuthorizedUser && String(doc.id) === RESTRICTED_DOCTOR_ID) {
            return false;
          }
          return true;
        });

        // MODE 2: Doctor mode РІР‚вЂњ faqat lockedDoctor ga mos doktorga filter qilamiz
        if (lockedDoctor && selectedDoctorId) {
          finalDoctors = normalized.filter(
            (doc) => String(doc.userId || doc.id) === String(selectedDoctorId)
          );
        }

        setDoctors(finalDoctors);

        // selectedDoctor ni yangilash (agar shu id bilan yangilangan boРІР‚Вlsa)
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
    lowId,
    topId,
    catId,
    activeLang,
    lockedDoctor,
    selectedDoctorId,
    doctorServicesIds, // Added dependency
    isSearchActive,
    isAuthorizedUser,
    selectedDoctor?.id,
    selectedTime,
    extendAllowedDates,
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
          // Pass lowCategoryId if selected (Service -> Doctor filtering)
          const payload = {
            searchingText: trimmedSearch,
          };
          if (lowId) {
            payload.lowCategoryId = lowId;
          }

          const res = await api.post("/api/doctor/search", payload);

          if (!active) return;

          if (res.data?.resultCode === 0) {
            const list = Array.isArray(res.data.data) ? res.data.data : [];
            const normalized = list
              .filter(doc => {
                if (!isAuthorizedUser && String(doc.id) === RESTRICTED_DOCTOR_ID) {
                  return false;
                }
                return true;
              })
              .map((doc) => ({
                id: doc.id,
                firstname: doc.firstname,
                lastname: doc.lastname,
                // Doctor login (backend User.login) if provided
                login: doc.login || doc.username || "",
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
  }, [isSearchActive, trimmedSearch, lockedDoctor, lowId, isAuthorizedUser]);

  // 7) Agar lockedDoctor yo'q bo'lsa va filterlar o'zgarsa РІР‚вЂњ tanlangan doktorni reset
  useEffect(() => {
    if (lockedDoctor) return;
    setSelectedDoctor(null);
    setSelectedTime("");
  }, [selectedDate, lowId, topId, catId, lockedDoctor]);

  // 8) Eng yaqin vaqtni avtomatik tanlash (faqat koРІР‚Вrsatiladigan vaqtlar ichidan)
  useEffect(() => {
    if (selectedTime || displayedTimeOptions.length === 0) return;
    if (!doctors.length) return;
    const slotsWithDoctors = displayedTimeOptions.filter((slot) =>
      doctors.some((doc) => (doc?.availableTimes || []).includes(slot))
    );
    const candidateSlots =
      slotsWithDoctors.length > 0 ? slotsWithDoctors : displayedTimeOptions;
    const closest = pickClosestTime(candidateSlots);
    if (closest) {
      setSelectedTime(closest);
    }
  }, [displayedTimeOptions, doctors, selectedTime, pickClosestTime]);

  // 9) Agar selectedTime doctorlardan yoРІР‚Вqolsa РІР‚вЂњ reset
  useEffect(() => {
    if (!selectedTime) return;
    const stillAvailable = doctors.some((doc) =>
      (doc?.availableTimes || []).includes(selectedTime)
    );
    if (!stillAvailable) {
      setSelectedTime("");
    }
  }, [doctors, selectedTime]);

  // 9b) Agar selectedTime displayedTimeOptions da yoРІР‚Вq boРІР‚Вlsa (mas. bugun oРІР‚Вtgan vaqt) РІР‚вЂњ reset
  useEffect(() => {
    if (!selectedTime) return;
    if (!displayedTimeOptions.includes(selectedTime)) {
      setSelectedTime("");
    }
  }, [displayedTimeOptions, selectedTime]);

  // 10) filteredDoctors oРІР‚Вzgarganda selectedDoctorni sync qilish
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

  // 11) selectedDoctor va selectedTime mos boРІР‚Вlmasligi holatini tozalash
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
      const fish = getDoctorFISH(doctor);

      const locked = {
        ...doctor,
        id: doctor.id,
        userId: doctor.userId || doctor.id,
        doctorName: fish || name,
      };

      setLockedDoctor(locked);
      setSelectedDoctor(locked);
      setSearch(fish || name);
      setSelectedTime("");

      // Agar doctor.lowCategoryId bor boРІР‚Вlsa va hali kategoriya tanlanmagan bo'lsa, mosini tanlaymiz
      if (!lowId && doctor.lowCategoryId && lowCategories.length) {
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
    [lowCategories, lowId]
  );

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("userData") || "{}");
      setUserLogin(user.login || "");
    } catch (e) {
      setUserLogin("");
    }
  }, []);

  useEffect(() => {
    if (!isAuthorizedUser) return;
    if (lockedDoctor) return;
    if (location.state?.doctor) return;
    handleDoctorSelect({
      id: RESTRICTED_DOCTOR_ID,
      doctorName: "Shifokor",
      firstname: "",
      lastname: "",
      middlename: "",
    });
  }, [isAuthorizedUser, lockedDoctor, location.state, handleDoctorSelect]);

  const handleSelectDoctorFromModal = useCallback(
    (doctor) => {
      setDoctorModalOpen(false);
      handleDoctorSelect(doctor);
    },
    [handleDoctorSelect]
  );

  // Doctor/services: Xizmat turi yoki Shifokor tanlanganda/yangilanganda avval shu soРІР‚Вrov ketadi.
  // U tugagach getAvailableTimeSlotsV2 (effect 5) avtomatik ishga tushadi (doctorServicesIds dependency orqali).
  useEffect(() => {
    if (!lockedDoctor) {
      setDoctorServicesIds(null);
      return;
    }

    // Yangi shifokor tanlanganida eski xizmatlar roРІР‚Вyxatini tozalaymiz РІР‚вЂњ getAvailableTimeSlotsV2 shu soРІР‚Вrov tugaguncha kutmasi uchun
    setDoctorServicesIds(null);

    let active = true;
    (async () => {
      try {
        const res = await api.post("/api/doctor/services", { doctorId: selectedDoctorId });
        if (!active) return;

        if (res.data?.resultCode === 0) {
          const services = res.data.data || [];
          const ids = new Set();
          services.forEach(s => {
            if (s.lowCategory?.id) ids.add(String(s.lowCategory.id));
          });
          setDoctorServicesIds(ids);

          if (isAuthorizedUser && !lowId && services.length) {
            const firstServiceId = services.find(s => s.lowCategory?.id)?.lowCategory?.id;
            if (firstServiceId) {
              setLowId(firstServiceId);
            }
          }

          // Agar tanlangan xizmat turi shu shifokor xizmatlarida yoРІР‚Вq boРІР‚Вlsa, lowId ni tozalaymiz
          if (lowId && !ids.has(String(lowId))) {
            setLowId(null);
          }
        } else {
          setDoctorServicesIds(new Set());
        }
      } catch (e) {
        console.error("Error fetching doctor services", e);
        setDoctorServicesIds(new Set());
      }
    })();

    return () => { active = false; };
  }, [selectedDoctorId, isAuthorizedUser]);

  useEffect(() => {
    const doctorFromState = location.state?.doctor;
    if (doctorFromState) {
      handleDoctorSelect(doctorFromState);
    }

    const serviceFromState = location.state?.service;
    if (serviceFromState && lowCategories.length) {
      // Service (low category) avtomatik tanlanishi
      setTopId(serviceFromState.topCategoryId ?? null);
      setCatId(serviceFromState.categoryId ?? null);
      setLowId(serviceFromState.id ?? null);
      setSelectedDoctor(null);
      setSelectedTime("");
    }
  }, [location.state, handleDoctorSelect, lowCategories]);

  // 13) Agar vaqt tanlangan, lekin selectedDoctor uni oРІР‚Вz ichiga olmasa РІР‚вЂњ fallback doctor
  useEffect(() => {
    if (lockedDoctor && !selectedDoctor && doctors.length > 0) {
      const match = doctors.find(d => String(d.userId || d.id) === String(selectedDoctorId));
      if (match) {
        setSelectedDoctor(match);
      }
    }
  }, [lockedDoctor, selectedDoctor, doctors, selectedDoctorId]);

  // 14) Agar vaqt tanlangan, lekin selectedDoctor uni oРІР‚Вz ichiga olmasa РІР‚вЂњ fallback doctor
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
      // Search tozalansa РІР‚вЂњ doctor mode dan chiqamiz, filter mode
      setLockedDoctor(null);
      setSelectedDoctor(null);
      setDoctors([]);
      setSelectedTime("");
      setAvailableTimesFromApi([]);
      return;
    }

    // Agar lockedDoctor bor edi va endi nom oРІР‚Вzgarsa РІР‚вЂњ doctor mode ni bekor qilamiz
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
            {t('tg_booking_header')}
          </Typography>
        </Stack>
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

      {/* FILTERS */}
      <Stack spacing={1.2} mb={2.5}>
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
                onChange={(e, val) => {
                  setLowId(val?.id ?? null);
                  // Quyi kategoriya tanlanganda, ushbu servislarga xizmat ko'rsatuvchi shifokorlar ro'yxati avtomatik yuklanadi
                  // va pastdagi qidirish qismiga chiqib qoladi (getAvailableTimeSlotsV2 API orqali)
                  if (val?.id) {
                    // lowId o'zgarganda useEffect avtomatik shifokorlarni yuklaydi

                    // Agar shifokor ALLAQACHON qulfangan bo'lsa (Doctor Mode), uni reset qilmaymiz!
                    if (!lockedDoctor) {
                      setSelectedDoctor(null);
                    }
                    setSelectedTime("");
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    placeholder={t("telegram_booking_service_type") || t('tg_booking_low_category')}
                    InputProps={{ ...params.InputProps, disableUnderline: true }}
                  />
                )}
              />
            </Box>
            <ArrowForwardIosRoundedIcon sx={{ color: "#94a3b8" }} />
          </Stack>
        </FilterCard>

        {/* SEARCH DOCTOR РІР‚вЂќ bosilganda modal ochiladi, roРІР‚Вyxatdan tanlash */}
        <FilterCard
          onClick={() => !lockedDoctor && setDoctorModalOpen(true)}
          sx={{
            cursor: lockedDoctor ? "default" : "pointer",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <FilterIcon>
              <SearchIcon />
            </FilterIcon>
            <Box
              sx={{ flex: 1, display: "flex", alignItems: "center", gap: 1 }}
              onClick={(e) => {
                if (lockedDoctor) e.stopPropagation();
                else setDoctorModalOpen(true);
              }}
            >
              <InputBase
                fullWidth
                readOnly
                placeholder={t('tg_booking_search_placeholder')}
                value={search}
                sx={{ fontWeight: 600, color: "#1f2937", cursor: lockedDoctor ? "default" : "pointer" }}
                endAdornment={
                  lockedDoctor ? (
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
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
                  ) : null
                }
              />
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
                cursor: lockedDoctor ? "default" : "pointer",
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!lockedDoctor) setDoctorModalOpen(true);
              }}
            >
              <SearchIcon fontSize="small" />
            </Box>
          </Stack>
        </FilterCard>
      </Stack>

      {/* DOCTOR SELECT MODAL РІР‚вЂќ Dashboard kabi roРІР‚Вyxat + qidiruv */}
      <Modal
        open={doctorModalOpen}
        onClose={() => setDoctorModalOpen(false)}
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          p: 2,
          pt: 5,
          overflow: "auto",
        }}
      >
        <Paper
          sx={{
            width: "100%",
            maxWidth: 440,
            maxHeight: "70vh",
            borderRadius: 3,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            mt: 1,
            mb: 2,
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2, borderBottom: "1px solid #e2e8f0" }}>
            <Typography fontWeight={800} fontSize="1.1rem">
              {t('tg_booking_select_doctor_hint')}
            </Typography>
            <IconButton size="small" onClick={() => setDoctorModalOpen(false)}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>
          <Box sx={{ p: 2, borderBottom: "1px solid #e2e8f0" }}>
            <Paper variant="outlined" sx={{ borderRadius: 2, px: 1.5, py: 0.5, display: "flex", alignItems: "center" }}>
              <SearchIcon sx={{ color: "#94a3b8", mr: 1 }} />
              <InputBase
                fullWidth
                placeholder={t('tg_booking_search_placeholder')}
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                sx={{ fontSize: "1rem", fontWeight: 500 }}
              />
            </Paper>
          </Box>
          <Box sx={{ flex: 1, overflow: "auto", p: 2 }}>
            {modalLoadingDoctors ? (
              <Stack alignItems="center" py={4}>
                <CircularProgress size={32} />
              </Stack>
            ) : filteredModalDoctors.length === 0 ? (
              <Typography textAlign="center" color="#64748b" py={4}>
                {t('tg_booking_empty_state')}
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {filteredModalDoctors.map((doc) => {
                  const isFemale = doc.firstname?.slice(-1) === "a" || doc.firstname?.slice(-1) === "o";
                  const avatarBg = isFemale ? "#fce7f3" : "#e0f2fe";
                  const avatarColor = isFemale ? "#db2777" : "#0284c7";
                  return (
                    <Paper
                      key={doc.id}
                      onClick={() => handleSelectDoctorFromModal(doc)}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        cursor: "pointer",
                        boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
                        transition: "0.2s",
                        "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 20px rgba(0,0,0,0.12)" },
                      }}
                    >
                      <Avatar
                        src={doc.photo}
                        sx={{
                          width: 56,
                          height: 56,
                          bgcolor: avatarBg,
                          color: avatarColor,
                          fontSize: "1.25rem",
                          fontWeight: 700,
                        }}
                      >
                        {!doc.photo && (doc.fullname || doc.doctorName || "?")[0]}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography fontWeight={700} color="#1e293b" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {getDoctorFISH(doc) || doc.doctorName}
                        </Typography>
                        {doc.specialityName ? (
                          <Typography fontSize="0.85rem" color="#64748b" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {doc.specialityName}
                          </Typography>
                        ) : null}
                      </Box>
                      <ArrowForwardIosRoundedIcon sx={{ fontSize: 16, color: "#cbd5e1" }} />
                    </Paper>
                  );
                })}
              </Stack>
            )}
          </Box>
        </Paper>
      </Modal>

      {/* BOOKING - DATE & TIME */}
      <Card
        sx={{
          borderRadius: 1,
          background: "linear-gradient(145deg,#e0e7ff 0%,#c7d2fe 100%)",
          boxShadow: "0 20px 45px rgba(99,102,241,0.25)",
        }}
      >
        {showDoctorUnavailableState ? (
          <Box
            sx={{
              minHeight: 260,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              px: 2,
              py: 4,
            }}
          >
            <ErrorOutlineRoundedIcon sx={{ fontSize: 54, color: "#1d4ed8", mb: 1.5 }} />
            <Typography color="#1d4ed8" fontSize="1rem" fontWeight={700}>
              {doctorUnavailableMessage}
            </Typography>
          </Box>
        ) : (
          <>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography fontWeight={800} fontSize="1.15rem">
              {t('tg_booking_pick_day')}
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
                  // lockedDoctor ni oРІР‚Вzgartirmaymiz РІР‚вЂњ bir doktor bilan sanani almashtirishga ruxsat beramiz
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
        {/* TIME SELECT РІР‚вЂќ vaqtlar faqat Xizmat turi va Shifokor ikkalasi tanlanganida koРІР‚Вrinadi */}
        {!lowId || (!selectedDoctor && !lockedDoctor) ? (
          <Box sx={{ mt: 3, mb: 1, textAlign: "center", py: 2 }}>
            <Typography
              color="#d32f2f"
              fontSize="1.2rem"
              fontWeight={700}
              sx={{ lineHeight: 1.4 }}
            >
              {t('tg_booking_select_service_and_doctor_hint')}
            </Typography>
          </Box>
        ) : days.length === 0 ? null : (
          <>
            <Typography fontWeight={800} fontSize="1rem" sx={{ mt: 3, mb: 1 }}>
              {t('tg_booking_times_label')}
            </Typography>

            {displayedTimeOptions.length === 0 ? (
              <Typography color="#1d4ed8" fontSize="0.95rem">
                {t('tg_booking_no_time_found')}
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
                {displayedTimeOptions.map((slot) => {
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
          </>
        )}
          </>
        )}
      </Card>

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
            disabled={!lowId || !selectedDoctor || !selectedTime}
            onClick={async () => {
              if (!lowId || !selectedDoctor || !selectedTime) return;

              // localStorageРІР‚в„ўdan patientni olish
              let userData = null;
              try {
                userData = JSON.parse(localStorage.getItem("userData"));
              } catch (e) {
                alert(t('tg_booking_user_error'));
                return;
              }

              if (!userData?.id) {
                alert(t('tg_booking_login_error'));
                return;
              }

              const realPatientId = userData.id; // СЂСџвЂв‚¬ ASOSIY JOY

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
                alert(t('tg_booking_category_error'));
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

                description: "",
                paymentType: "payme",
                price: price,
                priceElectron: price,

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
                  alert(t('tg_booking_error_prefix') + (res.data?.resultNote || t('tg_booking_save_error')));
                }
              } catch (e) {
                console.error(e);
                alert(t('tg_booking_server_error'));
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
            {t('tg_booking_button')}
          </Button>
      </Box>
    </Page >
  );
}

