package com.dayflow.employeeservice.repository;

import com.dayflow.employeeservice.model.Employee;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface EmployeeRepository extends MongoRepository<Employee, String> {
    Employee findByEmail(String email);
}
