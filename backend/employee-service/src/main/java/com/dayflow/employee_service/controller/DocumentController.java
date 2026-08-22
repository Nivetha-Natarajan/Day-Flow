package com.dayflow.employee_service.controller;

import com.dayflow.employee_service.model.DocumentFile;
import com.dayflow.employee_service.repository.DocumentFileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "*")
public class DocumentController {

    @Autowired
    private DocumentFileRepository documentFileRepository;

    @GetMapping("/employee/{employeeId}")
    public List<DocumentFile> getEmployeeDocuments(@PathVariable String employeeId) {
        return documentFileRepository.findByEmployeeId(employeeId);
    }

    @PostMapping
    public DocumentFile uploadDocument(@RequestBody DocumentFile documentFile) {
        return documentFileRepository.save(documentFile);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDocument(@PathVariable String id) {
        return documentFileRepository.findById(id)
                .map(doc -> {
                    documentFileRepository.delete(doc);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
