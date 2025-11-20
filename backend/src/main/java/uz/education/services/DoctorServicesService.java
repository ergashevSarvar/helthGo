package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uz.education.entity.DoctorServices;
import uz.education.repository.DoctorServicesRepository;

import java.util.List;

@Service
public class DoctorServicesService {

    @Autowired
    private DoctorServicesRepository doctorServicesRepository;

    public List<DoctorServices> getServicesByUserId(String userId) {
        return doctorServicesRepository.findByUserId(userId);
    }

    @Transactional
    public void saveDoctorServices(String userId, List<DoctorServices> services) {
        // Delete existing services for this doctor
        List<DoctorServices> existingServices = doctorServicesRepository.findByUserId(userId);
        for (DoctorServices existing : existingServices) {
            existing.setDeleted(1);
            doctorServicesRepository.save(existing);
        }

        // Save new services
        if (services != null && !services.isEmpty()) {
            for (DoctorServices service : services) {
                service.setUserId(userId);
                service.setDeleted(0);
                doctorServicesRepository.save(service);
            }
        }
    }

    @Transactional
    public void deleteServicesByUserId(String userId) {
        List<DoctorServices> services = doctorServicesRepository.findByUserId(userId);
        for (DoctorServices service : services) {
            service.setDeleted(1);
            doctorServicesRepository.save(service);
        }
    }
}

