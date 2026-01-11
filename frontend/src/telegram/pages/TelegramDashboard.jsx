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
} from "@mui/material";
import { styled } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import QrCode2RoundedIcon from "@mui/icons-material/QrCode2Rounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { QRCodeCanvas } from "qrcode.react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../../api/axios";
import TelegramLanguageToggle from "../components/TelegramLanguageToggle";
import useSwipeNavigation from "../hooks/useSwipeNavigation";
import useTelegramViewport from "../hooks/useTelegramViewport";
import { getTelegramLang } from "../utils/language";

// ===================== STYLES =====================
// ===================== STYLES =====================

// Umumiy sahifa
const Page = styled(Box)({
  minHeight: "100vh",
  background: "#ffffff",
  padding: "20px 16px 100px",
  fontFamily: "'Inter', 'Poppins', system-ui, sans-serif",
  color: "#0f172a",
  maxWidth: 540,
  margin: "0 auto",
});

// Header
const Header = styled(Box)({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: 24,
});

// Qidiruv paneli
const SearchBar = styled(Paper)({
  display: "flex",
  alignItems: "center",
  padding: "12px 16px",
  borderRadius: 12,
  background: "#ffffff",
  border: "1px solid #dbeafe", // very light blue
  marginBottom: 20,
  transition: "0.25s border-color, 0.25s box-shadow",
  "&:focus-within": {
    borderColor: "#3b82f6", // primary blue
    boxShadow: "0 0 0 3px rgba(59,130,246,0.25)",
  },
});

// BookingCard — minimal style
const BookingCard = styled(Paper, {
  shouldForwardProp: (prop) => prop !== "paid",
})(({ paid }) => ({
  borderRadius: 12,
  padding: 16,
  marginBottom: 16,
  background: "#ffffff",
  border: paid
    ? "1px solid #3b82f6" // ko‘k border — paid
    : "1px solid #e5e7eb", // kulrang border — unpaid
  boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  cursor: paid ? "default" : "pointer",
  transition: "0.2s",
  "&:hover": {
    background: paid ? "#f0f9ff" : "#f9fafb",
  },
}));

// Asosiy tugma (ko‘k)
const PrimaryButton = styled(Button)({
  width: "100%",
  borderRadius: 10,
  fontWeight: 700,
  fontSize: "1.05rem",
  textTransform: "none",
  background: "#3b82f6", // main blue
  color: "#ffffff",
  "&:hover": {
    background: "#2563eb",
  },
});



