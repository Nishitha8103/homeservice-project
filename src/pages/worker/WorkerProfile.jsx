import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import './Worker.css';

/* ---------- Upload helper ---------- */
const uploadFile = async (file, path) => {
  const { error } = await supabase.storage
    .from('HomeServiceBucket')
    .upload(path, file, { upsert: true });

  if (error) throw error;

  const { data } = supabase.storage
    .from('HomeServiceBucket')
    .getPublicUrl(path);

  return data.publicUrl;
};

const WorkerProfile = () => {
  const { user } = useAuth();

  const [profileData, setProfileData] = useState({
    full_name: '',
    profession: '',
    services: '',
    contact: '',
    age: '',
    availability_start: '09:00',
    availability_end: '17:00',
    same_day_price: '',
    pre_day_price: '',
    profile_image: null,
    profession_certificate: null,
    completed_service_images: [],
  });

  const [existingData, setExistingData] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ---------- Load existing data ---------- */
  useEffect(() => {
    const loadExistingData = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('worker_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (data && !error) {
          setExistingData(data);
          setProfileData({
            full_name: data.full_name || '',
            profession: data.profession || '',
            services: data.services || '',
            contact: data.contact || '',
            age: data.age || '',
            availability_start: data.availability_start || '09:00',
            availability_end: data.availability_end || '17:00',
            same_day_price: data.same_day_price || '',
            pre_day_price: data.pre_day_price || '',
            profile_image: null,
            profession_certificate: null,
            completed_service_images: [],
          });
        }
      } catch (err) {
        console.error('Error loading existing data:', err);
      }
    };

    loadExistingData();
  }, [user]);

  /* ---------- Input ---------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;

    if (name === 'age' || name === 'same_day_price' || name === 'pre_day_price') {
      // Allow only numbers
      finalValue = value.replace(/\D/g, '');
    }

    setProfileData({ ...profileData, [name]: finalValue });
  };

  /* ---------- Single file ---------- */
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setProfileData({ ...profileData, [name]: files[0] });
    }
  };

  /* ---------- Multiple images ---------- */
  const handleMultipleImagesChange = (e) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setProfileData({
        ...profileData,
        completed_service_images: [...profileData.completed_service_images, ...newFiles],
      });
    }
  };

  /* ---------- Remove Image Helper ---------- */
  const handleRemoveImage = (type, index = null) => {
    if (type === 'profile_image') {
      setProfileData({ ...profileData, profile_image: null });
      if (existingData) setExistingData({ ...existingData, profile_image: null });
    } else if (type === 'profession_certificate') {
      setProfileData({ ...profileData, profession_certificate: null });
      if (existingData) setExistingData({ ...existingData, profession_certificate: null });
    } else if (type === 'completed_new') {
      const updated = [...profileData.completed_service_images];
      updated.splice(index, 1);
      setProfileData({ ...profileData, completed_service_images: updated });
    } else if (type === 'completed_existing') {
      const updated = [...(existingData?.completed_service_images || [])];
      updated.splice(index, 1);
      setExistingData({ ...existingData, completed_service_images: updated });
    }
  };

  /* ---------- Submit ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let profileImageUrl = existingData?.profile_image || null;
      let certificateUrl = existingData?.profession_certificate || null;

      // Start with existing URLs (that weren't removed)
      let completedImagesUrls = [...(existingData?.completed_service_images || [])];

      console.log('Starting profile update...');

      /* ---- Upload profile image ---- */
      if (profileData.profile_image) {
        console.log('Uploading profile image...');
        const fileExt = profileData.profile_image.name.split('.').pop();
        profileImageUrl = await uploadFile(
          profileData.profile_image,
          `profiles/${user.id}/profile_${Date.now()}.${fileExt}`
        );
        console.log('Profile image uploaded:', profileImageUrl);
      }

      /* ---- Upload certificate ---- */
      if (profileData.profession_certificate) {
        console.log('Uploading certificate...');
        const fileExt = profileData.profession_certificate.name.split('.').pop();
        certificateUrl = await uploadFile(
          profileData.profession_certificate,
          `certificates/${user.id}/certificate_${Date.now()}.${fileExt}`
        );
        console.log('Certificate uploaded:', certificateUrl);
      }

      /* ---- Upload completed service images ---- */
      if (profileData.completed_service_images.length > 0) {
        console.log('Uploading completed work images...');
        for (const file of profileData.completed_service_images) {
          const fileExt = file.name.split('.').pop();
          const url = await uploadFile(
            file,
            `completed/${user.id}/${crypto.randomUUID()}.${fileExt}`
          );
          completedImagesUrls.push(url);
        }
        console.log('Completed images uploaded:', completedImagesUrls);
      }

      // Ensure completed_service_images is properly formatted for Supabase
      const formattedCompletedImages = completedImagesUrls.length > 0 ? completedImagesUrls : null;

      /* ---- Save everything in worker_profiles ---- */
      const updateData = {
        user_id: user.id,
        full_name: profileData.full_name,
        profession: profileData.profession,
        services: profileData.services,
        contact: profileData.contact,
        age: profileData.age ? parseInt(profileData.age) : null,
        profile_image: profileImageUrl,
        profession_certificate: certificateUrl,
        completed_service_images: formattedCompletedImages,
        availability_start: profileData.availability_start,
        availability_end: profileData.availability_end,
        same_day_price: profileData.same_day_price ? parseInt(profileData.same_day_price) : null,
        pre_day_price: profileData.pre_day_price ? parseInt(profileData.pre_day_price) : null,
        availability: true,
        updated_at: new Date(),
      };

      console.log('Saving data:', updateData);

      const { error, data } = await supabase
        .from('worker_profiles')
        .upsert(updateData, {
          onConflict: 'user_id'
        });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Profile updated successfully!');
      alert('Worker profile updated successfully!');

      // Reload existing data to sync state with DB
      const { data: newData } = await supabase
        .from('worker_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (newData) {
        setExistingData(newData);
        // Clear new file inputs
        setProfileData(prev => ({
          ...prev,
          profile_image: null,
          profession_certificate: null,
          completed_service_images: []
        }));
      }

    } catch (err) {
      console.error('Profile update error:', err);
      alert(`Failed to update profile: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="worker-profile-page">
        <h1>My Profile</h1>

        <form onSubmit={handleSubmit} className="worker-profile-form">
          {/* Profile Image - Moved to Top */}
          <div className="profile-picture-group">
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <div className="profile-picture-container" onClick={() => document.getElementById('profile-upload').click()}>
                {profileData.profile_image ? (
                  <img src={URL.createObjectURL(profileData.profile_image)} alt="Profile Preview" className="profile-picture" />
                ) : existingData?.profile_image ? (
                  <img src={existingData.profile_image} alt="Profile" className="profile-picture" />
                ) : (
                  <div className="profile-picture-placeholder">
                    <span className="profile-icon">👤</span>
                  </div>
                )}
                <div className="profile-overlay">
                  <span className="camera-icon">📷</span>
                </div>
              </div>

              {(profileData.profile_image || existingData?.profile_image) && (
                <button
                  type="button"
                  className="remove-image-btn"
                  style={{
                    position: 'absolute',
                    top: '0',
                    right: '-0px',
                    zIndex: 20
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveImage('profile_image');
                  }}
                >
                  ×
                </button>
              )}
            </div>
            <input
              id="profile-upload"
              type="file"
              name="profile_image"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <label htmlFor="profile-upload" style={{ marginTop: '1rem', cursor: 'pointer', color: '#000' }}>
              Change Profile Photo
            </label>
          </div>

          <input
            name="full_name"
            placeholder="Full Name"
            value={profileData.full_name}
            onChange={handleChange}
            required
          />

          <input
            name="profession"
            placeholder="Profession"
            value={profileData.profession}
            onChange={handleChange}
            required
          />

          <textarea
            name="services"
            placeholder="Services"
            value={profileData.services}
            onChange={handleChange}
          />

          <input
            name="contact"
            placeholder="Contact"
            value={profileData.contact}
            onChange={handleChange}
          />

          <input
            name="age"
            placeholder="Age"
            value={profileData.age}
            onChange={handleChange}
            maxLength="3"
          />

          <div className="availability-inputs">
            <div className="time-input-wrapper">
              <label className="time-label">From</label>
              <input
                type="time"
                name="availability_start"
                value={profileData.availability_start}
                onChange={handleChange}
                className="time-input"
              />
            </div>
            <div className="time-input-wrapper">
              <label className="time-label">To</label>
              <input
                type="time"
                name="availability_end"
                value={profileData.availability_end}
                onChange={handleChange}
                className="time-input"
              />
            </div>
          </div>

          <label>Same Day Service Price (₹)</label>
          <input
            type="text"
            name="same_day_price"
            placeholder="Enter same day service price"
            value={profileData.same_day_price}
            onChange={handleChange}
          />

          <label>Pre-book Service Price (₹)</label>
          <input
            type="text"
            name="pre_day_price"
            placeholder="Enter pre-book service price"
            value={profileData.pre_day_price}
            onChange={handleChange}
          />

          {/* Profession Certificate */}
          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <label>Profession Certificate</label>
            {(profileData.profession_certificate || existingData?.profession_certificate) ? (
              <div className="service-image-item" style={{ width: '150px', height: '150px', marginBottom: '1rem' }}>
                {profileData.profession_certificate ? (
                  <img src={URL.createObjectURL(profileData.profession_certificate)} alt="Certificate Preview" className="service-image-preview" />
                ) : (
                  <img src={existingData.profession_certificate} alt="Certificate" className="service-image-preview" />
                )}
                <button
                  type="button"
                  className="remove-image-btn"
                  onClick={() => handleRemoveImage('profession_certificate')}
                >
                  ×
                </button>
              </div>
            ) : null}

            <input
              type="file"
              name="profession_certificate"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="file-input-multiple" // Reuse existing class for consistent styling
            />
          </div>

          {/* Completed Work Images */}
          <div className="completed-services-group">
            <label>Completed Work Images</label>
            <div className="service-images-gallery">
              {/* Existing Images */}
              {existingData?.completed_service_images?.map((url, index) => (
                <div key={`existing-${index}`} className="service-image-item">
                  <img src={url} alt={`Work ${index}`} className="service-image-preview" />
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => handleRemoveImage('completed_existing', index)}
                  >
                    ×
                  </button>
                </div>
              ))}

              {/* New Images */}
              {profileData.completed_service_images.map((file, index) => (
                <div key={`new-${index}`} className="service-image-item">
                  <img src={URL.createObjectURL(file)} alt={`New Work ${index}`} className="service-image-preview" />
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => handleRemoveImage('completed_new', index)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleMultipleImagesChange}
              className="file-input-multiple"
              style={{ marginTop: '1rem' }}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default WorkerProfile;
