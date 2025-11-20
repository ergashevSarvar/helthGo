// src/telegram/pages/TelegramBooking.jsx
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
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
import StarRateRoundedIcon from "@mui/icons-material/StarRateRounded";
import ConfirmationNumberRoundedIcon from "@mui/icons-material/ConfirmationNumberRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import SearchIcon from "@mui/icons-material/Search";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";

import Autocomplete from "@mui/material/Autocomplete";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import api from "../../api/axios";
import { topCategoryAPI, categoryAPI, lowCategoryAPI } from "../../api/categories";

import useSwipeNavigation from "../hooks/useSwipeNavigation";
import useTelegramBackButton from "../hooks/useTelegramBackButton";
import TelegramLanguageToggle from "../components/TelegramLanguageToggle";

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

// ---------------------------------------------
// CONSTANTS
// ---------------------------------------------
const monthNames = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
  "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"
];
const dayNames = ["Ya", "Du", "Se", "Cho", "Pay", "Ju", "Sha"];

const generateDays = (cnt = 5) => {
  const today = new Date();
  return Array.from({ length: cnt }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return {
      value: d.toISOString().split("T")[0],
      label: d.getDate(),
      weekday: dayNames[d.getDay()],
      month: monthNames[d.getMonth()],
    };
  });
};

const dailySlots = [
  "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30",
  "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00",
];