// ===================== QR MODAL =====================
const QrModal = ({ open, onClose, bookingId,patientId,doctorId,lowCategoryId,categoryId,topCategoryId }) => {
  const lang = getTelegramLang();
  const t = {
    uz: { title: "Bron QR kodi", subtitle: "Muassasaga tashrif buyurganingizda ushbu QR-kodni resepshinga taqdim eting va bron chekini chiqarib oling", tip: "Telefonni yaqinlashtiring", button: "Yopish" },
    ru: { title: "QR-код брони", subtitle: "При посещении учреждения предъявите данный QR-код на ресепшене и получите свой чек бронирования.", tip: "Поднесите телефон", button: "Закрыть" },
  }[lang];

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: { xs: "92%", sm: 380 },
        maxWidth: 420,
        bgcolor: "#ffffff",
        borderRadius: "32px",
        p: { xs: 3, sm: 4 },
        textAlign: "center",
        boxShadow: "0 32px 90px rgba(0,0,0,0.28)",
        border: "1px solid rgba(139,92,246,0.12)",
      }}>
        <Box sx={{ height: 6, borderRadius: "30px 30px 0 0", background: "linear-gradient(90deg, #8b5cf6, #ec4899, #10b981)", position: "absolute", top: 0, left: 0, right: 0 }} />

        <Typography fontWeight={900} fontSize={{ xs: "1.55rem", sm: "1.75rem" }} color="#1e293b" mb={1.5}>
          {t.title}
        </Typography>

        <Box sx={{
          position: "relative",
          display: "inline-block",
          p: 4,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
          boxShadow: "inset 0 10px 30px rgba(0,0,0,0.08), 0 20px 50px rgba(139,92,246,0.2)",
          mb: 3,
        }}>
          <Box sx={{ position: "absolute", inset: 8, borderRadius: "50%", background: "#fff" }} />
          <Box sx={{ position: "relative", zIndex: 2, p: 3, bgcolor: "#fff", borderRadius: 28, boxShadow: "0 12px 35px rgba(0,0,0,0.15)" }}>
            <QRCodeCanvas value={`${bookingId}`} size={220} level="H" includeMargin={false}
              imageSettings={{ src: "https://api.mctac.uz/logo_main.png", height: 48, width: 48, excavate: true, opacity: 1 }}
            />
          </Box>
        </Box>

        <Typography fontSize="1.1rem" color="#64748b" mb={1} fontWeight={600}>{t.subtitle}</Typography>
        <Typography fontSize="0.95rem" color="#94a3b8" mb={4}>{t.tip}</Typography>

        <Button onClick={onClose} variant="contained" fullWidth size="large"
          sx={{
            py: 2.2, borderRadius: 2, fontWeight: 900, fontSize: "1.15rem", textTransform: "none",
          }}
        >
          {t.button}
        </Button>

        <Typography fontSize="0.75rem" color="#cbd5e1" mt={3} fontWeight={500}>
          Hadicha Medical © 2025
        </Typography>
      </Box>
    </Modal>
  );
};

// ===================== DELETE CONFIRM MODAL =====================
const DeleteConfirmModal = ({ open, onClose, onConfirm, booking }) => {
  const lang = getTelegramLang();
  const doctorName = booking?.doctor
    ? `${booking.doctor.lastname} ${booking.doctor.firstname}`
    : "Shifokor";

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: { xs: "90%", sm: 400 },
        bgcolor: "background.paper",
        borderRadius: 4,
        boxShadow: "0 30px 80px rgba(0,0,0,0.38)",
        p: 4,
        textAlign: "center",
        outline: "none",
      }}>
        <Box sx={{
          width: 90,
          height: 90,
          borderRadius: "50%",
          bgcolor: "rgba(239,68,68,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mx: "auto",
          mb: 3,
        }}>
          <DeleteRoundedIcon sx={{ fontSize: 52, color: "#ef4444" }} />
        </Box>

        <Typography fontWeight={900} fontSize="1.6rem" color="#1e293b" mb={1}>
          {lang === "uz" ? "Bronni oʻchirish" : "Удалить запись"}
        </Typography>

        <Typography color="#64748b" fontSize="1.1rem" mb={1}>
          {doctorName}
        </Typography>

        <Typography fontSize="1rem" color="#475569" mb={4} lineHeight={1.5}>
          {lang === "uz"
            ? "Bu amalni ortga qaytarib boʻlmaydi. Davom etasizmi?"
            : "Это действие нельзя отменить. Продолжить?"}
        </Typography>

        <Stack direction="row" spacing={2} justifyContent="center">
          <Button
            onClick={onClose}
            sx={{
              flex: 1,
              py: 1.8,
              borderRadius: 50,
              fontWeight: 700,
              fontSize: "1.05rem",
              bgcolor: "#f8fafc",
              color: "#475569",
              border: "1px solid #e2e8f0",
              "&:hover": { bgcolor: "#e2e8f0" },
            }}
          >
            {lang === "uz" ? "Bekor qilish" : "Отмена"}
          </Button>

          <Button
            onClick={() => { onConfirm(); onClose(); }}
            variant="contained"
            sx={{
              flex: 1,
              py: 1.8,
              borderRadius: 50,
              fontWeight: 900,
              fontSize: "1.05rem",
              bgcolor: "#1976d2",
              color: "white",
              boxShadow: "0 12px 30px rgba(239,68,68,0.35)",
              "&:hover": { bgcolor: "#1976d2", transform: "translateY(-2px)" },
            }}
          >
            {lang === "uz" ? "Oʻchirish" : "Удалить"}
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
};

