// pages/Review.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getFirestore, collection, getDocs, updateDoc, doc, setDoc, arrayUnion } from "firebase/firestore";
import app from "../firebase";
import 'bootstrap/dist/css/bootstrap.min.css';
import './Review.css';

const db = getFirestore(app);

export default function Review() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    courseId: '',
    rating: 0,
    difficulty: '',
    workload: '',
    style: '',
    text: ''
  });

  // Fetch courses from Firestore
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const coursesCol = collection(db, "courses");
        const coursesSnapshot = await getDocs(coursesCol);
        const coursesList = coursesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setCourses(coursesList);
        if (coursesList.length > 0) {
          setSelectedCourse(coursesList[0]);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching courses:", error);
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleLogout = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      setShowUserMenu(false);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      alert("Failed to logout: " + error.message);
    }
  };

  const handleStarClick = (rating) => {
    setFormData({ ...formData, rating });
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setFormData({ ...formData, courseId: course.id });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { courseId, rating, difficulty, workload, style, text } = formData;

    if (!selectedCourse || !rating || !difficulty || !workload || !style) {
      alert('Please fill in all required fields and select a course.');
      return;
    }

    try {
      const courseRef = doc(db, "courses", selectedCourse.id);
      const newReview = { rating, difficulty, workload, style, text, timestamp: new Date() };
      
      await updateDoc(courseRef, {
        reviews: arrayUnion(newReview)
      });

      const newReviewCount = (selectedCourse.reviews?.length || 0) + 1;
      const totalRating = ((selectedCourse.rating || 0) * (selectedCourse.reviews?.length || 0)) + rating;
      const newRating = totalRating / newReviewCount;

      await updateDoc(courseRef, {
        rating: Math.round(newRating * 10) / 10,
        reviewCount: newReviewCount
      });

      showSuccessMessage('Review submitted successfully!');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);

    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Failed to submit review: " + error.message);
    }
  };

  const showSuccessMessage = (message) => {
    const toast = document.createElement('div');
    toast.className = 'success-toast-bw';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('show');
    }, 100);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <span
        key={index}
        className={`star-bw ${index < rating ? 'active' : ''}`}
        onClick={() => handleStarClick(index + 1)}
      >
        ★
      </span>
    ));
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.code?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = departmentFilter === 'all' || course.stream === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  // Group courses by stream
  const groupedCourses = filteredCourses.reduce((acc, course) => {
    const stream = course.stream || 'other';
    if (!acc[stream]) acc[stream] = [];
    acc[stream].push(course);
    return acc;
  }, {});

  return (
    <div className="review-wrapper-bw">
      {/* Header */}
      <header className="header-bw">
        <div className="container py-4">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <div className="logo-box-bw">
                <svg width="28" height="28" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"/>
                </svg>
              </div>
              <div className="ms-3">
                <h1 className="logo-text-bw mb-0">Review Hive</h1>
                <p className="logo-subtitle-bw mb-0">Submit Your Review</p>
              </div>
            </div>
            <div className="d-flex align-items-center gap-3">
              <button 
                className="btn-secondary-bw" 
                onClick={() => navigate('/dashboard')}
                type="button"
              >
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="me-2">
                  <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"/>
                </svg>
                Back to Dashboard
              </button>

              <div className="position-relative">
                <button
                  className="user-menu-btn-bw"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  type="button"
                >
                  <div className="user-avatar-bw">
                    <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="user-email-bw">{user?.email ? user.email.split('@')[0] : 'Guest'}</span>
                </button>
                
                {showUserMenu && (
                  <div className="dropdown-menu-bw">
                    <div className="dropdown-header-bw">
                      <div className="dropdown-label-bw">Signed in as</div>
                      <div className="dropdown-email-bw">{user?.email ? user.email.split('@')[0] : 'Guest'}</div>
                    </div>
                    <div className="dropdown-divider-bw"></div>
                    <button type="button" className="dropdown-item-bw" onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-5">
        <div className="row g-4">
          {/* Left Column - Course Selection */}
          <div className="col-lg-4">
            <div className="course-selection-card-bw">
              <h3 className="selection-title-bw">Select Course</h3>
              
              {/* Search and Filter */}
              <div className="mb-4">
                <input
                  type="text"
                  className="input-bw mb-3"
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select 
                  className="input-bw"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  <option value="all">All Departments</option>
                  <option value="engineering">Engineering</option>
                  <option value="medical">Medical</option>
                  <option value="management">Management</option>
                  <option value="law">Law</option>
                </select>
              </div>

              {/* Course List */}
              <div className="course-list-bw">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : Object.keys(groupedCourses).length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    No courses found
                  </div>
                ) : (
                  Object.entries(groupedCourses).map(([stream, streamCourses]) => (
                    <div key={stream} className="mb-4">
                      <h6 className="stream-header-bw text-capitalize">{stream}</h6>
                      {streamCourses.map(course => (
                        <button
                          key={course.id}
                          className={`course-item-bw ${selectedCourse?.id === course.id ? 'active' : ''}`}
                          onClick={() => handleCourseSelect(course)}
                          type="button"
                        >
                          <div className="course-item-info">
                            <div className="course-item-name">{course.name}</div>
                            <div className="course-item-code">{course.code} • {course.professor}</div>
                          </div>
                          <div className="course-item-rating">
                            ★ {course.rating || 0}
                          </div>
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Review Form */}
          <div className="col-lg-8">
            <div className="review-form-card-bw">
              {selectedCourse ? (
                <>
                  <div className="selected-course-header-bw">
                    <h2 className="course-title-bw">{selectedCourse.name}</h2>
                    <p className="course-meta-bw">
                      {selectedCourse.code} • {selectedCourse.professor}
                    </p>
                    <div className="course-stats-bw">
                      <span>★ {selectedCourse.rating || 0}/5</span>
                      <span>•</span>
                      <span>{selectedCourse.reviewCount || 0} reviews</span>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="review-form-bw">
                    <div className="mb-4">
                      <label className="form-label-bw">Overall Rating *</label>
                      <div className="star-rating-bw">
                        {renderStars(formData.rating)}
                      </div>
                    </div>

                    <div className="row g-3 mb-4">
                      <div className="col-md-4">
                        <label className="form-label-bw">Difficulty *</label>
                        <select 
                          className="input-bw" 
                          value={formData.difficulty} 
                          onChange={(e) => setFormData({...formData, difficulty: e.target.value})} 
                          required
                        >
                          <option value="">Select</option>
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label-bw">Workload *</label>
                        <select 
                          className="input-bw" 
                          value={formData.workload} 
                          onChange={(e) => setFormData({...formData, workload: e.target.value})} 
                          required
                        >
                          <option value="">Select</option>
                          <option value="Light">Light</option>
                          <option value="Moderate">Moderate</option>
                          <option value="Heavy">Heavy</option>
                        </select>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label-bw">Teaching Style *</label>
                        <select 
                          className="input-bw" 
                          value={formData.style} 
                          onChange={(e) => setFormData({...formData, style: e.target.value})} 
                          required
                        >
                          <option value="">Select</option>
                          <option value="Lecture">Lecture</option>
                          <option value="Discussion">Discussion</option>
                          <option value="Project-Based">Project-Based</option>
                          <option value="Interactive">Interactive</option>
                        </select>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="form-label-bw">Your Review (Optional)</label>
                      <textarea 
                        className="textarea-bw" 
                        rows="6" 
                        value={formData.text} 
                        onChange={(e) => setFormData({...formData, text: e.target.value})} 
                        placeholder="Share your experience with this course..."
                      ></textarea>
                    </div>

                    <div className="form-footer-bw">
                      <button type="button" className="btn-cancel-bw" onClick={() => navigate('/dashboard')}>
                        Cancel
                      </button>
                      <button type="submit" className="btn-submit-bw">
                        Submit Review
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="text-center py-5">
                  <h4 className="text-muted">Select a course to begin your review</h4>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {showUserMenu && <div className="backdrop-bw" onClick={() => setShowUserMenu(false)} />}
    </div>
  );
}
