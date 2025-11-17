package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.dto.DoctorStatisticsDto;
import uz.education.entity.DoctorType;
import uz.education.repository.DoctorTypeRepository;
import uz.education.repository.UserRepository;

import java.util.List;
import java.util.Optional;

@Service
public class DoctorTypeService {

    @Autowired
    private DoctorTypeRepository doctorTypeRepository;

    @Autowired
    private UserRepository userRepository;

    public List<DoctorType> getAllDoctorTypes() {
        return doctorTypeRepository.findAll();
    }

    public Optional<DoctorType> getDoctorTypeById(Long id) {
        if (id == null) return Optional.empty();
        return doctorTypeRepository.findById(id);
    }

    public DoctorType createDoctorType(DoctorType doctorType) {
        if (doctorType == null) return null;
        return doctorTypeRepository.save(doctorType);
    }

    public DoctorType updateDoctorType(Long id, DoctorType doctorTypeDetails) {
        if (id == null || doctorTypeDetails == null) return null;
        Optional<DoctorType> optionalDoctorType = doctorTypeRepository.findById(id);
        if (optionalDoctorType.isPresent()) {
            DoctorType doctorType = optionalDoctorType.get();
            doctorType.setNameUz(doctorTypeDetails.getNameUz());
            doctorType.setNameRu(doctorTypeDetails.getNameRu());
            return doctorTypeRepository.save(doctorType);
        }
        return null;
    }

    public boolean deleteDoctorType(Long id) {
        if (id == null) return false;
        Optional<DoctorType> optionalDoctorType = doctorTypeRepository.findById(id);
        if (optionalDoctorType.isPresent()) {
            doctorTypeRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<DoctorStatisticsDto> getDoctorStatistics() {
        List<DoctorType> allDoctorTypes = doctorTypeRepository.findAll();
        return allDoctorTypes.stream().map(doctorType -> {
            Long doctorCount = userRepository.countByUserTypeAndSpeciality("doctor", doctorType.getId().toString());
            return new DoctorStatisticsDto(
                doctorType.getId(),
                doctorType.getNameUz(),
                doctorType.getNameRu(),
                doctorCount
            );
        }).toList();
    }
}
