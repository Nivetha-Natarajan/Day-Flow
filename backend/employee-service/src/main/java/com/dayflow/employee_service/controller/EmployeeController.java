package com.dayflow.employee_service.controller;

import com.dayflow.employee_service.model.Employee;
import com.dayflow.employee_service.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "*")
public class EmployeeController {

    @Autowired
    private EmployeeRepository employeeRepository;

    @GetMapping
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable String id) {
        return employeeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Employee createEmployee(@RequestBody Employee employee) {
        return employeeRepository.save(employee);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(@PathVariable String id, @RequestBody Employee employeeDetails) {
        return employeeRepository.findById(id)
                .map(employee -> {
                    if (employeeDetails.getName() != null) employee.setName(employeeDetails.getName());
                    if (employeeDetails.getEmail() != null) employee.setEmail(employeeDetails.getEmail());
                    if (employeeDetails.getRole() != null) employee.setRole(employeeDetails.getRole());
                    if (employeeDetails.getDepartment() != null) employee.setDepartment(employeeDetails.getDepartment());
                    if (employeeDetails.getJobTitle() != null) employee.setJobTitle(employeeDetails.getJobTitle());
                    if (employeeDetails.getPhone() != null) employee.setPhone(employeeDetails.getPhone());
                    if (employeeDetails.getAddress() != null) employee.setAddress(employeeDetails.getAddress());
                    if (employeeDetails.getManager() != null) employee.setManager(employeeDetails.getManager());
                    if (employeeDetails.getJoiningDate() != null) employee.setJoiningDate(employeeDetails.getJoiningDate());
                    if (employeeDetails.getStatus() != null) employee.setStatus(employeeDetails.getStatus());
                    if (employeeDetails.getBasicSalary() > 0) employee.setBasicSalary(employeeDetails.getBasicSalary());
                    if (employeeDetails.getAllowances() >= 0) employee.setAllowances(employeeDetails.getAllowances());
                    if (employeeDetails.getDeductions() >= 0) employee.setDeductions(employeeDetails.getDeductions());
                    if (employeeDetails.getProfilePic() != null) employee.setProfilePic(employeeDetails.getProfilePic());
                    return ResponseEntity.ok(employeeRepository.save(employee));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEmployee(@PathVariable String id) {
        return employeeRepository.findById(id)
                .map(employee -> {
                    employeeRepository.delete(employee);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
