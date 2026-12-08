const AUTH_URL = import.meta.env.VITE_AUTH_URL || 'http://localhost:8081/api/auth';
const EMP_URL = import.meta.env.VITE_EMP_URL || 'http://localhost:8082/api';

// ============================================================
// AUTH SERVICE (MySQL - port 8081)
// ============================================================

export const loginUser = async (email, password) => {
  const res = await fetch(`${AUTH_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Invalid email or password');
  return { success: true, user: data.user, token: 'jwt-token' };
};

export const registerUser = async (userData) => {
  // Register in Auth Service (MySQL)
  const authRes = await fetch(`${AUTH_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: userData.id || `EMP${Date.now()}`,
      name: userData.name,
      email: userData.email,
      password: userData.password || 'password123',
      role: userData.role || 'EMPLOYEE'
    })
  });
  const authData = await authRes.json();
  if (!authRes.ok) throw new Error(authData.error || 'Registration failed');

  // Also create employee profile in Employee Service (MongoDB)
  const empRes = await fetch(`${EMP_URL}/employees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: authData.user.id,
      name: userData.name,
      email: userData.email,
      role: userData.role || 'EMPLOYEE',
      department: userData.department || '',
      jobTitle: userData.jobTitle || '',
      joiningDate: userData.joiningDate || new Date().toISOString().split('T')[0],
      status: userData.status || 'Active',
      phone: userData.phone || '',
      address: userData.address || '',
      manager: userData.manager || '',
      basicSalary: userData.basicSalary || 0,
      allowances: userData.allowances || 0,
      deductions: userData.deductions || 0,
      profilePic: userData.profilePic || ''
    })
  });
  const empData = await empRes.json();

  // Automatically create initial attendance record for today (Status: Present or In Progress)
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    await markAttendance({
      employeeId: empData.id,
      employeeName: empData.name,
      date: todayStr,
      checkIn: timeStr,
      checkOut: '--:--',
      workingHours: 'In Progress',
      status: 'Present'
    });
  } catch (attErr) {
    console.error('Failed to create initial attendance:', attErr);
  }

  return { success: true, user: empData };
};

// ============================================================
// EMPLOYEE SERVICE (MongoDB - port 8082)
// ============================================================

export const getEmployees = async () => {
  const res = await fetch(`${EMP_URL}/employees`);
  if (!res.ok) throw new Error('Failed to fetch employees');
  return await res.json();
};

export const getEmployeeProfile = async (id) => {
  const res = await fetch(`${EMP_URL}/employees/${id}`);
  if (!res.ok) return null;
  return await res.json();
};

export const updateEmployee = async (id, updatedData) => {
  // First get the current employee data
  const currentRes = await fetch(`${EMP_URL}/employees/${id}`);
  let currentData = {};
  if (currentRes.ok) {
    currentData = await currentRes.json();
  }

  const merged = { ...currentData, ...updatedData };

  let res;
  if (currentRes.ok) {
    res = await fetch(`${EMP_URL}/employees/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(merged)
    });
  } else {
    // Record does not exist yet (e.g. Admin account), create it via POST
    res = await fetch(`${EMP_URL}/employees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...merged, id })
    });
  }

  if (!res.ok) throw new Error('Failed to update employee');
  const updated = await res.json();

  // Check if payroll changed and send notification
  const oldNet = (currentData.basicSalary || 0) + (currentData.allowances || 0) - (currentData.deductions || 0);
  const newNet = (updated.basicSalary || 0) + (updated.allowances || 0) - (updated.deductions || 0);

  if (oldNet !== newNet && currentData.basicSalary !== undefined) {
    try {
      await addNotification(
        id,
        'Payroll Updated',
        `Your salary structure has been updated by HR. Your new net salary is ₹${newNet.toLocaleString()}.`,
        'success'
      );
    } catch (notifErr) {
      console.warn("Could not dispatch payroll notification:", notifErr);
    }
  }

  return { success: true, user: updated };
};

export const deleteEmployee = async (id) => {
  const res = await fetch(`${EMP_URL}/employees/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete employee');
  return { success: true };
};

// ============================================================
// LEAVE REQUESTS
// ============================================================

export const getLeaveRequests = async (employeeId = null) => {
  const url = employeeId
    ? `${EMP_URL}/leave?employeeId=${employeeId}`
    : `${EMP_URL}/leave`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch leave requests');
  return await res.json();
};

export const applyLeave = async (leaveData) => {
  const res = await fetch(`${EMP_URL}/leave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...leaveData, status: 'Pending' })
  });
  if (!res.ok) throw new Error('Failed to apply leave');
  return await res.json();
};

export const approveLeave = async (id, comment = '') => {
  const res = await fetch(`${EMP_URL}/leave/${id}/approve`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminComment: comment || '' })
  });
  if (!res.ok) throw new Error('Failed to approve leave');
  const leave = await res.json();

  // Send real notification into MySQL (dayflow_employees.notifications)
  if (leave.employeeId) {
    const desc = comment
      ? `Your request for ${leave.leaveType} (${leave.days} days) has been approved. Note: "${comment}"`
      : `Your request for ${leave.leaveType} (${leave.days} days) has been approved.`;

    await addNotification(
      leave.employeeId,
      'Leave Approved',
      desc,
      'success'
    );
  }
  return leave;
};

export const rejectLeave = async (id, reason = '') => {
  const res = await fetch(`${EMP_URL}/leave/${id}/reject`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminComment: reason || '' })
  });
  if (!res.ok) throw new Error('Failed to reject leave');
  const leave = await res.json();

  // Send real notification into MySQL (dayflow_employees.notifications)
  if (leave.employeeId) {
    const desc = reason
      ? `Your request for ${leave.leaveType} (${leave.days} days) was rejected. Reason: "${reason}"`
      : `Your request for ${leave.leaveType} (${leave.days} days) was rejected.`;

    await addNotification(
      leave.employeeId,
      'Leave Rejected',
      desc,
      'info'
    );
  }
  return leave;
};

// ============================================================
// ATTENDANCE
// ============================================================

export const getAttendance = async (employeeId = null) => {
  const url = employeeId
    ? `${EMP_URL}/attendance?employeeId=${employeeId}`
    : `${EMP_URL}/attendance`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch attendance');
  return await res.json();
};

export const markAttendance = async (attendanceData) => {
  const res = await fetch(`${EMP_URL}/attendance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(attendanceData)
  });
  if (!res.ok) throw new Error('Failed to mark attendance');
  return await res.json();
};

