// Dashboard.jsx - CLEANED VERSION
import React, { useState, useEffect } from 'react';
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import './Dashboard.css';
import { IoSettingsOutline } from "react-icons/io5";
import { VscGraph } from "react-icons/vsc";
import { CiMedicalCross } from "react-icons/ci";
import { GoLaw } from "react-icons/go";
import { FaStar } from "react-icons/fa";

import { getFirestore, collection, getDocs } from "firebase/firestore";
import app from "../firebase";

const db = getFirestore(app);

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [selectedStream, setSelectedStream] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [styleFilter, setStyleFilter] = useState('');
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [loading, setLoading] = useState(true);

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
        setLoading(false);
      } catch (error) {
        console.error("Error fetching courses:", error);
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [selectedStream, searchTerm, difficultyFilter, styleFilter, courses]);

  const handleLogout = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      console.log("Logging out...");
      setShowUserMenu(false);
      await logout();
      console.log("Logout successful, navigating to login...");
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      alert("Failed to logout: " + error.message);
    }
  };

  const filterCourses = () => {
    let filtered = courses || [];

    if (selectedStream) {
      filtered = filtered.filter(c => c.stream === selectedStream);
    }
    if (searchTerm) {
      filtered = filtered.filter(c =>
        (c.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (c.code?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (c.professor?.toLowerCase() || '').includes(searchTerm.toLowerCase())
      );
    }
    if (difficultyFilter) {
      filtered = filtered.filter(c => c.tags?.difficulty === difficultyFilter);
    }
    if (styleFilter) {
      filtered = filtered.filter(c => c.tags?.style === styleFilter);
    }

    setFilteredCourses(filtered);
  };

  const handleStreamSelect = (stream) => {
    setSelectedStream(selectedStream === stream ? '' : stream);
  };

  return (
    <div className="dashboard-wrapper">
      {/* Header */}
      <header className="header-custom">
        <div className="container py-4">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <div className="logo-box">
                <svg width="28" height="28" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"/>
                </svg>
              </div>
              <div className="ms-3">
                <h1 className="logo-text mb-0">Review Hive</h1>
                <p className="logo-subtitle mb-0">Student Reviews Platform</p>
              </div>
            </div>
            <div className="d-flex align-items-center gap-3">
              <div className="position-relative">
                <button
                  className="user-menu-btn"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  type="button"
                >
                  <div className="user-avatar">
                    <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="user-email">{user?.email ? user.email.split('@')[0] : 'Guest'}</span>
                  <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16" className="ms-2">
                    <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"/>
                  </svg>
                </button>
                
                {showUserMenu && (
                  <div className="dropdown-menu-custom">
                    <div className="dropdown-header">
                      <div className="dropdown-label">Signed in as</div>
                      <div className="dropdown-email">{user?.email ? user.email.split('@')[0] : 'Guest'}</div>
                    </div>
                    <div className="dropdown-divider"></div>
                    <button 
                      type="button"
                      className="dropdown-item-custom" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowUserMenu(false);
                      }}
                    >
                      <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="me-2">
                        <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z"/>
                      </svg>
                      Profile
                    </button>
                    <button 
                      type="button"
                      className="dropdown-item-custom" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowUserMenu(false);
                      }}
                    >
                      <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="me-2">
                        <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z"/>
                        <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319z"/>
                      </svg>
                      Settings
                    </button>
                    <div className="dropdown-divider"></div>
                    <button 
                      type="button"
                      className="dropdown-item-custom logout-btn" 
                      onClick={handleLogout}
                    >
                      <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="me-2">
                        <path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0v2z"/>
                        <path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z"/>
                      </svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
              
              {/* THIS IS THE FIX - Navigate to /review instead of opening modal */}
              <button className="btn-primary-custom" onClick={() => navigate('/review')} type="button">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="me-2">
                  <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                </svg>
                Add Review
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-5">
        <div className="search-card">
          <h2 className="search-title">Find Your Perfect Course</h2>

          <div className="mb-4">
            <label className="input-label">Select Your Stream</label>
            <div className="row g-3">
              {[
                { name: 'Engineering', icon: <IoSettingsOutline size={32} />, value: 'engineering' },
                { name: 'Medical', icon: <CiMedicalCross size={32} />, value: 'medical' },
                { name: 'Management', icon: <VscGraph size={32} />, value: 'management' },
                { name: 'Law', icon: <GoLaw size={32} />, value: 'law' }
              ].map(stream => (
                <div className="col-6 col-md-3" key={stream.value}>
                  <button
                    type="button"
                    className={`stream-btn ${selectedStream === stream.value ? 'active' : ''}`}
                    onClick={() => handleStreamSelect(stream.value)}
                  >
                    <div className="stream-icon">{stream.icon}</div>
                    <div className="stream-name">{stream.name}</div>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-4">
              <label className="input-label">Search Courses</label>
              <input
                type="text"
                className="input-custom"
                placeholder="Course name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="input-label">Difficulty</label>
              <select className="input-custom" value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)}>
                <option value="">All Levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="input-label">Teaching Style</label>
              <select className="input-custom" value={styleFilter} onChange={(e) => setStyleFilter(e.target.value)}>
                <option value="">All Styles</option>
                <option value="Lecture">Lecture</option>
                <option value="Discussion">Discussion</option>
                <option value="Project-Based">Project-Based</option>
                <option value="Interactive">Interactive</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3 className="empty-title">No courses found</h3>
            <p className="empty-text">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="row g-4">
            {filteredCourses.map(course => (
              <div className="col-md-6 col-lg-4" key={course.id}>
                <div className="course-card">
                  <div className="course-header">
                    <div className="course-info">
                      <h3 className="course-name">{course.name}</h3>
                      <p className="course-meta">{course.code} • {course.professor}</p>
                    </div>
                    <div className="course-rating">
                      <div className="rating-value">
                        <span className="star-icon"><FaStar /></span>
                        <span className="rating-number">{course.rating || 0}</span>
                      </div>
                      <p className="review-count">{course.reviewCount || 0} reviews</p>
                    </div>
                  </div>

                  <div className="course-tags">
                    <span className="tag">{course.tags?.difficulty || 'N/A'}</span>
                    <span className="tag">{course.tags?.workload || 'N/A'}</span>
                    <span className="tag">{course.tags?.style || 'N/A'}</span>
                  </div>

                  <div className="course-footer">
                    <span className="course-stream">{course.stream}</span>
                    <button 
  type="button" 
  className="btn-link-custom"
  onClick={() => navigate(`/course/${course.id}`)}
>
  View Details →
</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showUserMenu && <div className="backdrop" onClick={() => setShowUserMenu(false)} />}
    </div>
  );
}
