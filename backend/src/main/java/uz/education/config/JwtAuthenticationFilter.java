package uz.education.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtConfig jwtConfig;
    private final ApplicationContext applicationContext;
    
    public JwtAuthenticationFilter(JwtConfig jwtConfig, ApplicationContext applicationContext) {
        this.jwtConfig = jwtConfig;
        this.applicationContext = applicationContext;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        try {
            String requestURI = request.getRequestURI();
            String header = request.getHeader("Authorization");
            
            System.out.println("=== JWT Filter ===");
            System.out.println("Request URI: " + requestURI);
            System.out.println("Authorization header present: " + (header != null));
            
            if (header == null || !header.startsWith("Bearer ")) {
                System.out.println("No Bearer token found, proceeding without authentication");
                filterChain.doFilter(request, response);
                return;
            }

            try {
                String token = header.substring(7).trim();
                System.out.println("Token (first 50 chars): " + token.substring(0, Math.min(50, token.length())) + "...");
                
                String username = jwtConfig.extractUsername(token);
                System.out.println("Extracted username: " + username);

                if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    // Get UserDetailsService from ApplicationContext to avoid circular dependency
                    UserDetailsService userDetailsService = applicationContext.getBean(UserDetailsService.class);
                    UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                    System.out.println("User found in database: " + (userDetails != null));
                    
                    if (jwtConfig.isTokenValid(token, userDetails)) {
                        System.out.println("Token is VALID! Setting authentication...");
                        UsernamePasswordAuthenticationToken authToken =
                                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authToken);
                        System.out.println("Authentication set successfully for user: " + username);
                    } else {
                        System.out.println("Token is INVALID!");
                    }
                }
            } catch (Exception e) {
                // Log the error but don't block the request - let it proceed without authentication
                System.err.println("JWT processing error: " + e.getMessage());
                e.printStackTrace();
                // Clear any partial authentication
                SecurityContextHolder.clearContext();
            }
            
            filterChain.doFilter(request, response);
            
        } catch (Exception e) {
            System.err.println("=== CRITICAL ERROR IN JWT FILTER ===");
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
            // Clear context and proceed
            SecurityContextHolder.clearContext();
            // Still proceed with the filter chain
            filterChain.doFilter(request, response);
        }
    }
}