package uz.education.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import uz.education.dto.ApiResponse;
import uz.education.entity.CompanyDetails;
import uz.education.repository.CompanyDetailsRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CompanyDetailsService {

    private final CompanyDetailsRepository repository;

    public ApiResponse<CompanyDetails> getCompanyDetails() {
        List<CompanyDetails> all = repository.findAll();
        if (all.isEmpty()) {
            return ApiResponse.success(new CompanyDetails(), "Ma'lumotlar topilmadi");
        }
        return ApiResponse.success(all.get(0), "Ma'lumotlar muvaffaqiyatli olindi");
    }

    public ApiResponse<CompanyDetails> saveCompanyDetails(CompanyDetails details) {
        List<CompanyDetails> all = repository.findAll();
        if (!all.isEmpty()) {
            CompanyDetails existing = all.get(0);
            existing.setCompanyName(details.getCompanyName());
            existing.setInn(details.getInn());
            existing.setPhone1(details.getPhone1());
            existing.setPhone2(details.getPhone2());
            existing.setMfo(details.getMfo());
            existing.setBankName(details.getBankName());
            String bankCardDigits = details.getBankCardNumber() == null
                    ? null
                    : details.getBankCardNumber().replaceAll("\\D", "");
            if (bankCardDigits != null && bankCardDigits.length() > 16) {
                bankCardDigits = bankCardDigits.substring(0, 16);
            }
            existing.setBankCardNumber(bankCardDigits);
            existing.setAccountNumber(details.getAccountNumber());
            existing.setOked(details.getOked());
            existing.setAddress(details.getAddress());
            repository.save(existing);
            return ApiResponse.success(existing, "Ma'lumotlar muvaffaqiyatli yangilandi");
        } else {
            String bankCardDigits = details.getBankCardNumber() == null
                    ? null
                    : details.getBankCardNumber().replaceAll("\\D", "");
            if (bankCardDigits != null && bankCardDigits.length() > 16) {
                bankCardDigits = bankCardDigits.substring(0, 16);
            }
            details.setBankCardNumber(bankCardDigits);
            repository.save(details);
            return ApiResponse.success(details, "Ma'lumotlar muvaffaqiyatli saqlandi");
        }
    }
}