// ===================== COUNTDOWN =====================
const NearestBookingCountdown = ({ booking, lang, setQrOpen, setQrId }) => {
  const calculateTimeLeft = useCallback(() => {
    const diff = new Date(booking.startTime) - new Date();
    if (diff <= 0) return { expired: true };

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    return { days, hours, minutes, seconds };
  }, [booking.startTime]);

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());
  useEffect(() => {
    const t = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
    return () => clearInterval(t);
  }, [calculateTimeLeft]);

  const doctorName = booking.doctor
    ? `${booking.doctor.lastname} ${booking.doctor.firstname}`
    : "Shifokor";

  const categories = booking.categories || {};
  const langKey = lang === "uz" ? "nameUz" : "nameRu";
  const topCat = categories.topCategory?.[langKey];
  const lowCat = categories.lowCategory?.[langKey];

  const date = new Date(booking.startTime).toLocaleDateString("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });

  const time = new Date(booking.startTime).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  const priceText = `${Number(booking.price).toLocaleString()} so'm`;

  return (
        <>
          {/* TITLE — tashqarida */}
          <Typography
            textAlign="center"
            fontWeight={900}
            fontSize="1rem"
            color="#0f172a"
            mb={1.2}
          >
            {lang === "uz" ? "Eng yaqin qabulingiz" : "Ближайший приём"}
          </Typography>

          <Paper
            sx={{
              borderRadius: "20px",
              border: "1.8px solid #dbeafe",
              backgroundColor: "#ffffff",
              boxShadow: "0 10px 25px rgba(180,200,255,0.45)",
              p: 2.2,
              mb: 2,
            }}
          >
            {/* TOP ROW = EXACTLY LIKE PAID CARD */}
            <Stack direction="row" alignItems="center" spacing={2} mb={1.5}>
              <Avatar
                sx={{
                  width: 54,
                  height: 54,
                  bgcolor: "#e0f2fe",
                  color: "#0284c7",
                  fontWeight: 900,
                }}
              >
                {doctorName[0]}
              </Avatar>

              <Box flex={1} minWidth={0}>
                <Typography
                  fontWeight={900}
                  fontSize="1.15rem"
                  color="#1e293b"
                  sx={{
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {doctorName}
                </Typography>

                <Typography
                  fontSize="0.87rem"
                  color="#64748b"
                  sx={{
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {lang === "ru" ? booking.specialityNameRu : booking.specialityNameUz}
                </Typography>
              </Box>

              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  setQrId(booking.id);
                  setQrOpen(true);
                }}
                sx={{
                  width: 48,
                  height: 48,
                  bgcolor: "rgba(34, 197, 94, 0.1)",
                  border: "1.8px solid rgba(34, 197, 94, 0.25)",
                  color: "#16a34a",
                  borderRadius: "14px",
                }}
              >
                <QrCode2RoundedIcon sx={{ fontSize: 26 }} />
              </IconButton>
            </Stack>

            {/* DATE / TIME / PRICE */}
            <Box mb={1}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  fontSize: "0.85rem",
                  color: "#64748b",
                  gap: "6px",
                }}
              >
                <CalendarMonthRoundedIcon sx={{ fontSize: 16 }} />
                <span>{date}</span>

                <span style={{ opacity: 0.6 }}>•</span>

                <AccessTimeRoundedIcon sx={{ fontSize: 16 }} />
                <span>{time}</span>

                <span style={{ opacity: 0.6 }}>•</span>

                <MonetizationOnRoundedIcon sx={{ fontSize: 16 }} />
                <span>{priceText}</span>
              </Box>
            </Box>

            {/* CATEGORY */}
            {(topCat || lowCat) && (
              <Typography
                textAlign="center"
                fontSize="0.9rem"
                fontWeight={700}
                color="#334155"
                mb={2}
                sx={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {topCat}
                {topCat && lowCat && (
                  <span style={{ margin: "0 6px", color: "#94a3b8" }}>→</span>
                )}
                {lowCat}
              </Typography>
            )}

            {/* COUNTDOWN — 1 line */}
            <Box
              onClick={() =>
                window.open(
                  "https://yandex.uz/maps/org/234831067465/?ll=69.334067%2C41.293999&z=16",
                  "_blank"
                )
              }
              sx={{
                backgroundColor: "#f1f5f9",
                borderRadius: "14px",
                p: 1.4,
                textAlign: "center",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
                transition: "0.2s",

                "&:hover": {
                  backgroundColor: "#e2e8f0",
                  transform: "scale(1.02)",
                },
              }}
            >
              <AccessTimeRoundedIcon sx={{ fontSize: 18, color: "#475569" }} />

              <Typography fontSize="0.9rem" fontWeight={700} color="#475569">
                {lang === "uz" ? "Qolgan vaqt" : "Осталось"}
              </Typography>

              <Typography fontWeight={600} color="#94a3b8">
                •
              </Typography>

              <Typography
                fontSize="1.2rem"
                fontWeight={800}
                fontFamily="monospace"
              >
                {String(timeLeft.hours).padStart(2, "0")}:
                {String(timeLeft.minutes).padStart(2, "0")}:
                {String(timeLeft.seconds).padStart(2, "0")}
              </Typography>
            </Box>

          </Paper>
        </>

  );
};


// ===================== MAIN COMPONENT =====================
export default function TelegramDashboard() {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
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

  const t = {
    uz: {
      title: "Hadicha Medical",
      search: "Shifokor ism-familya bo‘yicha qidiring...",
      noResult: "Hech narsa topilmadi",
      tabPending: "To‘lov kutilmoqda",
      tabPaid: "To‘langan",
      noPending: "To‘lanmagan bronlaringiz yo‘q",
      noPaid: "To‘langan bronlaringiz yo‘q",
      tolash: "To‘lash",
      bron: "+ Yangi bron qilish",
      som: "so'm",
      loc: "Klinika lokatsiyasi",
    },
    ru: {
      title: "Хадича Медикал",
      search: "Поиск врача по ФИО...",
      noResult: "Ничего не найдено",
      tabPending: "Ожидает оплаты",
      tabPaid: "Оплачено",
      noPending: "Нет записей, ожидающих оплаты",
      noPaid: "Нет оплаченных записей",
      tolash: "Оплатить",
      bron: "+ Новое бронирование",
      som: "сум",
      loc: "Локация клиники",
    },
  }[lang];

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrId, setQrId] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState(null);
  const [swipePos, setSwipePos] = useState(0); 

  // Load bookings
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

  // Doctor search
  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await api.post("/api/doctor/search", { searchingText: query }, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.resultCode === 0) {
          const normalized = res.data.data.map((d) => ({
            id: d.id,
            fullname: `${d.firstname} ${d.lastname}`,
            doctorName: `${d.firstname} ${d.lastname}`,
            specialityName: d.description?.split("|").pop() || "Noma'lum",
            photo: d.photo || "",
          }));
          setSearchResults(normalized);
        } else {
          setSearchResults([]);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const closestConfirmed = useMemo(() => {
    return bookings
      .filter((b) => b.statusPayment === 1 && new Date(b.startTime) > new Date())
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0] || null;
  }, [bookings]);

  const pendingBookings = useMemo(() => bookings.filter(b => b.statusPayment !== 1 && new Date(b.startTime) > new Date()), [bookings]);
  const paidBookings = useMemo(() => bookings.filter(b => b.statusPayment === 1 && new Date(b.startTime) > new Date()), [bookings]);

  let touchStartX = 0;

  const handleTouchStart = (e) => {
    touchStartX = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    const endX = e.changedTouches[0].clientX;
    const diff = endX - touchStartX;

    // threshold
    if (diff > 50) {
      // O‘ngga surish → tabValue -= 1
      setTabValue((prev) => Math.max(0, prev - 1));
    } else if (diff < -50) {
      // Chapga surish → tabValue += 1
      setTabValue((prev) => Math.min(1, prev + 1));
    }
  };



  const formatDateTime = (dateStr) => {
    if (!dateStr) return { date: "-", time: "-" };
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return { date: `${day}.${month}.${year}`, time };
  };

  const openDeleteConfirm = (booking) => {
    setBookingToDelete(booking);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!bookingToDelete) return;

    setDeletingId(bookingToDelete.id);

    try {
      const token = localStorage.getItem("token");
      const res = await api.post("/api/booking/delete", { id: bookingToDelete.id }, {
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

  const renderBookingCard = (b) => {
    const paid = b.statusPayment === 1;
    const { date, time } = formatDateTime(b.startTime);
    const doctorName = b.doctor ? `${b.doctor.lastname} ${b.doctor.firstname}`.trim() : "Shifokor";

    const categories = b.categories || {};
    const langKey = lang === "uz" ? "nameUz" : "nameRu";
    const topCat = categories.topCategory?.[langKey];
    const cat = categories.category?.[langKey];
    const lowCat = categories.lowCategory?.[langKey];

    const priceText = `${Number(b.price).toLocaleString()} ${t.som}`;

    return (
      <BookingCard key={b.id} paid={paid} onClick={() => !paid && navigate("/telegram/booking/accept", { state: { booking: b } })}>
        
        <Stack
          direction="row"
          alignItems="center"
          spacing={2}
          mb={1}
          sx={{
            width: "100%",
            flexWrap: "nowrap",
            overflow: "hidden"
          }}
        >
          {/* AVATAR */}
          <Avatar
            sx={{
              width: 54,
              height: 54,
              bgcolor: paid ? "#10b981" : "#1976d2",
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            {doctorName[0]}
          </Avatar>

          {/* NAME + SPECIALITY */}
          <Box flex={1} minWidth={0}>
            <Typography
              fontWeight={900}
              fontSize="1.15rem"
              color="#1e293b"
              sx={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {doctorName}
            </Typography>

            <Typography
              fontSize="0.87rem"
              color="#64748b"
              sx={{
                mt: 0.3,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {lang === "ru" ? b.specialityNameRu : b.specialityNameUz}
            </Typography>
          </Box>

          {/* BUTTON WRAPPER */}
          <Box
            onClick={(e) => e.stopPropagation()}
            sx={{ flexShrink: 0 }}
          >
            {paid ? (
              <IconButton
                onClick={() => {
                  setQrId(b.id);
                  setQrOpen(true);
                }}
                sx={{
                  width: 48,
                  height: 48,
                  bgcolor: "rgba(34, 197, 94, 0.1)",
                  border: "1.8px solid rgba(34, 197, 94, 0.25)",
                  color: "#16a34a",
                  borderRadius: "14px",
                  backdropFilter: "blur(4px)",
                  boxShadow: "0 4px 18px rgba(34, 197, 94, 0.15)",
                  transition: "all .25s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  "&:hover": {
                    bgcolor: "rgba(34, 197, 94, 0.18)",
                    borderColor: "#16a34a",
                    transform: "translateY(-3px) scale(1.05)",
                    boxShadow: "0 10px 22px rgba(34, 197, 94, 0.3)",
                  },
                }}
              >
                <QrCode2RoundedIcon sx={{ fontSize: 26 }} />
              </IconButton>
            ) : (
              <IconButton
                onClick={() => openDeleteConfirm(b)}
                disabled={deletingId === b.id}
                sx={{
                  width: 48,
                  height: 48,
                  bgcolor: "rgba(239, 68, 68, 0.1)",
                  border: "1.8px solid rgba(239, 68, 68, 0.25)",
                  color: "#ef4444",
                  borderRadius: "14px",
                  backdropFilter: "blur(4px)",
                  boxShadow: "0 4px 18px rgba(239, 68, 68, 0.15)",
                  transition: "all .25s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  "&:hover": {
                    bgcolor: "rgba(239, 68, 68, 0.18)",
                    borderColor: "#ef4444",
                    transform: "translateY(-3px) scale(1.05)",
                    boxShadow: "0 10px 22px rgba(239, 68, 68, 0.3)",
                  },
                  opacity: deletingId === b.id ? 0.6 : 1,
                }}
              >
                {deletingId === b.id ? (
                  <CircularProgress size={24} thickness={4} sx={{ color: "#ef4444" }} />
                ) : (
                  <DeleteRoundedIcon sx={{ fontSize: 26 }} />
                )}
              </IconButton>
            )}
          </Box>
        </Stack>



        <Box mb={1}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              fontSize: "0.85rem",
              color: "#64748b",
              gap: "5px",      // barcha elementlar orasida avtomatik masofa
            }}
          >

            {/* DATE */}
            <CalendarMonthRoundedIcon
              sx={{ fontSize: 16 }}  // kichraytirildi
            />
            <span>{date}</span>

            {/* Divider */}
            <span style={{ opacity: 0.6 }}>•</span>

            {/* TIME */}
            <AccessTimeRoundedIcon
              sx={{ fontSize: 16 }}  // kichraytirildi
            />
            <span>{time}</span>

            {/* Divider */}
            <span style={{ opacity: 0.6 }}>•</span>

            {/* PRICE */}
            <MonetizationOnRoundedIcon
              sx={{ fontSize: 16 }}  // kichraytirildi
            />
            <span>{priceText?.toLocaleString("uz-UZ")}</span>

          </Box>
        </Box>
        
        {(topCat || lowCat) && (
          <Box
            sx={{
              fontSize: "0.9rem",
              fontWeight: 600,
              color: "#475569",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              mb: 1,
              textAlign: "center",       // ⭐ MARKAZGA TEKISLASH
              width: "100%",             // ⭐ to‘liq kenglik
              display: "block",
            }}
          >
            {topCat}

            {topCat && lowCat && (
              <span style={{ margin: "0 6px", color: "#94a3b8" }}>→</span>
            )}

            {lowCat}
          </Box>
        )}



        {!paid && (
          <Button
            fullWidth variant="contained" size="large"
            onClick={(e) => { e.stopPropagation(); navigate("/telegram/booking/accept", { state: { booking: b } }); }}
            sx={{
              borderRadius: 2, py: 0.8, fontWeight: 700, fontSize: "0.8rem"
            }}
          >
            {t.tolash} • {priceText}
          </Button>
        )}        
        {paid && (
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={(e) => {
                e.stopPropagation();
                window.open(
                  "https://yandex.uz/maps/org/234831067465/?ll=69.334067%2C41.293999&z=16",
                  "_blank"
                );
              }}
              startIcon={<LocationOnRoundedIcon />}
              sx={{
                borderRadius: 2,
                py: 1,
                fontWeight: 700,
                fontSize: "0.9rem",
                background: "linear-gradient(120deg,#0d6efd,#2563eb)",
                boxShadow: "0 10px 25px rgba(37,99,235,0.35)",
                textTransform: "none",
              }}
            >
              {t.loc}
            </Button>
          )}

      </BookingCard>
    );
  };

  return (
    <Page>
      <Header>
        <Typography fontSize="1.9rem" fontWeight={900} color="#4f46e5">{t.title}</Typography>
        <TelegramLanguageToggle />
      </Header>

      <SearchBar>
        <SearchIcon sx={{ color: "#94a3b8", fontSize: 28 }} />
        <InputBase fullWidth placeholder={t.search} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} sx={{ ml: 2, fontSize: "1.05rem" }} />
      </SearchBar>

      {searchQuery.trim() && (
        <Paper sx={{ overflow: "hidden", mb: 3, boxShadow: 3 }}>
          {searchLoading ? (
            <Box py={4} textAlign="center"><CircularProgress /></Box>
          ) : searchResults.length === 0 ? (
            <Typography textAlign="center" py={4} color="#94a3b8">{t.noResult}</Typography>
          ) : (
            searchResults.map((doc) => (
              <Box key={doc.id} onClick={() => navigate("/telegram/booking", { state: { doctor: doc } })}
                sx={{ p: 3, cursor: "pointer", "&:hover": { bgcolor: "#f8fafc" }, borderBottom: "1px solid #e2e8f0", "&:last-child": { borderBottom: "none" } }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar src={doc.photo} sx={{ width: 56, height: 56 }}>{doc.fullname[0]}</Avatar>
                    <Box>
                      <Typography fontWeight={800}>{doc.fullname}</Typography>
                      <Typography fontSize="0.9rem" color="#64748b">{doc.specialityName}</Typography>
                    </Box>
                  </Stack>
                  <ArrowForwardIosRoundedIcon sx={{ color: "#94a3b8" }} />
                </Stack>
              </Box>
            ))
          )}
        </Paper>
      )}

      {closestConfirmed && <NearestBookingCountdown booking={closestConfirmed} lang={lang}  setQrOpen={setQrOpen} setQrId={setQrId} />}

      <Tabs
        value={tabValue}
        onChange={(e, v) => setTabValue(v)}
        centered
        sx={{
          mb: 3,
          "& .MuiTabs-indicator": {
            height: 4,
            borderRadius: 2,
            background: "linear-gradient(90deg, #8b5cf6, #ec4899)",
          },
        }}
      >
        <Tab
          label={
            <Box display="flex" alignItems="center" gap={1}>
              <Typography fontWeight={800}>{t.tabPending}</Typography>
              <Badge badgeContent={pendingBookings.length} color="error" />
            </Box>
          }
        />
        <Tab
          label={
            <Box display="flex" alignItems="center" gap={1}>
              <Typography fontWeight={800}>{t.tabPaid}</Typography>
              <Badge badgeContent={paidBookings.length} color="success" />
            </Box>
          }
        />
      </Tabs>


      {bookingsLoading ? (
        <Box textAlign="center" py={8}>
          <CircularProgress size={60} thickness={5} />
        </Box>
      ) : (
        <Box
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          sx={{
            transition: "transform 0.25s ease", // optional visual smoothness
          }}
        >
          {tabValue === 0 && pendingBookings.length === 0 && (
            <Typography textAlign="center" color="#94a3b8" fontSize="1.1rem" mt={6}>
              {t.noPending}
            </Typography>
          )}

          {tabValue === 1 && paidBookings.length === 0 && (
            <Typography textAlign="center" color="#94a3b8" fontSize="1.1rem" mt={6}>
              {t.noPaid}
            </Typography>
          )}

          {tabValue === 0 && pendingBookings.map(renderBookingCard)}
          {tabValue === 1 && paidBookings.map(renderBookingCard)}
        </Box>
      )}


      <Box sx={{ position: "fixed", bottom: 16, left: 0, right: 0, px: 2, zIndex: 10 }}>
        <PrimaryButton onClick={() => navigate("/telegram/booking")}>{t.bron}</PrimaryButton>
      </Box>

      <QrModal open={qrOpen} onClose={() => setQrOpen(false)} bookingId={qrId} />
      <DeleteConfirmModal
        open={deleteConfirmOpen}
        onClose={() => { setDeleteConfirmOpen(false); setBookingToDelete(null); }}
        onConfirm={confirmDelete}
        booking={bookingToDelete}
      />
    </Page>
  );
}