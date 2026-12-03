import React, { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, MapPin, Briefcase, DollarSign, FileText, Edit2, Save, X, Camera, File } from 'lucide-react';
import { updateEmployee, getEmployeeProfile } from '../services/api';

const Profile = () => {
  const { user, role, login } = useAuth();
  
  const [profileData, setProfileData] = useState({
    id: user?.id || 'EMP001',
    name: user?.name || 'John Doe',
    email: user?.email || 'john.doe@example.com',
    phone: user?.phone || '+1 234 567 8900',
    address: user?.address || '123 Tech St, Silicon Valley, CA',
    department: user?.department || 'IT',
    jobTitle: user?.jobTitle || 'Software Engineer',
    joiningDate: user?.joiningDate || '2023-01-15',
    manager: user?.manager || 'Sarah Connor',
    basicSalary: user?.basicSalary || 60000,
    allowances: user?.allowances || 15000,
    deductions: user?.deductions || 5000,
    profilePic: user?.profilePic || null
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(profileData);
  const [docModal, setDocModal] = useState({ isOpen: false, title: '' });
  
  const fileInputRef = useRef(null);

  const isAdmin = role === 'ADMIN';

  // Fetch the latest profile data directly from MySQL (dayflow_employees)
  useEffect(() => {
    if (user?.id) {
      getEmployeeProfile(user.id).then(emp => {
        if (emp) {
          setProfileData(emp);
          setEditForm(emp);
        } else {
          setProfileData(user);
          setEditForm(user);
        }
      }).catch(() => {
        setProfileData(user);
        setEditForm(user);
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      const response = await updateEmployee(profileData.id, editForm);
      if (response && response.user) {
        setProfileData(response.user);
        setEditForm(response.user);
        setIsEditing(false);
        // Update user in AuthContext so header & app state reflect changes
        login(response.user);
        alert("Profile updated successfully!");
      }
    } catch (error) {
      alert("Failed to update profile: " + error.message);
    }
  };

  const handleCancel = () => {
    setEditForm(profileData);
    setIsEditing(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm({ ...editForm, profilePic: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <Header title="My Profile" subtitle="Manage your personal and job information" />
      
      <div className="p-8 max-w-5xl mx-auto w-full space-y-6 pb-20">
        
        {/* Top Header Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-3xl font-bold overflow-hidden border border-gray-200">
                {(isEditing ? editForm.profilePic : profileData.profilePic) ? (
                  <img src={isEditing ? editForm.profilePic : profileData.profilePic} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  profileData.name.charAt(0)
                )}
              </div>
              {isEditing && (
                <>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex flex-col items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Camera className="w-6 h-6 text-white mb-1" />
                    <span className="text-[10px] text-white font-medium">Upload</span>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{profileData.name}</h2>
              <p className="text-gray-500 font-medium">{profileData.jobTitle} • {profileData.department}</p>
              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center mt-1 sm:mt-0"><Mail className="w-4 h-4 mr-1"/> {profileData.email}</span>
                <span className="flex items-center mt-1 sm:mt-0"><MapPin className="w-4 h-4 mr-1"/> {profileData.address}</span>
              </div>
            </div>
          </div>
          <div>
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors">
                <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
              </button>
            ) : (
              <div className="flex space-x-2">
                <button onClick={handleCancel} className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors">
                  <X className="w-4 h-4 mr-2" /> Cancel
                </button>
                <button onClick={handleSave} className="flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors shadow-sm">
                  <Save className="w-4 h-4 mr-2" /> Save Changes
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Personal Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:col-span-2">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-primary-500" /> Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Employee ID</label>
                {isEditing && isAdmin ? (
                  <input type="text" value={editForm.id} onChange={(e) => setEditForm({...editForm, id: e.target.value})} className="w-full p-2 border rounded-md" />
                ) : (
                  <p className="font-medium text-gray-900">{profileData.id}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                {isEditing && isAdmin ? (
                  <input type="text" value={editForm.name} onChange={(e) => setEditForm({...editForm, name: e.target.value})} className="w-full p-2 border rounded-md" />
                ) : (
                  <p className="font-medium text-gray-900">{profileData.name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                {isEditing && isAdmin ? (
                  <input type="email" value={editForm.email} onChange={(e) => setEditForm({...editForm, email: e.target.value})} className="w-full p-2 border rounded-md" />
                ) : (
                  <p className="font-medium text-gray-900">{profileData.email}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                {isEditing ? (
                  <input type="text" value={editForm.phone} onChange={(e) => setEditForm({...editForm, phone: e.target.value})} className="w-full p-2 border rounded-md focus:ring-primary-500 focus:border-primary-500" />
                ) : (
                  <p className="font-medium text-gray-900">{profileData.phone}</p>
                )}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
                {isEditing ? (
                  <input type="text" value={editForm.address} onChange={(e) => setEditForm({...editForm, address: e.target.value})} className="w-full p-2 border rounded-md focus:ring-primary-500 focus:border-primary-500" />
                ) : (
                  <p className="font-medium text-gray-900">{profileData.address}</p>
                )}
              </div>
            </div>
          </div>

          {/* Job Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Briefcase className="w-5 h-5 mr-2 text-primary-500" /> Job Details
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Department</label>
                {isEditing && isAdmin ? (
                  <input type="text" value={editForm.department} onChange={(e) => setEditForm({...editForm, department: e.target.value})} className="w-full p-2 border rounded-md" />
                ) : (
                  <p className="font-medium text-gray-900">{profileData.department}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Joining Date</label>
                {isEditing && isAdmin ? (
                  <input type="date" value={editForm.joiningDate} onChange={(e) => setEditForm({...editForm, joiningDate: e.target.value})} className="w-full p-2 border rounded-md" />
                ) : (
                  <p className="font-medium text-gray-900">{profileData.joiningDate}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Manager</label>
                {isEditing && isAdmin ? (
                  <input type="text" value={editForm.manager} onChange={(e) => setEditForm({...editForm, manager: e.target.value})} className="w-full p-2 border rounded-md" />
                ) : (
                  <p className="font-medium text-gray-900">{profileData.manager}</p>
                )}
              </div>
            </div>
          </div>

          {/* Salary Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:col-span-2">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <DollarSign className="w-5 h-5 mr-2 text-primary-500" /> Salary Structure
            </h3>
            <div className="bg-gray-50 dark:bg-gray-700/40 rounded-lg p-4">
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300">Basic Salary</span>
                {isEditing && isAdmin ? (
                  <input type="number" value={editForm.basicSalary || 0} onChange={(e) => setEditForm({...editForm, basicSalary: Number(e.target.value)})} className="w-32 p-1 border rounded text-right" />
                ) : (
                  <span className="font-medium text-gray-900 dark:text-white">₹{(profileData?.basicSalary || 0).toLocaleString()}</span>
                )}
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300">Allowances</span>
                {isEditing && isAdmin ? (
                  <input type="number" value={editForm.allowances || 0} onChange={(e) => setEditForm({...editForm, allowances: Number(e.target.value)})} className="w-32 p-1 border rounded text-right" />
                ) : (
                  <span className="font-medium text-green-600 dark:text-green-400">+ ₹{(profileData?.allowances || 0).toLocaleString()}</span>
                )}
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300">Deductions</span>
                {isEditing && isAdmin ? (
                  <input type="number" value={editForm.deductions || 0} onChange={(e) => setEditForm({...editForm, deductions: Number(e.target.value)})} className="w-32 p-1 border rounded text-right" />
                ) : (
                  <span className="font-medium text-red-600 dark:text-red-400">- ₹{(profileData?.deductions || 0).toLocaleString()}</span>
                )}
              </div>
              <div className="flex justify-between py-2 font-bold text-lg pt-4">
                <span className="text-gray-800 dark:text-gray-200">Net Salary</span>
                <span className="text-primary-600 dark:text-primary-400">₹{((profileData?.basicSalary || 0) + (profileData?.allowances || 0) - (profileData?.deductions || 0)).toLocaleString()}</span>
              </div>
            </div>
            {isEditing && isAdmin && (
              <p className="text-sm text-blue-600 mt-4">
                You are editing as Admin. You have access to modify salary information.
              </p>
            )}
          </div>

          {/* Documents */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-primary-500" /> Documents
            </h3>
            <div className="space-y-3">
              {['Employment Contract', 'ID Proof', 'Offer Letter', 'Salary Slip'].map((doc, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                  <span className="text-sm font-medium text-gray-700">{doc}</span>
                  <div className="flex space-x-2 text-xs">
                    <button onClick={() => setDocModal({ isOpen: true, title: doc })} className="text-primary-600 font-medium hover:underline flex items-center">
                      <File className="w-3.5 h-3.5 mr-1" /> View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Document View Modal */}
      {docModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-primary-600" />
                {docModal.title} - {profileData.name}
              </h3>
              <button 
                onClick={() => setDocModal({ isOpen: false, title: '' })}
                className="p-1 hover:bg-gray-200 rounded text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 bg-gray-100 flex-1 overflow-y-auto flex items-center justify-center min-h-[400px]">
              {/* Mock PDF Viewer */}
              <div className="bg-white shadow-md p-10 w-full max-w-lg aspect-[1/1.4] relative flex flex-col">
                <div className="border-b-2 border-gray-800 pb-4 mb-6">
                  <h1 className="text-2xl font-serif text-center font-bold tracking-widest text-gray-800">DAYFLOW HRMS</h1>
                </div>
                <h2 className="text-xl font-bold text-center mb-8 uppercase text-gray-700">{docModal.title}</h2>
                <div className="space-y-4 text-gray-600 font-serif leading-relaxed">
                  <p>This is a strictly confidential document intended solely for the use of the individual named below.</p>
                  <p className="font-bold text-gray-900 mt-4">Employee: {profileData.name} ({profileData.id})</p>
                  <p className="font-bold text-gray-900">Department: {profileData.department}</p>
                  <div className="h-px bg-gray-200 my-6"></div>
                  <p>The contents of this document are securely stored and verified by the HR administration system.</p>
                  <p className="mt-8 pt-8 border-t border-dashed border-gray-300 text-sm italic">
                    Digitally signed on {new Date().toLocaleDateString()}
                  </p>
                </div>
                <div className="absolute bottom-10 right-10 w-24 h-24 border-4 border-red-500 rounded-full flex items-center justify-center opacity-20 transform -rotate-12">
                  <span className="font-bold text-red-500 uppercase tracking-widest text-sm">Verified</span>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 bg-white flex justify-end">
              <button 
                onClick={() => setDocModal({ isOpen: false, title: '' })}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium transition-colors"
              >
                Close Document
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Profile;
