# Code Examples & Integration Reference

## 1. Using the useWorkers Hook

### Get All Workers:
```javascript
import { useWorkers } from '../../hooks/useWorkers';

function MyComponent() {
  const { workers, loading, error, refetch } = useWorkers();

  if (loading) return <div>Loading workers...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {workers.map(worker => (
        <div key={worker.id}>
          <h3>{worker.username}</h3>
          <p>{worker.profession}</p>
          <p>{worker.district}, {worker.state}</p>
        </div>
      ))}
    </div>
  );
}
```

### Get Workers by Profession:
```javascript
function PlumberList() {
  const { workers, loading } = useWorkers('Plumber');
  
  return (
    <div>
      <h2>Available Plumbers</h2>
      {workers.map(plumber => (
        <div key={plumber.id}>{plumber.username}</div>
      ))}
    </div>
  );
}
```

---

## 2. Worker Profile Update Example

```javascript
import { supabase } from '../../supabase';

async function updateWorkerProfile(userId, updatedData) {
  // Update Supabase
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: updatedData.username,
      profession: updatedData.profession,
      services: updatedData.services,
      contact: updatedData.contact,
      profile_image: updatedData.profileImage,
      age: updatedData.age,
      availability_start: updatedData.availabilityStart,
      availability_end: updatedData.availabilityEnd,
    })
    .eq('id', userId);

  if (error) throw error;

  // Dispatch event to trigger real-time updates
  window.dispatchEvent(new CustomEvent('workerProfileUpdated', {
    detail: { workerId: userId, updatedProfile: updatedData }
  }));
}
```

---

## 3. Listening for Worker Updates

```javascript
useEffect(() => {
  const handleWorkerUpdate = (event) => {
    console.log('Worker updated:', event.detail);
    // Refetch data or update state
    refetchWorkers();
  };

  window.addEventListener('workerProfileUpdated', handleWorkerUpdate);
  window.addEventListener('workerRegistered', handleWorkerUpdate);

  return () => {
    window.removeEventListener('workerProfileUpdated', handleWorkerUpdate);
    window.removeEventListener('workerRegistered', handleWorkerUpdate);
  };
}, []);
```

---

## 4. Displaying Worker with Real-Time Updates

```javascript
function WorkerCard({ workerId }) {
  const { workers, refetch } = useWorkers();
  const [worker, setWorker] = useState(null);

  useEffect(() => {
    const currentWorker = workers.find(w => w.id === workerId);
    setWorker(currentWorker);
  }, [workers, workerId]);

  useEffect(() => {
    const handleUpdate = () => refetch();
    window.addEventListener('workerProfileUpdated', handleUpdate);
    return () => window.removeEventListener('workerProfileUpdated', handleUpdate);
  }, [refetch]);

  if (!worker) return <div>Loading...</div>;

  return (
    <div className="worker-card">
      {worker.profileImage && (
        <img src={worker.profileImage} alt={worker.username} />
      )}
      <h3>{worker.username}</h3>
      <p>Profession: {worker.profession}</p>
      <p>Location: {worker.district}, {worker.state}</p>
      <p>Contact: {worker.contact}</p>
      <p>Services: {worker.services}</p>
      <p>Available: {worker.availabilityStart} - {worker.availabilityEnd}</p>
      <p>Availability: {worker.availability ? '✅ Available' : '❌ Unavailable'}</p>
    </div>
  );
}
```

---

## 5. Filtering Workers by Location and Profession

```javascript
function FilteredWorkerList() {
  const { workers } = useWorkers();
  const [selectedProfession, setSelectedProfession] = useState('Plumber');
  const [selectedState, setSelectedState] = useState('Maharashtra');

  const filteredWorkers = workers.filter(w => 
    w.profession === selectedProfession &&
    w.state === selectedState
  );

  return (
    <div>
      <select onChange={e => setSelectedProfession(e.target.value)}>
        <option>Welder</option>
        <option>Plumber</option>
        <option>Electrician</option>
        <option>Painter</option>
      </select>

      <select onChange={e => setSelectedState(e.target.value)}>
        <option>Maharashtra</option>
        <option>Karnataka</option>
        {/* ... other states ... */}
      </select>

      <div>
        {filteredWorkers.map(worker => (
          <div key={worker.id}>{worker.username}</div>
        ))}
      </div>
    </div>
  );
}
```

---

## 6. Real-Time Search

