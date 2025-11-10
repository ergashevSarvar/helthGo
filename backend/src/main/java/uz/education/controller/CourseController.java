package uz.education.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import uz.education.entity.Courses;
import uz.education.entity.User;
import uz.education.services.CourseService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Base64;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.io.IOException;

@RestController
@RequestMapping("/api/course")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "https://mermaid.uz", "https://www.mermaid.uz", "https://www.mctac.uz", "http://www.mctac.uz"})
public class CourseController {

    private final String SAVE = "/save";
    private final String LIST = "/list";
    private final String DELEE = "/delete";
    private final String UPDATE = "/update";

    private final CourseService courseService;

    @PostMapping(value = SAVE, consumes = {"multipart/form-data"})
    public ResponseEntity<?> save(
            @RequestParam("nameUz") String nameUz,
            @RequestParam(value = "nameRu", required = false) String nameRu,
            @RequestParam(value = "nameOz", required = false) String nameOz,
            @RequestParam(value = "descriptionUz", required = false) String descriptionUz,
            @RequestParam(value = "descriptionRu", required = false) String descriptionRu,
            @RequestParam(value = "descriptionOz", required = false) String descriptionOz,
            @RequestParam(value = "state", defaultValue = "1") Integer state,
            @RequestPart(required = false) MultipartFile photo) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user  = (User) authentication.getPrincipal();

        Map<String, Object> map = new HashMap<>();

        Courses courses = new Courses();
        courses.setNameUz(nameUz);
        courses.setNameRU(nameRu);
        courses.setInsUser(user.getId());
        courses.setNameOz(nameOz);
        courses.setDescriptionUz(descriptionUz);
        courses.setDescriptionRu(descriptionRu);
        courses.setDescriptionOz(descriptionOz);
        courses.setState(state);

        try {
            Courses savedCourse;
            if (photo != null && !photo.isEmpty()) {
                System.out.println("Saving course with photo: " + photo.getOriginalFilename());
                savedCourse = courseService.saveWithPhoto(courses, photo);
            } else {
                System.out.println("Saving course without photo");
                savedCourse = courseService.save(courses);
            }

            if (savedCourse.getId() != null) {
                map.put("course", savedCourse);
                map.put("resultStatus", 0);
                map.put("resultNote", "Success");
                System.out.println("Course saved successfully with ID: " + savedCourse.getId());
            } else {
                map.put("course", null);
                map.put("resultStatus", 1);
                map.put("resultNote", "Ma'lumotlarni saqlashda xatolik yuzaga keldi!");
                System.err.println("Failed to save course - no ID returned");
            }
        } catch (Exception e) {
            System.err.println("Error saving course: " + e.getMessage());
            e.printStackTrace();
            map.put("course", null);
            map.put("resultStatus", 1);
            map.put("resultNote", "Saqlashda xatolik: " + e.getMessage());
        }

