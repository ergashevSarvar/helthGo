package uz.education.services;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import uz.education.entity.Courses;
import uz.education.repository.CoursesRepository;
import org.springframework.util.DigestUtils;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CoursesRepository coursesRepository;
    private final EntityManager entityManager;

    public Courses save(@Valid Courses courses) {
        System.out.println("Saving course without photo: " + courses.getNameUz());
        return coursesRepository.save(courses);
    }

    public Courses saveWithPhoto(@Valid Courses courses, MultipartFile photo) {
        try {
            // Define upload directory - point to backend folder specifically
            String uploadDir = "backend/src/main/resources/static/courses";
            Path uploadPath = Paths.get(uploadDir);

            System.out.println("Upload directory: " + uploadPath.toAbsolutePath());

            // Create directory if not exists
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
                System.out.println("Created upload directory: " + uploadPath.toAbsolutePath());
            }

            // Get original filename and extension
            String originalFilename = Objects.requireNonNull(photo.getOriginalFilename());
            String fileExtension = "";
            int dotIndex = originalFilename.lastIndexOf('.');
            if (dotIndex > 0) {
                fileExtension = originalFilename.substring(dotIndex); // includes dot
            }

            // Generate MD5 hash of the original filename + timestamp for uniqueness
            String uniqueString = originalFilename + System.currentTimeMillis();
            String filenameHash = DigestUtils.md5DigestAsHex(uniqueString.getBytes());

            // Final filename: md5hash + original extension
            String hashedFilename = filenameHash + fileExtension;
            Path filePath = uploadPath.resolve(hashedFilename);

            System.out.println("Saving file to: " + filePath.toAbsolutePath());
            System.out.println("File size: " + photo.getSize() + " bytes");

            // Save file to disk
            Files.copy(photo.getInputStream(), filePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

            // Verify file was saved
            if (Files.exists(filePath)) {
                System.out.println("File saved successfully: " + filePath.toAbsolutePath());
                System.out.println("Saved file size: " + Files.size(filePath) + " bytes");
            } else {
                System.err.println("File was not saved!");
                throw new RuntimeException("File was not saved to disk!");
            }

            // Set only the filename (not full path) in the entity
            courses.setPhoto(hashedFilename);
            System.out.println("Set photo filename in entity: " + hashedFilename);

            // Save entity to DB
            Courses savedCourse = coursesRepository.save(courses);
            System.out.println("Course saved to database with ID: " + savedCourse.getId());
            
            return savedCourse;

        } catch (IOException e) {
            System.err.println("Failed to save photo: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to save photo: " + e.getMessage(), e);
        }
    }

    public List<Courses> getAll() {
        List<Courses> courses = coursesRepository.findAllActive();
        System.out.println("Retrieved " + courses.size() + " active courses from database");
        return courses;
    }

    public Map<String, Object> getAllPaginated(int page, int size, String sortBy, String sortDir) {
        System.out.println("Getting paginated active courses - Page: " + page + ", Size: " + size);
        
        // Create sort direction
        Sort.Direction direction = sortDir.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
        Sort sort = Sort.by(direction, sortBy);
        
        // Create pageable object
        Pageable pageable = PageRequest.of(page, size, sort);
        
        // Get paginated data from repository (only active courses)
        Page<Courses> coursePage = coursesRepository.findAllActive(pageable);
        
        // Create response map
        Map<String, Object> response = new HashMap<>();
        response.put("content", coursePage.getContent());
        response.put("totalElements", coursePage.getTotalElements());
        response.put("totalPages", coursePage.getTotalPages());
        response.put("currentPage", coursePage.getNumber());
        response.put("pageSize", coursePage.getSize());
        response.put("hasNext", coursePage.hasNext());
        response.put("hasPrevious", coursePage.hasPrevious());
        response.put("isFirst", coursePage.isFirst());
        response.put("isLast", coursePage.isLast());
        
        System.out.println("Paginated active courses result - Total: " + coursePage.getTotalElements() + 
                          ", Pages: " + coursePage.getTotalPages() + 
                          ", Current: " + coursePage.getNumber());
        
        return response;
    }

    @Transactional
    public void deleteById(String id, String userId) {
        System.out.println("Soft deleting course with ID: " + id + " by user: " + userId);
        
        Query query = entityManager.createNativeQuery(
            "UPDATE COURSES SET ISDELETED=1, UPDTIME=CURRENT_TIMESTAMP, UPDUSER=:UPDUSER WHERE ID=:ID"
        );
        query.setParameter("UPDUSER", userId);
        query.setParameter("ID", id);
        
        int updatedRows = query.executeUpdate();
        System.out.println("Soft delete completed. Updated rows: " + updatedRows);
        
        if (updatedRows == 0) {
            System.err.println("No course found with ID: " + id);
        }
    }

    public Optional<Courses> findById(String id) {
        return coursesRepository.findById(id);
    }

    public Courses update(@Valid Courses courses) {
        System.out.println("Updating course: " + courses.getNameUz() + " with ID: " + courses.getId());
        
        // Set update time to current timestamp
        courses.setUpdTime(new java.util.Date());
        
        Courses updatedCourse = coursesRepository.save(courses);
        System.out.println("Course updated successfully in database with ID: " + updatedCourse.getId());
        
        return updatedCourse;
    }
}
