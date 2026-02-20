package uz.education.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class OnlyOfficeDocumentService {

    private static final String DOCX_MIME =
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    private final Path storageRoot;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public OnlyOfficeDocumentService(@Value("${onlyoffice.storage-dir:}") String configuredStorageDir) throws IOException {
        String fallbackDir = Path.of(System.getProperty("java.io.tmpdir"), "med-onlyoffice-docs").toString();
        String targetDir = configuredStorageDir == null || configuredStorageDir.trim().isEmpty()
                ? fallbackDir
                : configuredStorageDir.trim();
        this.storageRoot = Path.of(targetDir);
        Files.createDirectories(this.storageRoot);
    }

    public Map<String, Object> uploadDocument(MultipartFile file, String baseUrl) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fayl yuborilmadi");
        }

        String originalName = file.getOriginalFilename() == null ? "document.docx" : file.getOriginalFilename();
        if (!originalName.toLowerCase().endsWith(".docx")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Faqat .docx fayl qabul qilinadi");
        }

        String docId = UUID.randomUUID().toString();
        Path docPath = resolveDocumentPath(docId);

        try {
            Files.copy(file.getInputStream(), docPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Faylni saqlashda xatolik", e);
        }

        return buildEditorData(docId, originalName, baseUrl);
    }

    public Path resolveDocumentPath(String docId) {
        if (docId == null || docId.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "docId bo'sh bo'lishi mumkin emas");
        }
        return storageRoot.resolve(docId + ".docx");
    }

    public Map<String, Object> getEditorData(String docId, String baseUrl) {
        Path path = resolveDocumentPath(docId);
        if (!Files.exists(path)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "ONLYOFFICE hujjati topilmadi");
        }
        return buildEditorData(docId, path.getFileName().toString(), baseUrl);
    }

    public Map<String, Integer> handleCallback(String docId, Map<String, Object> payload) {
        int status = parseInt(payload == null ? null : payload.get("status"));
        if (status == 2 || status == 6) {
            String fileUrl = payload == null ? null : String.valueOf(payload.get("url"));
            if (fileUrl != null && !fileUrl.isBlank() && !"null".equalsIgnoreCase(fileUrl)) {
                downloadAndReplace(docId, fileUrl);
            }
        }
        return Map.of("error", 0);
    }

    public byte[] readDocumentBytes(String docId) {
        try {
            Path path = resolveDocumentPath(docId);
            if (!Files.exists(path)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "ONLYOFFICE hujjati topilmadi");
            }
            return Files.readAllBytes(path);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Faylni o'qishda xatolik", e);
        }
    }

    public String getDocumentMimeType() {
        return DOCX_MIME;
    }

    private Map<String, Object> buildEditorData(String docId, String fileName, String baseUrl) {
        Path docPath = resolveDocumentPath(docId);
        long lastModifiedKeyPart;
        try {
            lastModifiedKeyPart = Files.exists(docPath)
                    ? Files.getLastModifiedTime(docPath).toMillis()
                    : System.currentTimeMillis();
        } catch (IOException e) {
            lastModifiedKeyPart = System.currentTimeMillis();
        }

        String safeBaseUrl = baseUrl == null ? "" : baseUrl.replaceAll("/+$", "");
        Map<String, Object> data = new HashMap<>();
        data.put("docId", docId);
        data.put("title", fileName);
        data.put("fileType", "docx");
        data.put("key", docId + "-" + lastModifiedKeyPart);
        data.put("documentUrl", safeBaseUrl + "/api/onlyoffice/file/" + docId);
        data.put("callbackUrl", safeBaseUrl + "/api/onlyoffice/callback/" + docId);
        return data;
    }

    private void downloadAndReplace(String docId, String fileUrl) {
        Path targetPath = resolveDocumentPath(docId);
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(fileUrl))
                    .GET()
                    .build();
            HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                Files.write(targetPath, response.body(), StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
                return;
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "ONLYOFFICE callback faylini yuklab bo'lmadi. HTTP: " + response.statusCode());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "ONLYOFFICE callback faylini yuklab bo'lmadi", e);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "ONLYOFFICE callback faylini yuklab bo'lmadi", e);
        }
    }

    private int parseInt(Object raw) {
        if (raw == null) return 0;
        if (raw instanceof Number number) return number.intValue();
        try {
            return Integer.parseInt(String.valueOf(raw));
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