export const updateAttendance = async (id, updatedData) => {
  const res = await fetch(`${EMP_URL}/attendance/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedData)
  });
  if (!res.ok) throw new Error('Failed to update attendance');
  return await res.json();
};

export const deleteAttendance = async (id) => {
  const res = await fetch(`${EMP_URL}/attendance/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete attendance');
  return true;
};

// ============================================================
// NOTIFICATIONS
// ============================================================

export const getNotifications = async (userId) => {
  const res = await fetch(`${EMP_URL}/notifications?userId=${userId}`);
  if (!res.ok) throw new Error('Failed to fetch notifications');
  const notifications = await res.json();

  // Map read status for the current user (split comma-separated string)
  return notifications.map(n => {
    let isReadForUser = n.read || n.isRead || false;
    if (n.userId === 'ALL') {
      const readList = (n.readBy || '').split(',').map(s => s.trim());
      isReadForUser = readList.includes(userId);
    }
    return {
      ...n,
      read: isReadForUser,
      isRead: isReadForUser
    };
  });
};

export const markNotificationRead = async (id, userId) => {
  const res = await fetch(`${EMP_URL}/notifications/${id}/read?userId=${userId}`, {
    method: 'PUT'
  });
  if (!res.ok) throw new Error('Failed to mark notification as read');
  return await res.json();
};

export const markAllNotificationsRead = async (userId) => {
  const res = await fetch(`${EMP_URL}/notifications/mark-all-read?userId=${userId}`, {
    method: 'PUT'
  });
  if (!res.ok) throw new Error('Failed to mark all as read');
  return true;
};

export const deleteNotification = async (id) => {
  const res = await fetch(`${EMP_URL}/notifications/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete notification');
  return true;
};

export const addNotification = async (userId, title, description, type = 'info') => {
  const res = await fetch(`${EMP_URL}/notifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      title,
      description,
      time: 'Just now',
      read: false,
      type,
      readBy: ''
    })
  });
  if (!res.ok) throw new Error('Failed to add notification');
  return await res.json();
};
