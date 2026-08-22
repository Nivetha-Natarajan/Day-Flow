package com.dayflow.authservice;
import com.dayflow.authservice.model.User;
import com.dayflow.authservice.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner initDatabase(UserRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                User admin = new User();
                admin.setId("ADM002");
                admin.setName("Nivetha Natarajan");
                admin.setEmail("717824i144@kce.ac.in");
                admin.setPassword("NBnive@2711");
                admin.setRole("ADMIN");
                repository.save(admin);
                
                User emp = new User();
                emp.setId("EMP001");
                emp.setName("John Doe");
                emp.setEmail("john.doe@example.com");
                emp.setPassword("password123");
                emp.setRole("EMPLOYEE");
                repository.save(emp);
                System.out.println("Mock Users Initialized in H2 SQL DB!");
            }
        };
    }
}
