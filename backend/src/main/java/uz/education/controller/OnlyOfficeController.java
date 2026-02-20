package uz.education.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import uz.education.dto.ApiResponse;
import uz.education.services.OnlyOfficeDocumentService;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/onlyoffice")
@CrossOrigin(origins = "*")
public class OnlyOfficeController {

    @Autowired
    private OnlyOfficeDocumentService onlyOfficeDocumentService;

    @Value("${onlyoffice.public-base-url:}")
    private String onlyOfficePublicBaseUrl;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadDocument(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest request
    ) {
        Map<String, Object> data = onlyOfficeDocumentService.uploadDocument(file, resolveEffectiveBaseUrl(request));
        return ResponseEntity.ok(ApiResponse.success(data, "ONLYOFFICE hujjati yuklandi"));
    }

    @GetMapping("/config/{docId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEditorConfig(
            @PathVariable String docId,
            HttpServletRequest request
    ) {
        Map<String, Object> data = onlyOfficeDocumentService.getEditorData(docId, resolveEffectiveBaseUrl(request));
        return ResponseEntity.ok(ApiResponse.success(data, "ONLYOFFICE konfiguratsiyasi olindi"));
    }

    @GetMapping("/file/{docId}")
    public ResponseEntity<byte[]> getDocumentFile(@PathVariable String docId) {
        byte[] bytes = onlyOfficeDocumentService.readDocumentBytes(docId);
        String fileName = docId + ".docx";
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(onlyOfficeDocumentService.getDocumentMimeType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.inline()
                        .filename(fileName, StandardCharsets.UTF_8)
                        .build()
                        .toString())
                .body(bytes);
    }

    @PostMapping("/callback/{docId}")
    public ResponseEntity<Map<String, Integer>> onlyOfficeCallback(
            @PathVariable String docId,
            @RequestBody(required = false) Map<String, Object> payload
    ) {
        Map<String, Integer> result = onlyOfficeDocumentService.handleCallback(docId, payload);
        return ResponseEntity.ok(result);
    }

    private String resolveBaseUrl(HttpServletRequest request) {
        String forwardedProto = headerOrNull(request, "X-Forwarded-Proto");
        String forwardedHost = headerOrNull(request, "X-Forwarded-Host");
        String host = forwardedHost != null ? forwardedHost : headerOrNull(request, "Host");
        if (host == null || host.isBlank()) {
            host = request.getServerName() + ":" + request.getServerPort();
        }

        String proto = forwardedProto != null ? forwardedProto : request.getScheme();
        return proto + "://" + host;
    }

    private String resolveEffectiveBaseUrl(HttpServletRequest request) {
        if (onlyOfficePublicBaseUrl != null && !onlyOfficePublicBaseUrl.trim().isEmpty()) {
            return onlyOfficePublicBaseUrl.trim().replaceAll("/+$", "");
        }
        return resolveBaseUrl(request);
    }

    private String headerOrNull(HttpServletRequest request, String name) {
        String value = request.getHeader(name);
        if (value == null || value.trim().isEmpty()) return null;
        return value.trim();
    }
}