// ---------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------
export default function TelegramBooking() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const activeLang = i18n.language?.split("-")[0] || "uz";

  useSwipeNavigation();
  useTelegramBackButton(() => navigate(-1), [navigate]);

  const bookingRef = useRef(null);

  // -------------------- STATE --------------------
  const days = useMemo(() => generateDays(5), []);
  const [selectedDate, setSelectedDate] = useState(days[0].value);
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

  // -------------------- LOAD CATEGORIES --------------------
  useEffect(() => {
    (async () => {
      try {
        const r1 = await topCategoryAPI.getAll();
        if (r1.data?.resultCode === 0) {
          setTopCategories(r1.data.data);
          setTopId(r1.data.data[0]?.id);
        }

        const r2 = await categoryAPI.getAll();
        if (r2.data?.resultCode === 0) {
          setCategories(r2.data.data);
          setCatId(r2.data.data[0]?.id);
        }

        const r3 = await lowCategoryAPI.getAll();
        if (r3.data?.resultCode === 0) {
          setLowCategories(r3.data.data);
          setLowId(r3.data.data[0]?.id);
        }
      } catch {
        console.log("Category error");
      }
    })();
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

  // -------------------- BACKEND SEARCH (Dashboard style) --------------------
  const runSearch = useCallback(
    async (query, lowCategoryId) => {
      try {
        setSearchLoading(true);
        const res = await api.post("/api/doctor/search", {
          searchingText: query,
        });

        if (res.data?.resultCode === 0) {
            const list = res.data.data;

            // LOW CATEGORY ID YO‘Q — uni allDoctors dan topib qo‘shamiz
            const enriched = list.map((item) => {
                const real = allDoctors.find((d) => d.id === item.id);
                return {
                ...item,
                lowCategoryId: real?.lowCategoryId || null,
                };
            });

            // endi filter ishlaydi
            const finalList = enriched.filter(
                (d) => String(d.lowCategoryId) === String(lowId)
            );

            setDoctors(finalList);
            }

      } finally {
        setSearchLoading(false);
      }
    },
    []
  );

  // -------------------- SEARCH INPUT --------------------
  useEffect(() => {
    if (!search.trim()) {
      // reset to default filter
      const list = allDoctors.filter(
        (doc) => String(doc.lowCategoryId) === String(lowId)
      );
      setDoctors(list);
      return;
    }

    if (search.trim().length < 2) return;

    const delay = setTimeout(() => {
      if (lowId) runSearch(search, lowId);
    }, 350);

    return () => clearTimeout(delay);
  }, [search, lowId, allDoctors, runSearch]);

  // -------------------- LOW CATEGORY CHANGED --------------------
  useEffect(() => {
    if (!lowId) return;

    if (search.trim().length >= 2) {
      runSearch(search, lowId);
      return;
    }

    const list = allDoctors.filter(
      (d) => String(d.lowCategoryId) === String(lowId)
    );
    setDoctors(list);
  }, [lowId, search, allDoctors, runSearch]);

  // -------------------- HELPERS --------------------
  const getCategoryLabel = (item) =>
    activeLang === "ru" ? item?.nameRu : item?.nameUz;

  const selectedMonth =
    days.find((d) => d.value === selectedDate)?.month || "";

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
            Joy band qilish
          </Typography>
        </Stack>
        <TelegramLanguageToggle />
      </Stack>

      {/* CATEGORIES */}
      <Stack spacing={1.3} mb={2}>
        <Paper sx={{ borderRadius: 18, px: 1.5, py: 0.8 }}>
          <Autocomplete
            options={topCategories}
            value={topCategories.find((x) => x.id === topId) || null}
            getOptionLabel={getCategoryLabel}
            onChange={(e, val) => setTopId(val?.id)}
            renderInput={(p) => (
              <TextField {...p} variant="standard" placeholder="Yuqori kategoriya"
                InputProps={{ ...p.InputProps, disableUnderline: true }}
              />
            )}
          />
        </Paper>

        <Paper sx={{ borderRadius: 18, px: 1.5, py: 0.8 }}>
          <Autocomplete
            options={categories.filter((c) => String(c.topCategoryId) === String(topId))}
            value={categories.find((x) => x.id === catId) || null}
            getOptionLabel={getCategoryLabel}
            onChange={(e, val) => setCatId(val?.id)}
            renderInput={(p) => (
              <TextField {...p} variant="standard" placeholder="Kategoriya"
                InputProps={{ ...p.InputProps, disableUnderline: true }}
              />
            )}
          />
        </Paper>

        <Paper sx={{ borderRadius: 18, px: 1.5, py: 0.8 }}>
          <Autocomplete
            options={lowCategories.filter((l) => String(l.categoryId) === String(catId))}
            value={lowCategories.find((x) => x.id === lowId) || null}
            getOptionLabel={getCategoryLabel}
            onChange={(e, val) => setLowId(val?.id)}
            renderInput={(p) => (
              <TextField {...p} variant="standard" placeholder="Quyi kategoriya"
                InputProps={{ ...p.InputProps, disableUnderline: true }}
              />
            )}
          />
        </Paper>
      </Stack>

      {/* SEARCH + DOCTOR LIST */}
      <Card sx={{ mb: 2 }}>
        <Box sx={{
          display: "flex",
          alignItems: "center",
          px: 1.4,
          py: 1,
          mb: 2,
          borderRadius: 14,
          background: "#f7f8fd"
        }}>
          <SearchIcon sx={{ color: "#64748b" }} />
          <InputBase
            fullWidth
            placeholder="Shifokor F.I.Sh orqali qidiruv"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ ml: 1, fontWeight: 500 }}
          />
        </Box>

        {searchLoading && (
          <Stack alignItems="center" py={2}>
            <CircularProgress size={26} />
          </Stack>
        )}

        {!searchLoading && doctors.length === 0 && (
          <Typography textAlign="center" color="#6b7280" py={2}>
            Shifokor topilmadi
          </Typography>
        )}

        {!searchLoading &&
          doctors.map((d) => (
            <Paper
              key={d.id}
              sx={{
                borderRadius: 18,
                p: 1.5,
                mb: 1.4,
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                boxShadow: "0 14px 32px rgba(15,23,42,0.10)",
              }}
              onClick={() => {
                bookingRef.current?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <Avatar
                src={d.photo}
                sx={{ width: 64, height: 64, borderRadius: 18, mr: 1.5 }}
              />
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={800} fontSize="1rem">
                  {d.firstname} {d.lastname}
                </Typography>

                <Stack direction="row" alignItems="center" spacing={1} mt={0.5}>
                  <AccessTimeRoundedIcon sx={{ fontSize: 18, color: "#334155" }} />
                  <Typography fontSize="0.9rem" color="#334155">10:00 - 17:00</Typography>

                  <StarRateRoundedIcon sx={{ fontSize: 18, color: "#fbbf24" }} />
                  <Typography fontWeight={700}>5.0</Typography>
                </Stack>

                <Chip
                  label={`Bron: ${d.id.slice(0, 6)}`}
                  icon={<ConfirmationNumberRoundedIcon />}
                  sx={{
                    mt: 1,
                    borderRadius: 12,
                    background: "#eef2ff",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                  }}
                />
              </Box>

              <IconButton sx={{
                background: "#111827",
                color: "#fff",
                borderRadius: 14,
              }}>
                <ArrowForwardIosRoundedIcon fontSize="small" />
              </IconButton>
            </Paper>
          ))}
      </Card>

      {/* BOOKING — DATE & TIME */}
      <Card ref={bookingRef}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
          <Typography fontWeight={800} fontSize="1.1rem">
            Kunni tanlang
          </Typography>
          <Chip
            label={selectedMonth}
            icon={<CalendarMonthRoundedIcon />}
            sx={{ background: "#e8f0ff", fontWeight: 700 }}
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
            {days.map((day) => (
                <Box
                key={day.value}
                onClick={() => {
                    setSelectedDate(day.value);
                    setSelectedTime("");
                }}
                sx={{
                    borderRadius: "16px",
                    textAlign: "center",
                    py: "6px",
                    cursor: "pointer",
                    transition: "0.25s",
                    background: selectedDate === day.value ? "#1A73E8" : "#F1F5F9",
                    color: selectedDate === day.value ? "#fff" : "#1e293b",
                    boxShadow:
                    selectedDate === day.value
                        ? "0 6px 14px rgba(26,115,232,0.35)"
                        : "0 1px 4px rgba(0,0,0,0.08)",
                }}
                >
                <Typography fontSize="0.7rem" fontWeight={700}>
                    {day.weekday}
                </Typography>
                <Typography fontSize="1rem" fontWeight={800}>
                    {day.label}
                </Typography>
                </Box>
            ))}
            </Box>


        {/* TIME SELECT */}
        <Typography fontWeight={800} fontSize="1rem" sx={{ mt: 3, mb: 1 }}>
          Mavjud vaqtlar
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "10px",
            mt: 1,
          }}
        >
          {dailySlots.map((t) => (
            <Button
              key={t}
              onClick={() => setSelectedTime(t)}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: "0.9rem",
                borderRadius: "12px",
                py: "10px",
                background: selectedTime === t ? "#1A73E8" : "#F1F5F9",
                color: selectedTime === t ? "#fff" : "#1e293b",
                boxShadow:
                  selectedTime === t
                    ? "0 6px 18px rgba(26,115,232,0.35)"
                    : "0 1px 4px rgba(0,0,0,0.05)",
                transition: "0.25s",
              }}
            >
              {t}
            </Button>
          ))}
        </Box>
      </Card>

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
          disabled={!selectedTime}
          onClick={() =>
            navigate("/telegram/booking/accept", {
              state: {
                date: selectedDate,
                time: selectedTime,
                lowCategoryId: lowId,
              },
            })
          }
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
          Bron qilish
        </Button>
      </Box>
    </Page>
  );
}
