package com.dayflow.employee_service.repository;

import com.dayflow.employee_service.model.DocumentFile;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface DocumentFileRepository extends MongoRepository<DocumentFile, String> {
    List<DocumentFile> findByEmployeeId(String employeeId);
}
