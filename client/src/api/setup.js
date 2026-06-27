import axios from './axios';

export const checkSetupStatus = async () => {
  try {
    const res = await axios.get('/setup/status');
    return res.data;
  } catch (error) {
    return { needsSetup: false, userCount: 0 };
  }
};

export const initFirstUser = async (data) => {
  try {
    const res = await axios.post('/setup/init', data);
    return res;
  } catch (error) {
    throw error;
  }
};