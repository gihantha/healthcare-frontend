export const checkBackendConnection = async () => {
  try {
    const response = await fetch('http://localhost:3000/health', {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('Backend connection successful:', data);
      return { success: true, data };
    } else {
      return { success: false, error: `HTTP ${response.status}` };
    }
  } catch (error) {
    console.error('Backend connection failed:', error);
    return { success: false, error: 'Cannot connect to backend' };
  }
};