import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { states as initialStates, districts as initialDistricts } from '../../utils/indiaData';
import './Admin.css';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    general: {
      websiteLogo: '',
      websiteTitle: '',
      websiteSlogan: '',
      contactPhone: '',
      contactEmail: '',
      contactAddress: ''
    },
    customer: {
      passwordLength: 8,
      passwordCategories: 3,
      states: [],
      districts: {}, 
    },
    worker: {
      passwordLength: 8,
      passwordCategories: 3,
      professions: [],
      states: [],
      districts: {},
      maxCompletedWorksImages: 5,
      maxCertificateImages: 1
    }
  });

  useEffect(() => {
    const stored = localStorage.getItem('appSettingsGlobal_v2');
    if (stored) {
      try {
        setSettings(JSON.parse(stored));
      } catch (e) {}
    } else {
        setSettings({
            general: {
                websiteLogo: 'https://example.com/logo.png',
                websiteTitle: 'FixMate Services',
                websiteSlogan: 'Your Trusted Partner for Home Services',
                contactPhone: '+1 (555) 123-4567',
                contactEmail: 'support@homegenie.com',
                contactAddress: '123 Service Street, City, State 12345'
            },
            customer: {
                passwordLength: 8,
                passwordCategories: 3,
                states: initialStates || [],
                districts: initialDistricts || {}
            },
            worker: {
                passwordLength: 8,
                passwordCategories: 3,
                professions: ['Plumber', 'Electrician', 'Cleaner', 'Welder', 'Carpenter', 'Painter', 'Mason'],
                states: initialStates || [],
                districts: initialDistricts || {},
                maxCompletedWorksImages: 5,
                maxCertificateImages: 1
            }
        });
    }
  }, []);

  const handleChange = (tab, field, value) => {
    setSettings(prev => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        [field]: value
      }
    }));
  };

  const handleArrayAdd = (tab, field, value) => {
    if(!value.trim()) return;
    setSettings(prev => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        [field]: [...new Set([...prev[tab][field], value.trim()])]
      }
    }));
  };

  const handleArrayRemove = (tab, field, value) => {
    setSettings(prev => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        [field]: prev[tab][field].filter(item => item !== value)
      }
    }));
  };

  const handleDistrictAdd = (tab, state, value) => {
    if(!value.trim()) return;
    setSettings(prev => {
        const currentDistricts = prev[tab].districts[state] || [];
        return {
          ...prev,
          [tab]: {
            ...prev[tab],
            districts: {
                ...prev[tab].districts,
                [state]: [...new Set([...currentDistricts, value.trim()])]
            }
          }
        }
    });
  }

  const handleDistrictRemove = (tab, state, value) => {
    setSettings(prev => {
        const currentDistricts = prev[tab].districts[state] || [];
        return {
          ...prev,
          [tab]: {
            ...prev[tab],
            districts: {
                ...prev[tab].districts,
                [state]: currentDistricts.filter(d => d !== value)
            }
          }
        }
    });
  }

  const handleSave = () => {
    localStorage.setItem('appSettingsGlobal_v2', JSON.stringify(settings));
    alert('Settings saved successfully!');
  };

  const [newCustomerState, setNewCustomerState] = useState('');
  const [newCustomerDistrict, setNewCustomerDistrict] = useState('');
  const [selectedCustomerState, setSelectedCustomerState] = useState('');

  const [newWorkerState, setNewWorkerState] = useState('');
  const [newWorkerDistrict, setNewWorkerDistrict] = useState('');
  const [selectedWorkerState, setSelectedWorkerState] = useState('');
  
  const [newProfession, setNewProfession] = useState('');

  const tabs = [
    { id: 'general', label: 'General Settings' },
    { id: 'customer', label: 'Customer Settings' },
    { id: 'worker', label: 'Worker Settings' }
  ];

  return (
    <Layout>
      <div className="settings-page">
        <h1 style={{marginBottom: '2rem'}}>System Settings</h1>
        
        <div className="tabs" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-strong)', paddingBottom: '1rem', width: '100%', flexWrap: 'wrap' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={activeTab === tab.id ? 'btn-filter active' : 'btn-filter'}
              style={{
                padding: '0.6rem 1.2rem',
                background: activeTab === tab.id ? 'var(--primary, #3b82f6)' : 'var(--bg-elevated)',
                color: activeTab === tab.id ? '#fff' : 'var(--text)',
                border: activeTab === tab.id ? 'none' : '1px solid var(--border)',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="settings-content" style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          
          {activeTab === 'general' && (
            <div className="settings-section">
              <h2 style={{marginBottom: '1.5rem', fontSize: '1.4rem'}}>General Website Settings</h2>
              
              <div className="form-group" style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Website Logo URL</label>
                <input 
                  type="text" 
                  value={settings.general.websiteLogo || ''} 
                  onChange={(e) => handleChange('general', 'websiteLogo', e.target.value)}
                  style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                />
              </div>

              <div className="form-group" style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Website Title</label>
                <input 
                  type="text" 
                  value={settings.general.websiteTitle || ''} 
                  onChange={(e) => handleChange('general', 'websiteTitle', e.target.value)}
                  style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                />
              </div>

              <div className="form-group" style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Website Slogan</label>
                <input 
                  type="text" 
                  value={settings.general.websiteSlogan || ''} 
                  onChange={(e) => handleChange('general', 'websiteSlogan', e.target.value)}
                  style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                />
              </div>

              <h3 style={{marginTop: '2rem', marginBottom: '1rem', fontSize: '1.2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem'}}>Contact Information</h3>
              <p style={{marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem'}}>This info will be displayed in the "Contact Us" section on the landing page.</p>

              <div className="form-group" style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>📞 Phone Number</label>
                <input 
                  type="text" 
                  value={settings.general.contactPhone || ''} 
                  onChange={(e) => handleChange('general', 'contactPhone', e.target.value)}
                  placeholder="e.g. +1 (555) 123-4567"
                  style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                />
              </div>

              <div className="form-group" style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>✉️ Email Address</label>
                <input 
                  type="email" 
                  value={settings.general.contactEmail || ''} 
                  onChange={(e) => handleChange('general', 'contactEmail', e.target.value)}
                  placeholder="e.g. support@homegenie.com"
                  style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                />
              </div>

              <div className="form-group" style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>📍 Address</label>
                <input 
                  type="text" 
                  value={settings.general.contactAddress || ''} 
                  onChange={(e) => handleChange('general', 'contactAddress', e.target.value)}
                  placeholder="e.g. 123 Service Street, City, State 12345"
                  style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                />
              </div>
            </div>
          )}

          {activeTab === 'customer' && (
            <div className="settings-section">
              <h2 style={{marginBottom: '1.5rem', fontSize: '1.4rem'}}>Customer Registration Settings</h2>
              
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem'}}>
                <div className="form-group">
                  <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Minimum Password Length</label>
                  <input 
                    type="number" min="4" max="32"
                    value={settings.customer.passwordLength || 8} 
                    onChange={(e) => handleChange('customer', 'passwordLength', parseInt(e.target.value))}
                    style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                  />
                </div>
                <div className="form-group">
                  <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Required Password Categories</label>
                  <input 
                    type="number" min="1" max="4"
                    value={settings.customer.passwordCategories || 3} 
                    onChange={(e) => handleChange('customer', 'passwordCategories', parseInt(e.target.value))}
                    style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                    title="e.g. uppercase, lowercase, numbers, special characters"
                  />
                </div>
              </div>

              <div style={{marginBottom: '2rem', padding: '1.5rem', background: 'var(--bg-elevated)', borderRadius: '8px'}}>
                <h3 style={{marginBottom: '1rem', fontSize: '1.1rem'}}>Manage States</h3>
                <div style={{display: 'flex', gap: '1rem', marginBottom: '1rem'}}>
                    <input 
                        type="text" 
                        value={newCustomerState} 
                        onChange={(e) => setNewCustomerState(e.target.value)}
                        placeholder="Add new state..."
                        style={{flex: 1, padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                    />
                    <button className="btn-success-small" onClick={() => { handleArrayAdd('customer', 'states', newCustomerState); setNewCustomerState(''); }}>Add</button>
                </div>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem'}}>
                    {(settings.customer.states || []).map(st => (
                        <div key={st} style={{background: 'var(--bg-surface)', padding: '0.4rem 0.8rem', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--border)'}}>
                            {st}
                            <button style={{background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0'}} onClick={() => handleArrayRemove('customer', 'states', st)}>×</button>
                        </div>
                    ))}
                </div>
              </div>

              <div style={{marginBottom: '2rem', padding: '1.5rem', background: 'var(--bg-elevated)', borderRadius: '8px'}}>
                <h3 style={{marginBottom: '1rem', fontSize: '1.1rem'}}>Manage Districts</h3>
                <div style={{display: 'flex', gap: '1rem', marginBottom: '1rem'}}>
                    <select 
                        value={selectedCustomerState} 
                        onChange={(e) => setSelectedCustomerState(e.target.value)}
                        style={{padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)', minWidth: '150px'}}
                    >
                        <option value="">Select State</option>
                        {(settings.customer.states || []).map(st => (
                            <option key={st} value={st}>{st}</option>
                        ))}
                    </select>
                    <input 
                        type="text" 
                        value={newCustomerDistrict} 
                        onChange={(e) => setNewCustomerDistrict(e.target.value)}
                        placeholder="Add new district..."
                        disabled={!selectedCustomerState}
                        style={{flex: 1, padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)', opacity: !selectedCustomerState ? 0.5 : 1}}
                    />
                    <button className="btn-success-small" disabled={!selectedCustomerState} onClick={() => { handleDistrictAdd('customer', selectedCustomerState, newCustomerDistrict); setNewCustomerDistrict(''); }}>Add</button>
                </div>
                {selectedCustomerState && (
                    <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem'}}>
                        {(settings.customer.districts[selectedCustomerState] || []).map(dist => (
                            <div key={dist} style={{background: 'var(--bg-surface)', padding: '0.4rem 0.8rem', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--border)'}}>
                                {dist}
                                <button style={{background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0'}} onClick={() => handleDistrictRemove('customer', selectedCustomerState, dist)}>×</button>
                            </div>
                        ))}
                    </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'worker' && (
            <div className="settings-section">
              <h2 style={{marginBottom: '1.5rem', fontSize: '1.4rem'}}>Worker Registration Settings</h2>
              
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem'}}>
                <div className="form-group">
                  <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Minimum Password Length</label>
                  <input 
                    type="number" min="4" max="32"
                    value={settings.worker.passwordLength || 8} 
                    onChange={(e) => handleChange('worker', 'passwordLength', parseInt(e.target.value))}
                    style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                  />
                </div>
                <div className="form-group">
                  <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Required Password Categories</label>
                  <input 
                    type="number" min="1" max="4"
                    value={settings.worker.passwordCategories || 3} 
                    onChange={(e) => handleChange('worker', 'passwordCategories', parseInt(e.target.value))}
                    style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                  />
                </div>
                <div className="form-group">
                  <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Max Completed Works Images per Worker</label>
                  <input 
                    type="number" min="1" max="20"
                    value={settings.worker.maxCompletedWorksImages || 5} 
                    onChange={(e) => handleChange('worker', 'maxCompletedWorksImages', parseInt(e.target.value))}
                    style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                  />
                </div>
                <div className="form-group">
                  <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: '500'}}>Max Certificate Images per Worker</label>
                  <input 
                    type="number" min="1" max="5"
                    value={settings.worker.maxCertificateImages || 1} 
                    onChange={(e) => handleChange('worker', 'maxCertificateImages', parseInt(e.target.value))}
                    style={{width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                  />
                </div>
              </div>

              <div style={{marginBottom: '2rem', padding: '1.5rem', background: 'var(--bg-elevated)', borderRadius: '8px'}}>
                <h3 style={{marginBottom: '1rem', fontSize: '1.1rem'}}>Manage Professions</h3>
                <div style={{display: 'flex', gap: '1rem', marginBottom: '1rem'}}>
                    <input 
                        type="text" 
                        value={newProfession} 
                        onChange={(e) => setNewProfession(e.target.value)}
                        placeholder="Add new profession..."
                        style={{flex: 1, padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                    />
                    <button className="btn-success-small" onClick={() => { handleArrayAdd('worker', 'professions', newProfession); setNewProfession(''); }}>Add</button>
                </div>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem'}}>
                    {(settings.worker.professions || []).map(prof => (
                        <div key={prof} style={{background: 'var(--bg-surface)', padding: '0.4rem 0.8rem', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--border)'}}>
                            {prof}
                            <button style={{background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0'}} onClick={() => handleArrayRemove('worker', 'professions', prof)}>×</button>
                        </div>
                    ))}
                </div>
              </div>

              <div style={{marginBottom: '2rem', padding: '1.5rem', background: 'var(--bg-elevated)', borderRadius: '8px'}}>
                <h3 style={{marginBottom: '1rem', fontSize: '1.1rem'}}>Manage States</h3>
                <div style={{display: 'flex', gap: '1rem', marginBottom: '1rem'}}>
                    <input 
                        type="text" 
                        value={newWorkerState} 
                        onChange={(e) => setNewWorkerState(e.target.value)}
                        placeholder="Add new state..."
                        style={{flex: 1, padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)'}}
                    />
                    <button className="btn-success-small" onClick={() => { handleArrayAdd('worker', 'states', newWorkerState); setNewWorkerState(''); }}>Add</button>
                </div>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem'}}>
                    {(settings.worker.states || []).map(st => (
                        <div key={st} style={{background: 'var(--bg-surface)', padding: '0.4rem 0.8rem', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--border)'}}>
                            {st}
                            <button style={{background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0'}} onClick={() => handleArrayRemove('worker', 'states', st)}>×</button>
                        </div>
                    ))}
                </div>
              </div>

              <div style={{marginBottom: '2rem', padding: '1.5rem', background: 'var(--bg-elevated)', borderRadius: '8px'}}>
                <h3 style={{marginBottom: '1rem', fontSize: '1.1rem'}}>Manage Districts</h3>
                <div style={{display: 'flex', gap: '1rem', marginBottom: '1rem'}}>
                    <select 
                        value={selectedWorkerState} 
                        onChange={(e) => setSelectedWorkerState(e.target.value)}
                        style={{padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)', minWidth: '150px'}}
                    >
                        <option value="">Select State</option>
                        {(settings.worker.states || []).map(st => (
                            <option key={st} value={st}>{st}</option>
                        ))}
                    </select>
                    <input 
                        type="text" 
                        value={newWorkerDistrict} 
                        onChange={(e) => setNewWorkerDistrict(e.target.value)}
                        placeholder="Add new district..."
                        disabled={!selectedWorkerState}
                        style={{flex: 1, padding: '0.8rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text)', opacity: !selectedWorkerState ? 0.5 : 1}}
                    />
                    <button className="btn-success-small" disabled={!selectedWorkerState} onClick={() => { handleDistrictAdd('worker', selectedWorkerState, newWorkerDistrict); setNewWorkerDistrict(''); }}>Add</button>
                </div>
                {selectedWorkerState && (
                    <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem'}}>
                        {(settings.worker.districts[selectedWorkerState] || []).map(dist => (
                            <div key={dist} style={{background: 'var(--bg-surface)', padding: '0.4rem 0.8rem', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--border)'}}>
                                {dist}
                                <button style={{background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0'}} onClick={() => handleDistrictRemove('worker', selectedWorkerState, dist)}>×</button>
                            </div>
                        ))}
                    </div>
                )}
              </div>

            </div>
          )}

          <div style={{marginTop: '2rem', display: 'flex', justifyContent: 'flex-start'}}>
            <button className="btn-primary" onClick={handleSave} style={{padding: '0.8rem 2rem', fontSize: '1.1rem'}}>Save All Settings</button>
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default Settings;
