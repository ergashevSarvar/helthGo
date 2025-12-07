package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uz.education.entity.Partner;
import uz.education.repository.PartnerRepository;

import java.util.List;
import java.util.Optional;

@Service
public class PartnerService {

    @Autowired
    private PartnerRepository partnerRepository;

    public List<Partner> getAllPartners() {
        return partnerRepository.findAllActive();
    }

    public Optional<Partner> getPartnerById(String id) {
        if (id == null || id.trim().isEmpty()) {
            return Optional.empty();
        }
        return partnerRepository.findActiveById(id);
    }

    public Partner createPartner(Partner partner) {
        if (partner == null) {
            return null;
        }
        partner.setDeleted(0);
        return partnerRepository.save(partner);
    }

    public Partner updatePartner(String id, Partner partnerDetails) {
        if (id == null || id.trim().isEmpty() || partnerDetails == null) {
            return null;
        }
        Optional<Partner> optionalPartner = partnerRepository.findActiveById(id);
        if (optionalPartner.isPresent()) {
            Partner partner = optionalPartner.get();
            partner.setFirstname(partnerDetails.getFirstname());
            partner.setLastname(partnerDetails.getLastname());
            partner.setMiddlename(partnerDetails.getMiddlename());
            partner.setDoctorType(partnerDetails.getDoctorType());
            partner.setBonusPercent(partnerDetails.getBonusPercent());
            return partnerRepository.save(partner);
        }
        return null;
    }

    public boolean deletePartner(String id) {
        if (id == null || id.trim().isEmpty()) {
            return false;
        }
        Optional<Partner> optionalPartner = partnerRepository.findActiveById(id);
        if (optionalPartner.isPresent()) {
            Partner partner = optionalPartner.get();
            partner.setDeleted(1);
            partnerRepository.save(partner);
            return true;
        }
        return false;
    }
}
