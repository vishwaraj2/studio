// Mock Firebase SDK for demonstration purposes.
// In a real application, this would be replaced with the actual Firebase SDK.

console.log(
  'Firebase Mock: Initializing. In a real app, configure this with your project credentials.'
);

const mockDatabase: {
  delivery_requests: any[];
  live_reports: any[];
} = {
  delivery_requests: [
    { id: 'mock_id_1', payload: 'Emergency first-aid kit', lat: 34.0522, lng: -118.2437, status: 'pending', timestamp: Date.now() - 100000, isUrgent: true, urgencyReason: 'Critical for accident scene.' },
    { id: 'mock_id_2', payload: 'Blood plasma units (O-)', lat: 34.0522, lng: -118.2437, status: 'in-progress', timestamp: Date.now() - 200000, isUrgent: true, urgencyReason: 'Urgent need for transfusion.' },
    { id: 'mock_id_3', payload: 'Standard insulin supplies', lat: 34.0522, lng: -118.2437, status: 'delivered', timestamp: Date.now() - 300000, isUrgent: false, urgencyReason: 'Routine resupply.' },
  ],
  live_reports: [],
};

// --- Realtime Database Mocks ---
export const getDatabase = () => {
  console.log('Firebase Mock: getDatabase() called.');
  return {}; // Return a dummy object
};

export const ref = (db: any, path: string) => {
  console.log(`Firebase Mock: ref() called for path: ${path}`);
  return { db, path }; // Return a descriptor object
};

export const get = (ref: { path: string }) => {
  return new Promise((resolve) => {
    console.log(`Firebase Mock: get() called for path: ${ref.path}`);
    if (ref.path === 'delivery_requests') {
      const snapshot = {
        exists: () => true,
        val: () => mockDatabase.delivery_requests
      };
      resolve(snapshot);
    } else {
      const snapshot = {
        exists: () => false,
        val: () => null
      };
      resolve(snapshot);
    }
  });
};


export const push = (ref: { path: string }, data: any) => {
  return new Promise<void>((resolve) => {
    console.log(`Firebase Mock: push() called for path: ${ref.path}`);
    const key = `mock_id_${Date.now()}`;
    if (ref.path === 'delivery_requests') {
      mockDatabase.delivery_requests.push({ ...data, id: key });
      console.log('Saved to mock delivery_requests:', mockDatabase.delivery_requests);
    } else if (ref.path === 'live_reports') {
      mockDatabase.live_reports.push({ ...data, id: key });
      console.log('Saved to mock live_reports:', mockDatabase.live_reports);
    }
    resolve();
  });
};


// --- Storage Mocks ---
export const getStorage = () => {
  console.log('Firebase Mock: getStorage() called.');
  return {}; // Return a dummy object
};

export const storageRef = (storage: any, path: string) => {
  console.log(`Firebase Mock: storageRef() called for path: ${path}`);
  return { storage, path };
};

export const uploadBytes = (ref: { path: string }, blob: Blob) => {
  return new Promise<void>((resolve) => {
    console.log(`Firebase Mock: uploadBytes() called for path: ${ref.path}. Blob size: ${blob.size} bytes`);
    // In a real scenario, this would upload the file. Here we just simulate success.
    resolve();
  });
};

export const getDownloadURL = (ref: { path: string }) => {
  return Promise.resolve(`https://mock.storage.url/for/${ref.path}`);
};
