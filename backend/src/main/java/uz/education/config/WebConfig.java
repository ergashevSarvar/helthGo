package uz.education.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Serve photos from src/main/resources/static/photos/
        String photosPath = Paths.get("src/main/resources/static/photos").toAbsolutePath().toString();
        registry.addResourceHandler("/photos/**")
                .addResourceLocations("file:" + photosPath + "/");

        String checkPath = Paths.get("src/main/resources/static/check").toAbsolutePath().toString();
        registry.addResourceHandler("/check/**")
                .addResourceLocations("file:" + checkPath + "/");
    }
}