```javascript
function WorkerSearch() {
  const { workers } = useWorkers();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredWorkers = workers.filter(w =>
    w.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.profession.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.services.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <input
        placeholder="Search workers..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
      />

      <div>
        {filteredWorkers.map(worker => (
          <div key={worker.id}>
            <h4>{worker.username}</h4>
            <p>{worker.profession} in {worker.district}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 7. Booking a Worker (Integration Example)

```javascript
async function bookWorker(workerId, bookingDetails) {
  // Get worker data
  const { workers } = useWorkers();
  const worker = workers.find(w => w.id === workerId);

  // Create booking record
  const { data, error } = await supabase
    .from('bookings')
    .insert([{
      worker_id: workerId,
      customer_id: customerId,
      service_type: bookingDetails.service,
      scheduled_date: bookingDetails.date,
      scheduled_time: bookingDetails.time,
      status: 'pending',
      created_at: new Date().toISOString(),
    }]);

  if (error) throw error;

  // Send notification
  window.dispatchEvent(new CustomEvent('bookingCreated', {
    detail: { workerId, booking: data[0] }
  }));

  return data[0];
}
```

---

## 8. Worker Availability Management

```javascript
function AvailabilityChecker({ worker }) {
  const isAvailable = () => {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' +
                       now.getMinutes().toString().padStart(2, '0');
    
    return currentTime >= worker.availabilityStart && 
           currentTime <= worker.availabilityEnd &&
           worker.availability;
  };

  return (
    <div>
      <h4>{worker.username}</h4>
      <p>Available: {worker.availabilityStart} - {worker.availabilityEnd}</p>
      <p>Status: {isAvailable() ? '🟢 Online' : '🔴 Offline'}</p>
    </div>
  );
}
```

---

## 9. Worker Statistics

```javascript
function WorkerStats() {
  const { workers } = useWorkers();

  const stats = {
    totalWorkers: workers.length,
    byProfession: {
      welder: workers.filter(w => w.profession === 'Welder').length,
      plumber: workers.filter(w => w.profession === 'Plumber').length,
      electrician: workers.filter(w => w.profession === 'Electrician').length,
      painter: workers.filter(w => w.profession === 'Painter').length,
    },
    available: workers.filter(w => w.availability).length,
    unavailable: workers.filter(w => !w.availability).length,
  };

  return (
    <div>
      <h3>Worker Statistics</h3>
      <p>Total Workers: {stats.totalWorkers}</p>
      <p>Available: {stats.available}</p>
      <p>Welders: {stats.byProfession.welder}</p>
      <p>Plumbers: {stats.byProfession.plumber}</p>
      <p>Electricians: {stats.byProfession.electrician}</p>
      <p>Painters: {stats.byProfession.painter}</p>
    </div>
  );
}
```

---

## 10. Syncing Across Browser Tabs

```javascript
// Automatically syncs worker updates across multiple browser tabs
function SyncAcrossTabs() {
  const { refetch } = useWorkers();

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'workerUpdates') {
        // Another tab updated worker data
        refetch();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refetch]);

  return <div>Synced across tabs</div>;
}
```

---

## 11. Error Handling Best Practices

```javascript
function WorkerListWithErrorHandling() {
  const { workers, loading, error, refetch } = useWorkers();

  if (error) {
    return (
      <div className="error-container">
        <p>Failed to load workers: {error}</p>
        <button onClick={refetch}>Retry</button>
      </div>
    );
  }

  if (loading) {
    return <div className="loader">Loading workers...</div>;
  }

  if (workers.length === 0) {
    return <div>No workers available at the moment.</div>;
  }

  return (
    <div>
      {workers.map(worker => (
        <WorkerCard key={worker.id} worker={worker} />
      ))}
    </div>
  );
}
```

---

## 12. Custom Hooks for Common Patterns

```javascript
// Hook to get workers by state
export const useWorkersByState = (state) => {
  const { workers } = useWorkers();
  return workers.filter(w => w.state === state);
};

// Hook to get available workers
export const useAvailableWorkers = () => {
  const { workers } = useWorkers();
  return workers.filter(w => w.availability);
};

// Hook to get workers by location
export const useWorkersByLocation = (state, district) => {
  const { workers } = useWorkers();
  return workers.filter(w => 
    w.state === state && w.district === district
  );
};
```

---

## Integration Checklist

- ✅ Import useWorkers hook where needed
- ✅ Replace localStorage-only fetching with useWorkers
- ✅ Add event listeners for real-time updates
- ✅ Test cross-tab synchronization
- ✅ Verify Supabase connection
- ✅ Test real-time updates in production
- ✅ Monitor performance with many workers
- ✅ Handle error states gracefully
