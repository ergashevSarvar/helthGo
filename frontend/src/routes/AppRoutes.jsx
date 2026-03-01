import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from '../pages/Login';
import Register from '../pages/Register';
import LandingPage from '../pages/LandingPage';
import Dashboard from '../pages/ModernDashboard';
import Profile from '../pages/Profile';
import Settings from '../pages/Settings';
import ProtectedRoute from '../components/ProtectedRoute';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import Courses from '../pages/Courses';
import TopCategories from '../pages/TopCategories';
import Categories from '../pages/Categories';
import LowCategories from '../pages/LowCategories';
import Doctors from '../pages/Doctors';
import DoctorWorkingHours from '../pages/DoctorWorkingHours';
import Holidays from '../pages/Holidays';
import Specializations from '../pages/Specializations';
import Classifier from '../pages/Classifier';
import Bookings from '../pages/Bookings';
import DoctorPatients from '../pages/DoctorPatients';
import DoctorReports from '../pages/DoctorReports';
import QueueDisplay from '../pages/QueueDisplay';
import InfoDisplay from '../pages/InfoDisplay';
import Partners from '../pages/Partners';
import Reports from '../pages/Reports';
import FinancialRevenueReport from '../pages/reports/FinancialRevenueReport';
import BookingStatisticsReport from '../pages/reports/BookingStatisticsReport';
import DoctorPerformanceReport from '../pages/reports/DoctorPerformanceReport';
import PatientDemographicsReport from '../pages/reports/PatientDemographicsReport';
import ClinicKPIReport from '../pages/reports/ClinicKPIReport';
import MedicalReportsReport from '../pages/reports/MedicalReportsReport';
import PaymentTransactionReport from '../pages/reports/PaymentTransactionReport';
import HolidayWorkingHoursReport from '../pages/reports/HolidayWorkingHoursReport';
import TelegramRoutes from '../telegram/routes/TelegramRoutes';
import PublicMedicalReport from '../pages/PublicMedicalReport';
import PgAdmin from '../pages/PgAdmin';
import SurveyComments from '../pages/SurveyComments';

// Legacy Telegram entry that keeps old /telegram-login links working
const TelegramLoginRedirect = () => {
    const location = useLocation();
    const search = location.search || '';
    const hash = location.hash || '';
    return <Navigate to={`/telegram/login${search}${hash}`} replace />;
};

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={
                <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
            <Route path="/profile" element={
                <ProtectedRoute><Profile /></ProtectedRoute>
            } />
            <Route path="/courses" element={
                <RoleProtectedRoute roles={["superadmin", "admin", "manager"]}>
                    <Courses />
                </RoleProtectedRoute>
            } />
            <Route path="/top-categories" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <TopCategories />
                </RoleProtectedRoute>
            } />
            <Route path="/categories" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <Categories />
                </RoleProtectedRoute>
            } />
            <Route path="/low-categories" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <LowCategories />
                </RoleProtectedRoute>
            } />
            <Route path="/doctors" element={
                <RoleProtectedRoute roles={["superadmin", "admin", "manager"]}>
                    <Doctors />
                </RoleProtectedRoute>
            } />
            <Route path="/doctor-working-hours" element={
                <RoleProtectedRoute roles={["superadmin", "admin", "manager"]}>
                    <DoctorWorkingHours />
                </RoleProtectedRoute>
            } />
            <Route path="/holidays" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <Holidays />
                </RoleProtectedRoute>
            } />
            <Route path="/specializations" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <Specializations />
                </RoleProtectedRoute>
            } />
            <Route path="/classifier" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <Classifier />
                </RoleProtectedRoute>
            } />
            <Route path="/bookings" element={
                <RoleProtectedRoute roles={["superadmin", "admin", "doctor"]}>
                    <Bookings />
                </RoleProtectedRoute>
            } />
            <Route path="/doctor-patients" element={
                <RoleProtectedRoute roles={["doctor"]}>
                    <DoctorPatients />
                </RoleProtectedRoute>
            } />
            <Route path="/doctor-reports" element={
                <RoleProtectedRoute roles={["doctor"]}>
                    <DoctorReports />
                </RoleProtectedRoute>
            } />
            <Route path="/navbatlar-display" element={
                <ProtectedRoute>
                    <QueueDisplay />
                </ProtectedRoute>
            } />
            <Route path="/info-display" element={<InfoDisplay />} />
            <Route path="/partners" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <Partners />
                </RoleProtectedRoute>
            } />
            <Route path="/reports" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <Reports />
                </RoleProtectedRoute>
            } />
            <Route path="/reports/financial-revenue" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <FinancialRevenueReport />
                </RoleProtectedRoute>
            } />
            <Route path="/reports/booking-statistics" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <BookingStatisticsReport />
                </RoleProtectedRoute>
            } />
            <Route path="/reports/doctor-performance" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <DoctorPerformanceReport />
                </RoleProtectedRoute>
            } />
            <Route path="/reports/patient-demographics" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <PatientDemographicsReport />
                </RoleProtectedRoute>
            } />
            <Route path="/reports/clinic-kpi" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <ClinicKPIReport />
                </RoleProtectedRoute>
            } />
            <Route path="/reports/medical-reports" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <MedicalReportsReport />
                </RoleProtectedRoute>
            } />
            <Route path="/reports/payment-transactions" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <PaymentTransactionReport />
                </RoleProtectedRoute>
            } />
            <Route path="/reports/holiday-working-hours" element={
                <RoleProtectedRoute roles={["admin", "superadmin"]}>
                    <HolidayWorkingHoursReport />
                </RoleProtectedRoute>
            } />
            <Route path="/patients" element={
                <RoleProtectedRoute roles={["superadmin", "admin", "doctor"]}>
                    <DoctorPatients />
                </RoleProtectedRoute>
            } />
            <Route path="/settings" element={
                <ProtectedRoute>
                    <Settings />
                </ProtectedRoute>
            } />
            <Route path="/queues" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <div style={{ padding: '20px' }}>
                        <h2>Navbatlar sahifasi</h2>
                        <p>Bu sahifa hozircha ishlab chiqilmoqda...</p>
                    </div>
                </RoleProtectedRoute>
            } />
            <Route path="/pg-admin" element={
                <ProtectedRoute>
                    <PgAdmin />
                </ProtectedRoute>
            } />
            <Route path="/survey-comments" element={
                <ProtectedRoute>
                    <SurveyComments />
                </ProtectedRoute>
            } />
            <Route path="/telegram-login" element={<TelegramLoginRedirect />} />
            {/* Telegram Bot Routes */}
            <Route path="/telegram/*" element={<TelegramRoutes />} />
            {/* Public Medical Report - QR code orqali */}
            <Route path="/xulosa/:id" element={<PublicMedicalReport />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<LandingPage />} />
        </Routes>
    );
}
