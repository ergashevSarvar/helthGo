package uz.education.services;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import uz.education.entity.DoctorReport;
import uz.education.repository.DoctorReportRepository;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class DoctorReportService {

    private final DoctorReportRepository doctorReportRepository;

    public List<DoctorReport> getAllDoctorReports() {
        return doctorReportRepository.findAllActive();
    }

    public Page<DoctorReport> getAllDoctorReports(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return doctorReportRepository.findAllActive(pageable);
    }

    public Optional<DoctorReport> getDoctorReportById(Long id) {
        return doctorReportRepository.findActiveById(id);
    }

    public List<DoctorReport> getDoctorReportsByDoctorId(String doctorId) {
        return doctorReportRepository.findByDoctorIdAndDeletedFalse(doctorId);
    }

    public List<DoctorReport> getDoctorReportsByDoctorIdAndDateRange(String doctorId, LocalDateTime startDate, LocalDateTime endDate) {
        return doctorReportRepository.findByDoctorIdAndDateRange(doctorId, startDate, endDate);
    }

    public Page<DoctorReport> getDoctorReportsByDoctorId(String doctorId, int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return doctorReportRepository.findByDoctorIdAndDeletedFalse(doctorId, pageable);
    }

    public DoctorReport saveDoctorReport(DoctorReport doctorReport) {
        if (doctorReport.getDeleted() == null) {
            doctorReport.setDeleted(0);
        }
        return doctorReportRepository.save(doctorReport);
    }

    public DoctorReport updateDoctorReport(Long id, DoctorReport doctorReport) {
        Optional<DoctorReport> existingReport = doctorReportRepository.findActiveById(id);
        if (existingReport.isPresent()) {
            DoctorReport existing = existingReport.get();
            existing.setDoctorId(doctorReport.getDoctorId());
            existing.setSumma(doctorReport.getSumma());
            existing.setPaidType(doctorReport.getPaidType());
            existing.setDescription(doctorReport.getDescription());
            return doctorReportRepository.save(existing);
        }
        return null;
    }

    public boolean deleteDoctorReport(Long id) {
        Optional<DoctorReport> doctorReport = doctorReportRepository.findActiveById(id);
        if (doctorReport.isPresent()) {
            DoctorReport report = doctorReport.get();
            report.setDeleted(1); // Soft delete
            doctorReportRepository.save(report);
            return true;
        }
        return false;
    }

    public Double getTotalSummaByDoctorId(String doctorId) {
        Double total = doctorReportRepository.getTotalSummaByDoctorId(doctorId);
        return total != null ? total : 0.0;
    }

    public Double getTotalSummaByDoctorIdAndPaidType(String doctorId, String paidType) {
        Double total = doctorReportRepository.getTotalSummaByDoctorIdAndPaidType(doctorId, paidType);
        return total != null ? total : 0.0;
    }
}