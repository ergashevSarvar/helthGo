package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import uz.education.dto.ApiResponse;
import uz.education.entity.CompanyDetails;
import uz.education.service.CompanyDetailsService;

@RestController
@RequestMapping("/api/company-details")
@RequiredArgsConstructor
public class CompanyDetailsController {

    private final CompanyDetailsService service;

    @GetMapping
    public ApiResponse<CompanyDetails> getCompanyDetails() {
        return service.getCompanyDetails();
    }

    @PostMapping
    public ApiResponse<CompanyDetails> saveCompanyDetails(@RequestBody CompanyDetails details) {
        return service.saveCompanyDetails(details);
    }
}