        return ResponseEntity.ok(map);
    }

    @PostMapping(LIST)
    public ResponseEntity<?> list(
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "5") int size,
            @RequestParam(value = "sortBy", defaultValue = "insTime") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir) {
        
        System.out.println("List request - Page: " + page + ", Size: " + size + ", Sort: " + sortBy + " " + sortDir);
        
        Map<String, Object> map = new HashMap<>();
        Map<String, Object> paginationData = courseService.getAllPaginated(page, size, sortBy, sortDir);
        
        @SuppressWarnings("unchecked")
        List<Courses> coursesList = (List<Courses>) paginationData.get("content");
        
        coursesList.forEach(course -> {
            if (course.getPhoto() != null && !course.getPhoto().isEmpty()) {
                try {
                    String imagePath = "backend/src/main/resources/static/courses/" + course.getPhoto();
                    Path filePath = Paths.get(imagePath);
                    
                    System.out.println("Reading image from: " + filePath.toAbsolutePath());
                    
                    if (Files.exists(filePath)) {
                        byte[] imageBytes = Files.readAllBytes(filePath);
                        
                        String base64Image = Base64.getEncoder().encodeToString(imageBytes);
                        
                        String fileName = course.getPhoto().toLowerCase();
                        String mimeType = "image/jpeg"; // default
                        if (fileName.endsWith(".png")) {
                            mimeType = "image/png";
                        } else if (fileName.endsWith(".gif")) {
                            mimeType = "image/gif";
                        } else if (fileName.endsWith(".webp")) {
                            mimeType = "image/webp";
                        }
                        
                        String dataUrl = "data:" + mimeType + ";base64," + base64Image;
                        course.setPhoto(dataUrl);
                        
                        System.out.println("Converted image to Base64 for course: " + course.getNameUz());
                        System.out.println("Base64 length: " + base64Image.length() + " characters");
                    } else {
                        System.err.println("Image file not found: " + filePath.toAbsolutePath());
                        course.setPhoto(null);
                    }
                } catch (IOException e) {
                    System.err.println("Error reading image file for course " + course.getNameUz() + ": " + e.getMessage());
                    course.setPhoto(null);
                }
            }
        });
        
        paginationData.put("content", coursesList);
        
        map.put("courses", coursesList);
        map.put("totalElements", paginationData.get("totalElements"));
        map.put("totalPages", paginationData.get("totalPages"));
        map.put("currentPage", paginationData.get("currentPage"));
        map.put("pageSize", paginationData.get("pageSize"));
        map.put("hasNext", paginationData.get("hasNext"));
        map.put("hasPrevious", paginationData.get("hasPrevious"));
        map.put("resultStatus", 0);
        
        System.out.println("Returning page " + paginationData.get("currentPage") + " of " + paginationData.get("totalPages") + 
                          " (Total: " + paginationData.get("totalElements") + " courses)");
        
        return ResponseEntity.ok(map);
    }

    @PostMapping(value = UPDATE, consumes = {"multipart/form-data"})
    public ResponseEntity<?> update(
            @RequestParam("id") String id,
            @RequestParam("nameUz") String nameUz,
            @RequestParam(value = "nameRu", required = false) String nameRu,
            @RequestParam(value = "nameOz", required = false) String nameOz,
            @RequestParam(value = "descriptionUz", required = false) String descriptionUz,
            @RequestParam(value = "descriptionRu", required = false) String descriptionRu,
            @RequestParam(value = "descriptionOz", required = false) String descriptionOz,
            @RequestParam(value = "state", defaultValue = "1") Integer state) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user = (User) authentication.getPrincipal();

        Map<String, Object> map = new HashMap<>();

        try {
            Optional<Courses> existingCourseOpt = courseService.findById(id);
            if (!existingCourseOpt.isPresent()) {
                map.put("course", null);
                map.put("resultStatus", 1);
                map.put("resultNote", "Kurs topilmadi!");
                System.err.println("Course not found with ID: " + id);
                return ResponseEntity.ok(map);
            }

            Courses existingCourse = existingCourseOpt.get();
            
            existingCourse.setNameUz(nameUz);
            existingCourse.setNameRU(nameRu);
            existingCourse.setNameOz(nameOz);
            existingCourse.setDescriptionUz(descriptionUz);
            existingCourse.setDescriptionRu(descriptionRu);
            existingCourse.setDescriptionOz(descriptionOz);
            existingCourse.setState(state);
            existingCourse.setUpdUser(user.getId());

            Courses updatedCourse = courseService.update(existingCourse);

            if (updatedCourse.getId() != null) {
                map.put("course", updatedCourse);
                map.put("resultStatus", 0);
                map.put("resultNote", "Success");
                System.out.println("Course updated successfully with ID: " + updatedCourse.getId());
            } else {
                map.put("course", null);
                map.put("resultStatus", 1);
                map.put("resultNote", "Ma'lumotlarni yangilashda xatolik yuzaga keldi!");
                System.err.println("Failed to update course - no ID returned");
            }
        } catch (Exception e) {
            System.err.println("Error updating course: " + e.getMessage());
            e.printStackTrace();
            map.put("course", null);
            map.put("resultStatus", 1);
            map.put("resultNote", "Yangilashda xatolik: " + e.getMessage());
        }

        return ResponseEntity.ok(map);
    }

    @PostMapping(DELEE)
    public ResponseEntity<?> delete(@RequestParam String id) {
        Map<String, Object> map = new HashMap<>();
        Optional<Courses> courses = courseService.findById(id);
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User user  = (User) authentication.getPrincipal();
        if(courses.isPresent()) {
            Courses course = courses.get();
            
            if (course.getPhoto() != null && !course.getPhoto().isEmpty()) {
                try {
                    String imagePath = "backend/src/main/resources/static/courses/" + course.getPhoto();
                    Path filePath = Paths.get(imagePath);
                    
                    System.out.println("Attempting to delete image: " + filePath.toAbsolutePath());
                    
                    if (Files.exists(filePath)) {
                        Files.delete(filePath);
                        System.out.println("Successfully deleted image file: " + course.getPhoto());
                    } else {
                        System.out.println("Image file not found, skipping deletion: " + filePath.toAbsolutePath());
                    }
                } catch (IOException e) {
                    System.err.println("Error deleting image file: " + e.getMessage());
                }
            }
            
            course.setState(0);
            courseService.deleteById(id, user.getId());
            
            map.put("resultStatus", 0);
            map.put("resultNote", "success");
            System.out.println("Successfully deleted course: " + course.getNameUz());
        } else {
            map.put("resultStatus", 1);
            map.put("resultNote", "Ushbu kurs ma'lumotlari topilmadi!");
            System.err.println("Course not found with ID: " + id);
        }

        return ResponseEntity.ok(map);
    }



}
