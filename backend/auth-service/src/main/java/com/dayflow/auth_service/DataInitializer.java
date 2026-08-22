package com.dayflow.auth_service;

import com.dayflow.auth_service.model.User;
import com.dayflow.auth_service.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner initDatabase(UserRepository repository) {
        return args -> {
            List<User> users = List.of(
                new User("ADM002", "Nivetha Natarajan", "717824i144@kce.ac.in", "NBnive@2711", "ADMIN"),
                new User("ADM003", "Nivetha N", "nivethanatarajan2711@gmail.com", "NBnive@2711", "ADMIN"),
                new User("EMP001", "John Doe", "john.doe@example.com", "password123", "EMPLOYEE"),
                new User("EMP178738825651", "Sherin", "sherin155@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP1787390024198", "Mohan", "mohan110@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739145623", "Arun", "arun123@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739287451", "Priya", "priya124@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739368912", "Kavin", "kavin125@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739452781", "Divya", "divya126@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739534216", "Rahul", "rahul127@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739618453", "Harish", "harish128@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739704821", "Nithya", "nithya129@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739856214", "Sanjay", "sanjay130@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178739941582", "Anjali", "anjali131@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740025613", "Vishal", "vishal132@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740118492", "Keerthi", "keerthi133@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740263751", "Naveen", "naveen134@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740347826", "Sneha", "sneha135@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740452913", "Ashwin", "ashwin136@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740538421", "Meena", "meena137@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740621735", "Ajay", "ajay138@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740714268", "Kavya", "kavya139@kce.ac.in", "password123", "EMPLOYEE"),
                new User("EMP178740825391", "Dinesh", "dinesh140@kce.ac.in", "password123", "EMPLOYEE")
            );

            for (User u : users) {
                if (repository.findByEmail(u.getEmail()).isEmpty()) {
                    repository.save(u);
                }
            }
            System.out.println("All Auth Users synced into MySQL (dayflow_auth)!");
        };
    }
}
