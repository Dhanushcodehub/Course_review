// pages/CourseDetail.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from "../context/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import app from "../firebase";
import 'bootstrap/dist/css/bootstrap.min.css';
import './CourseDetail.css';
import { FaStar } from "react-icons/fa";

const db = getFirestore(app);

function ReviewStars({ rating }) {
  return (
    <div className="flex gap-1">
      {[...Array(5)].map((_, i) => (
        <FaStar
          key={i}
          color={i < rating ? "#FFD700" : "#d1d5db"} // gold or gray
          size={20}
        />
      ))}
    </div>
  );
}
export default function CourseDetail() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        const courseRef = doc(db, "courses", courseId);
        const courseSnap = await getDoc(courseRef);
        
        if (courseSnap.exists()) {
          setCourse({ id: courseSnap.id, ...courseSnap.data() });
        } else {
          console.error("Course not found");
          navigate('/dashboard');
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching course:", error);
        setLoading(false);
        navigate('/dashboard');
      }
    };
    fetchCourse();
  }, [courseId, navigate]);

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

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <span key={index} className={`star-display ${index < Math.floor(rating) ? 'filled' : ''}`}>
        <FaStar />
      </span>
    ));
  };

  const calculateDistribution = (reviews, key) => {
    if (!reviews || reviews.length === 0) return {};
    
    const counts = reviews.reduce((acc, review) => {
      const value = review[key];
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {});

    const total = reviews.length;
    return Object.entries(counts).reduce((acc, [key, count]) => {
      acc[key] = Math.round((count / total) * 100);
      return acc;
    }, {});
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  const difficultyDist = calculateDistribution(course.reviews, 'difficulty');
  const workloadDist = calculateDistribution(course.reviews, 'workload');
  const styleDist = calculateDistribution(course.reviews, 'style');

  return (
    <div className="course-detail-wrapper">
      {/* Header */}
      <header className="header-detail">
        <div className="container py-4">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <div className="logo-box-detail">
                <svg width="28" height="28" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"/>
                </svg>
              </div>
              <div className="ms-3">
                <h1 className="logo-text-detail mb-0">Review Hive</h1>
                <p className="logo-subtitle-detail mb-0">Course Details</p>
              </div>
            </div>
            <div className="d-flex align-items-center gap-3">
              <button 
                className="btn-back-detail" 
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
                  className="user-menu-btn-detail"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  type="button"
                >
                  <div className="user-avatar-detail">
                    <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="user-email-detail">{user?.email ? user.email.split('@')[0] : 'Guest'}</span>
                </button>
                
                {showUserMenu && (
                  <div className="dropdown-menu-detail">
                    <div className="dropdown-header-detail">
                      <div className="dropdown-label-detail">Signed in as</div>
                      <div className="dropdown-email-detail">{user?.email ? user.email.split('@')[0] : 'Guest'}</div>
                    </div>
                    <div className="dropdown-divider-detail"></div>
                    <button type="button" className="dropdown-item-detail" onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Course Hero Section */}
      <section className="course-hero">
        <div className="container py-5">
          <div className="row">
            <div className="col-lg-8">
              <div className="course-badge text-capitalize">{course.stream}</div>
              <h1 className="course-title-hero">{course.name}</h1>
              <p className="course-code-hero">{course.code} • Taught by {course.professor}</p>
              
              <div className="rating-section">
                <div className="rating-display">
                  <span className="rating-number-large">{course.rating || 0}</span>
                  <div className="rating-stars-large">
                    {renderStars(course.rating || 0)}
                  </div>
                </div>
                <div className="review-count-display">
                  Based on <strong>{course.reviewCount || 0}</strong> student reviews
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container py-5">
        <div className="row g-4">
          {/* Left Column - Stats */}
          <div className="col-lg-4">
            <div className="stats-card">
              <h3 className="stats-title">Course Statistics</h3>
              
              {/* Difficulty Distribution */}
              <div className="stat-section">
                <h4 className="stat-label">Difficulty Level</h4>
                {Object.entries(difficultyDist).map(([level, percentage]) => (
                  <div key={level} className="stat-bar-container">
                    <div className="stat-bar-label">
                      <span>{level}</span>
                      <span>{percentage}%</span>
                    </div>
                    <div className="stat-bar-bg">
                      <div className="stat-bar-fill" style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Workload Distribution */}
              <div className="stat-section">
                <h4 className="stat-label">Workload</h4>
                {Object.entries(workloadDist).map(([level, percentage]) => (
                  <div key={level} className="stat-bar-container">
                    <div className="stat-bar-label">
                      <span>{level}</span>
                      <span>{percentage}%</span>
                    </div>
                    <div className="stat-bar-bg">
                      <div className="stat-bar-fill" style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Teaching Style Distribution */}
              <div className="stat-section">
                <h4 className="stat-label">Teaching Style</h4>
                {Object.entries(styleDist).map(([style, percentage]) => (
                  <div key={style} className="stat-bar-container">
                    <div className="stat-bar-label">
                      <span>{style}</span>
                      <span>{percentage}%</span>
                    </div>
                    <div className="stat-bar-bg">
                      <div className="stat-bar-fill" style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                className="btn-add-review-detail w-100 mt-4" 
                onClick={() => navigate('/review')}
              >
                Add Your Review
              </button>
            </div>
          </div>
          {/* Right Column - Course Info & Reviews */}
          <div className="col-lg-8">
            {/* Course Information Section */}
            <div className="course-info-section mb-4">
              <h3 className="section-title">Course Information</h3>
              
              <div className="info-grid">
                <div className="info-item">
                  <div className="info-label">Course Code</div>
                  <div className="info-value">{course.code}</div>
                </div>
                
                <div className="info-item">
                  <div className="info-label">Professor</div>
                  <div className="info-value">{course.professor}</div>
                </div>
                
                <div className="info-item">
                  <div className="info-label">Department</div>
                  <div className="info-value text-capitalize">{course.stream}</div>
                </div>
                
                <div className="info-item">
                  <div className="info-label">Overall Rating</div>
                  <div className="info-value">
                    <span className="rating-badge"><FaStar className='fastar'/> {course.rating || 0}/5</span>
                  </div>
                </div>
                
                <div className="info-item">
                  <div className="info-label">Total Reviews</div>
                  <div className="info-value">{course.reviewCount || 0} students</div>
                </div>
                
                <div className="info-item">
                  <div className="info-label">Most Common Difficulty</div>
                  <div className="info-value">
                    {Object.entries(difficultyDist).length > 0 
                      ? Object.entries(difficultyDist).sort((a, b) => b[1] - a[1])[0][0]
                      : 'N/A'}
                  </div>
                </div>
              </div>

              {/* Course Tags */}
              <div className="course-tags-info mt-4">
                <div className="tags-label">Course Characteristics:</div>
                <div className="tags-container">
                  <span className="info-tag">{course.tags?.difficulty || 'N/A'} Difficulty</span>
                  <span className="info-tag">{course.tags?.workload || 'N/A'} Workload</span>
                  <span className="info-tag">{course.tags?.style || 'N/A'} Style</span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="quick-stats mt-4">
                <div className="quick-stat-item">
                  <div className="quick-stat-icon">📊</div>
                  <div className="quick-stat-info">
                    <div className="quick-stat-label">Avg. Rating</div>
                    <div className="quick-stat-value">{course.rating || 0}/5.0</div>
                  </div>
                </div>
                
                <div className="quick-stat-item">
                  <div className="quick-stat-icon">👥</div>
                  <div className="quick-stat-info">
                    <div className="quick-stat-label">Student Reviews</div>
                    <div className="quick-stat-value">{course.reviewCount || 0}</div>
                  </div>
                </div>
                
                <div className="quick-stat-item">
                  <div className="quick-stat-icon">⭐</div>
                  <div className="quick-stat-info">
                    <div className="quick-stat-label">Recommend Rate</div>
                    <div className="quick-stat-value">
                      {course.reviews && course.reviews.length > 0
                        ? Math.round((course.reviews.filter(r => r.rating >= 4).length / course.reviews.length) * 100)
                        : 0}%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Student Reviews Section */}
            <div className="reviews-section">
              <h3 className="reviews-title">Student Reviews ({course.reviews?.length || 0})</h3>
              
              {!course.reviews || course.reviews.length === 0 ? (
                <div className="no-reviews">
                  <div className="no-reviews-icon">📝</div>
                  <h4>No reviews yet</h4>
                  <p>Be the first to review this course!</p>
                  <button className="btn-add-review-detail" onClick={() => navigate('/review')}>
                    Write a Review
                  </button>
                </div>
              ) : (
                <div className="reviews-list">
                  {course.reviews.map((review, index) => (
                    <div key={index} className="review-card-detail">
                      <div className="review-header-detail">
                        {/* {course.reviews.map((review, index) => (
  <div key={index} className="review-item border-b py-3">
    <ReviewStars rating={review.rating} />
    
  </div>
))} */}
<div className="review-rating">
                          <ReviewStars rating={review.rating} />
                        </div> 

                        <div className="review-tags">
                          <span className="review-tag">{review.difficulty}</span>
                          <span className="review-tag">{review.workload}</span>
                          <span className="review-tag">{review.style}</span>
                        </div>
                      </div>
                      {review.text && (
                        <p className="review-text">{review.text}</p>
                      )}
                      {review.timestamp && (
                        <div className="review-date">
                          {new Date(review.timestamp.seconds * 1000).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Reviews */}
          
        </div>
      </main>

      {showUserMenu && <div className="backdrop-detail" onClick={() => setShowUserMenu(false)} />}
    </div>
  );
}
