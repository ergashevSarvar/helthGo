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
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import QrCode2RoundedIcon from "@mui/icons-material/QrCode2Rounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import MedicalServicesRoundedIcon from '@mui/icons-material/MedicalServicesRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import FormatListBulletedRoundedIcon from '@mui/icons-material/FormatListBulletedRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import ListAltRoundedIcon from '@mui/icons-material/ListAltRounded';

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

// Qidiruv paneli o'chirildi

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
const QrModal = ({ open, onClose, bookingId, patientId, doctorId, lowCategoryId, categoryId, topCategoryId }) => {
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
      tabServices: "Xizmatlar",
      tabStatus: "Xizmat holati",
      subTabDoctors: "Doktorlar",
      subTabServices: "Xizmatlar",
      tabPending: "To‘lov kutilmoqda",
      tabPaid: "To‘langan",
      noResult: "Hech narsa topilmadi",
      noDoctors: "Doktorlar topilmadi",
      noServices: "Xizmatlar topilmadi",
      noPending: "To‘lanmagan bronlaringiz yo‘q",
      noPaid: "To‘langan bronlaringiz yo‘q",
      tolash: "To‘lash",
      bron: "+ Yangi bron qilish",
      som: "so'm",
      loc: "Klinika lokatsiyasi",
      price: "Narxi",
      duration: "Davomiyligi",
      min: "daqiqa",
      book: "Band qilish",
    },
    ru: {
      title: "Хадича Медикал",
      tabServices: "Услуги",
      tabStatus: "Статус услуг",
      subTabDoctors: "Врачи",
      subTabServices: "Услуги",
      tabPending: "Ожидает оплаты",
      tabPaid: "Оплачено",
      noResult: "Ничего не найдено",
      noDoctors: "Врачи не найдены",
      noServices: "Услуги не найдены",
      noPending: "Нет записей, ожидающих оплаты",
      noPaid: "Нет оплаченных записей",
      tolash: "Оплатить",
      bron: "+ Новое бронирование",
      som: "сум",
      loc: "Локация клиники",
      price: "Цена",
      duration: "Длительность",
      min: "мин",
      book: "Записаться",
    },
  }[lang];

  // State mgmt
  const [mainTab, setMainTab] = useState(0); // 0: Services, 1: Status
  const [serviceSubTab, setServiceSubTab] = useState(0); // 0: Doctors, 1: ServicesList
  const [doctorViewMode, setDoctorViewMode] = useState("list"); // 'list' | 'grid'

  const [doctors, setDoctors] = useState([]);
  const [servicesList, setServicesList] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingServices, setLoadingServices] = useState(false);

  // Existing booking states
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrId, setQrId] = useState(null);
  const [statusTabValue, setStatusTabValue] = useState(0); // 0: Pending, 1: Paid (Previously tabValue)
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState(null);
  const [swipePos, setSwipePos] = useState(0);

  // Load Bookings
  useEffect(() => {
    (async () => {
      try {
        const user = JSON.parse(localStorage.getItem("userData") || "{}");
        const token = localStorage.getItem("token");
        if (!user.id) return;

        // Initial fetch of bookings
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

  // Fetch Doctors (Initial)
  useEffect(() => {
    (async () => {
      setLoadingDoctors(true);
      try {
        const token = localStorage.getItem("token");
        const res = await api.post("/api/doctor/search", { searchingText: "" }, {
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
          setDoctors(normalized);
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
          }
        } catch (e) {
          console.error("Error fetching services", e);
        } finally {
          setLoadingServices(false);
        }
      })();
    }
  }, [serviceSubTab, servicesList.length]);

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

    // Only swipe for Status tab main list, or maybe better not to interfere with nested tabs yet
    // Disabled swipe for now as it complicates nested tabs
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

      {/* Main Tabs (Top Level) */}
      <Tabs
        value={mainTab}
        onChange={(e, v) => setMainTab(v)}
        variant="fullWidth"
        sx={{
          mb: 3,
          borderRadius: "14px",
          bgcolor: "#f1f5f9",
          p: 0.5,
          minHeight: 48,
          "& .MuiTabs-indicator": { display: "none" },
          "& .MuiTab-root": {
            borderRadius: "10px",
            zIndex: 2,
            transition: "all 0.3s",
            textTransform: "none",
            fontWeight: 700,
            fontSize: "1rem",
            minHeight: 40,
            color: "#64748b",
            "&.Mui-selected": {
              bgcolor: "#ffffff",
              color: "#3b82f6",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            }
          }
        }}
      >
        <Tab icon={<MedicalServicesRoundedIcon sx={{ fontSize: 20, mr: 1 }} />} iconPosition="start" label={t.tabServices} />
        <Tab icon={<AssignmentRoundedIcon sx={{ fontSize: 20, mr: 1 }} />} iconPosition="start" label={t.tabStatus} />
      </Tabs>

      {/* SERVICES TAB CONTENT */}
      {mainTab === 0 && (
        <Box>
          {/* SUB TABS: Doctors / Services */}
          <Tabs
            value={serviceSubTab}
            onChange={(e, v) => setServiceSubTab(v)}
            sx={{
              mb: 3,
              borderBottom: "1px solid #e2e8f0",
              "& .MuiTabs-indicator": { height: 3, borderRadius: "2px", bgcolor: "#3b82f6" },
              "& .MuiTab-root": { textTransform: "none", fontWeight: 600, fontSize: "0.95rem", px: 2, minWidth: "auto", mr: 2 }
            }}
          >
            <Tab label={t.subTabDoctors} icon={<PersonRoundedIcon sx={{ fontSize: 18, mr: 0.5 }} />} iconPosition="start" />
            <Tab label={t.subTabServices} icon={<ListAltRoundedIcon sx={{ fontSize: 18, mr: 0.5 }} />} iconPosition="start" />
          </Tabs>

          {/* DOCTORS LIST */}
          {serviceSubTab === 0 && (
            <Box>
              {/* View Toggle */}
              <Stack direction="row" justify="flex-end" spacing={1} mb={2} justifyContent="flex-end">
                <IconButton onClick={() => setDoctorViewMode("list")} color={doctorViewMode === "list" ? "primary" : "default"}>
                  <FormatListBulletedRoundedIcon />
                </IconButton>
                <IconButton onClick={() => setDoctorViewMode("grid")} color={doctorViewMode === "grid" ? "primary" : "default"}>
                  <GridViewRoundedIcon />
                </IconButton>
              </Stack>

              {loadingDoctors ? (
                <Box py={4} textAlign="center"><CircularProgress /></Box>
              ) : doctors.length === 0 ? (
                <Typography textAlign="center" color="#94a3b8" py={4}>{t.noDoctors}</Typography>
              ) : (
                <Box sx={doctorViewMode === "grid" ? { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 2 } : {}}>
                  {doctors.map(doc => {
                    if (doctorViewMode === "list") {
                      // VARIATION 1: LIST
                      return (
                        <Paper key={doc.id}
                          onClick={() => navigate("/telegram/booking", { state: { doctor: doc } })}
                          sx={{
                            p: 2, mb: 1.5, borderRadius: 3,
                            display: "flex", alignItems: "center", gap: 2,
                            cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                            transition: "0.2s", "&:hover": { transform: "translateY(-2px)", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }
                          }}
                        >
                          <Avatar src={doc.photo} sx={{ width: 56, height: 56, bgcolor: "#e0f2fe", color: "#0284c7" }}>{doc.fullname[0]}</Avatar>
                          <Box flex={1}>
                            <Typography fontWeight={700} color="#1e293b">{doc.fullname}</Typography>
                            <Typography fontSize="0.85rem" color="#64748b">{doc.specialityName}</Typography>
                          </Box>
                          <ArrowForwardIosRoundedIcon sx={{ fontSize: 16, color: "#cbd5e1" }} />
                        </Paper>
                      );
                    } else {
                      // VARIATION 2: GRID
                      return (
                        <Paper key={doc.id}
                          onClick={() => navigate("/telegram/booking", { state: { doctor: doc } })}
                          sx={{
                            p: 2, borderRadius: 4,
                            display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
                            cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                            transition: "0.2s", "&:hover": { transform: "translateY(-4px)", boxShadow: "0 8px 16px rgba(0,0,0,0.08)" }
                          }}
                        >
                          <Avatar src={doc.photo} sx={{ width: 70, height: 70, mb: 1.5, bgcolor: "#ecfdf5", color: "#10b981", fontSize: "1.5rem", fontWeight: 700 }}>{doc.fullname[0]}</Avatar>
                          <Typography fontWeight={700} fontSize="0.95rem" lineHeight={1.2} mb={0.5} color="#1e293b">
                            {doc.fullname}
                          </Typography>
                          <Typography fontSize="0.8rem" color="#64748b" mb={2}>
                            {doc.specialityName}
                          </Typography>
                          <Button variant="outlined" size="small" fullWidth sx={{ borderRadius: 20, textTransform: "none", fontSize: "0.75rem", py: 0.5 }}>
                            {t.book}
                          </Button>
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
            <Box>
              {loadingServices ? (
                <Box py={4} textAlign="center"><CircularProgress /></Box>
              ) : servicesList.length === 0 ? (
                <Typography textAlign="center" color="#94a3b8" py={4}>{t.noServices}</Typography>
              ) : (
                <Box>
                  {servicesList.map(item => (
                    <Paper key={item.id} sx={{ p: 2, mb: 1.5, borderRadius: 3, boxShadow: "0 2px 6px rgba(0,0,0,0.04)" }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
                        <Typography fontWeight={700} fontSize="1rem" color="#1e293b">
                          {lang === "ru" ? item.nameRu : item.nameUz}
                        </Typography>
                        <Chip label={`${item.price1?.toLocaleString()} ${t.som}`} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700, bgcolor: "#eff6ff", border: "none", color: "#2563eb" }} />
                      </Stack>
                      <Stack direction="row" alignItems="center" spacing={2} color="#64748b" fontSize="0.85rem">
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <AccessTimeRoundedIcon sx={{ fontSize: 16 }} />
                          {item.treatTime + item.breakTime} {t.min}
                        </Box>
                      </Stack>
                      <Button variant="outlined" size="small" fullWidth sx={{ mt: 2, borderRadius: 10, textTransform: "none" }} onClick={() => navigate("/telegram/booking")}>
                        {t.book}
                      </Button>
                    </Paper>
                  ))}
                </Box>
              )}
            </Box>
          )}

        </Box>
      )}


      {/* STATUS TAB CONTENT */}
      {mainTab === 1 && (
        <Box>
          <Tabs
            value={statusTabValue}
            onChange={(e, v) => setStatusTabValue(v)}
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
            <Tab label={<Box display="flex" alignItems="center" gap={1}><Typography fontWeight={800}>{t.tabPending}</Typography><Badge badgeContent={pendingBookings.length} color="error" /></Box>} />
            <Tab label={<Box display="flex" alignItems="center" gap={1}><Typography fontWeight={800}>{t.tabPaid}</Typography><Badge badgeContent={paidBookings.length} color="success" /></Box>} />
          </Tabs>

          {bookingsLoading ? (
            <Box textAlign="center" py={8}>
              <CircularProgress size={60} thickness={5} />
            </Box>
          ) : (
            <Box>
              {statusTabValue === 0 && pendingBookings.length === 0 && (
                <Typography textAlign="center" color="#94a3b8" fontSize="1.1rem" mt={6}>
                  {t.noPending}
                </Typography>
              )}

              {statusTabValue === 1 && paidBookings.length === 0 && (
                <Typography textAlign="center" color="#94a3b8" fontSize="1.1rem" mt={6}>
                  {t.noPaid}
                </Typography>
              )}

              {statusTabValue === 0 && pendingBookings.map(renderBookingCard)}
              {statusTabValue === 1 && paidBookings.map(renderBookingCard)}
            </Box>
          )}
        </Box>
      )}

      {closestConfirmed && <Box mt={4}><NearestBookingCountdown booking={closestConfirmed} lang={lang} setQrOpen={setQrOpen} setQrId={setQrId} /></Box>}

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