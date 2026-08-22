package com.dayflow.employee_service.controller;

import com.dayflow.employee_service.model.Attendance;
import com.dayflow.employee_service.repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "*")
public class AttendanceController {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @GetMapping
    public List<Attendance> getAttendance(@RequestParam(required = false) String employeeId) {
        if (employeeId != null && !employeeId.isEmpty()) {
            return attendanceRepository.findByEmployeeId(employeeId);
        }
        return attendanceRepository.findAll();
    }

    @PostMapping
    public Attendance markAttendance(@RequestBody Attendance attendance) {
        return attendanceRepository.save(attendance);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Attendance> updateAttendance(@PathVariable Long id, @RequestBody Attendance updated) {
        return attendanceRepository.findById(id)
                .map(existing -> {
                    if (updated.getCheckIn() != null) existing.setCheckIn(updated.getCheckIn());
                    if (updated.getCheckOut() != null) existing.setCheckOut(updated.getCheckOut());
                    if (updated.getWorkingHours() != null) existing.setWorkingHours(updated.getWorkingHours());
                    if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
                    return ResponseEntity.ok(attendanceRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAttendance(@PathVariable Long id) {
        return attendanceRepository.findById(id)
                .map(existing -> {
                    attendanceRepository.delete(existing);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
